import localforage from 'localforage'

const STORAGE_KEY = 'brooch-board-data'

export const STATUS_OPTIONS = ['待准备', '待示范', '制作中', '需协助', '完成展示']
export const DIFFICULTY_OPTIONS = ['简单', '中等', '困难']
export const FABRIC_OPTIONS = ['棉布', '丝绸', '毛毡', '亚麻', '绒布', '牛仔布', '雪纺', '织锦']

export const DEFAULT_GROUPS = [
  { id: 'group-1', name: '第一组', memberCount: 4 },
  { id: 'group-2', name: '第二组', memberCount: 4 },
  { id: 'group-3', name: '第三组', memberCount: 4 },
  { id: 'group-4', name: '第四组', memberCount: 4 },
]

const defaultState = {
  styles: [],
  groups: DEFAULT_GROUPS,
  assignees: ['小红', '小明', '小华', '小丽', '小强', '小芳'],
}

export async function loadData() {
  try {
    const data = await localforage.getItem(STORAGE_KEY)
    return data || defaultState
  } catch {
    return defaultState
  }
}

export async function saveData(data) {
  try {
    await localforage.setItem(STORAGE_KEY, data)
    return true
  } catch {
    return false
  }
}

export function generateId() {
  return 'style-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9)
}

export function runChecks(styles, groups) {
  const issues = []
  const groupMap = Object.fromEntries(groups.map(g => [g.id, g]))

  styles.forEach(style => {
    if (style.groupId && groupMap[style.groupId]) {
      const group = groupMap[style.groupId]
      if (style.accessoryCount < group.memberCount) {
        issues.push({
          type: 'warning',
          styleId: style.id,
          styleName: style.name,
          message: `配件数量(${style.accessoryCount})低于小组人数(${group.memberCount})`,
        })
      }
    }
  })

  groups.forEach(group => {
    const groupStyles = styles.filter(s => s.groupId === group.id)
    const hardCount = groupStyles.filter(s => s.difficulty === '困难').length
    if (hardCount >= 2) {
      issues.push({
        type: 'warning',
        groupId: group.id,
        groupName: group.name,
        message: `${group.name}有${hardCount}个困难款式，难度集中过高`,
      })
    }
  })

  const demoNotesMap = {}
  styles.forEach(style => {
    if (style.demoNotes && style.demoNotes.trim()) {
      const key = style.demoNotes.trim()
      if (!demoNotesMap[key]) demoNotesMap[key] = []
      demoNotesMap[key].push(style.name)
    }
  })
  Object.entries(demoNotesMap).forEach(([note, names]) => {
    if (names.length > 1) {
      issues.push({
        type: 'info',
        message: `示范备注重复: "${note}" 出现在 ${names.join('、')}`,
      })
    }
  })

  styles.forEach(style => {
    if (!style.alternativeMethod || !style.alternativeMethod.trim()) {
      issues.push({
        type: 'info',
        styleId: style.id,
        styleName: style.name,
        message: `款式"${style.name}"缺少替代做法说明`,
      })
    }
  })

  const assigneeCount = {}
  styles.forEach(style => {
    if (style.assignee) {
      assigneeCount[style.assignee] = (assigneeCount[style.assignee] || 0) + 1
    }
  })
  Object.entries(assigneeCount).forEach(([name, count]) => {
    if (count >= 4) {
      issues.push({
        type: 'warning',
        message: `负责人${name}任务过多(${count}个款式)`,
      })
    }
  })

  return issues
}

export function exportToCSV(styles, groups) {
  const groupMap = Object.fromEntries(groups.map(g => [g.id, g.name]))
  const headers = ['款式名', '布料类型', '针脚要求', '配件数量', '难度', '预计时长(分钟)', '示范备注', '替代做法', '状态', '分配小组', '负责人']
  const rows = styles.map(s => [
    s.name,
    s.fabricType,
    s.stitchRequirement,
    s.accessoryCount,
    s.difficulty,
    s.estimatedTime,
    s.demoNotes,
    s.alternativeMethod,
    s.status,
    groupMap[s.groupId] || '',
    s.assignee || '',
  ])

  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n')

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `布艺胸针清单_${new Date().toLocaleDateString('zh-CN')}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
