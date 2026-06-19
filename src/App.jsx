import React, { useState, useEffect, useMemo, useCallback } from 'react'
import localforage from 'localforage'

const STATUS_OPTIONS = [
  { value: 'prepare', label: '待准备', className: 'status-prepare' },
  { value: 'demo', label: '待示范', className: 'status-demo' },
  { value: 'making', label: '制作中', className: 'status-making' },
  { value: 'help', label: '需协助', className: 'status-help' },
  { value: 'done', label: '完成展示', className: 'status-done' },
]

const DIFFICULTY_OPTIONS = [
  { value: 'easy', label: '简单', className: 'badge-difficulty-easy' },
  { value: 'medium', label: '中等', className: 'badge-difficulty-medium' },
  { value: 'hard', label: '困难', className: 'badge-difficulty-hard' },
]

const FABRIC_OPTIONS = ['棉布', '麻布', '丝绸', '羊毛', '绒布', '蕾丝', '牛仔布', '雪纺', '其他']

const STORAGE_KEY = 'brooch-board-data'

const defaultGroups = [
  { id: 'g1', name: '第一组', memberCount: 5 },
  { id: 'g2', name: '第二组', memberCount: 4 },
  { id: 'g3', name: '第三组', memberCount: 6 },
  { id: 'g4', name: '第四组', memberCount: 5 },
]

const defaultBrooches = [
  {
    id: 'b1',
    name: '玫瑰花卉胸针',
    fabricType: '丝绸',
    stitchRequirement: '卷针绣+锁边',
    accessoryCount: 8,
    difficulty: 'medium',
    estimatedTime: 120,
    productionSteps: '1. 裁剪花瓣形状布料\n2. 用卷针绣制作花瓣立体效果\n3. 逐层叠加组合成花朵\n4. 锁边固定并安装别针底座',
    demoNotes: '花瓣需逐层叠加，注意层次感',
    alternativeMethod: '可用不织布代替丝绸更易上手',
    status: 'demo',
    groupId: 'g1',
    assignee: '张三',
  },
  {
    id: 'b2',
    name: '可爱小猫胸针',
    fabricType: '绒布',
    stitchRequirement: '回针缝+贴布绣',
    accessoryCount: 4,
    difficulty: 'easy',
    estimatedTime: 60,
    productionSteps: '1. 剪出小猫轮廓和耳朵\n2. 回针缝缝合主体\n3. 贴布绣制作五官\n4. 填充棉花并封口',
    demoNotes: '眼睛可用纽扣代替刺绣',
    alternativeMethod: '',
    status: 'making',
    groupId: 'g2',
    assignee: '李四',
  },
  {
    id: 'b3',
    name: '复古蕾丝蝴蝶结',
    fabricType: '蕾丝',
    stitchRequirement: '藏针缝+珠绣',
    accessoryCount: 12,
    difficulty: 'hard',
    estimatedTime: 180,
    productionSteps: '1. 裁剪蕾丝长条\n2. 折叠成蝴蝶结形状\n3. 藏针缝固定中心\n4. 珠绣装饰表面\n5. 安装金属别针',
    demoNotes: '花瓣需逐层叠加，注意层次感',
    alternativeMethod: '可用机缝代替手缝提高效率',
    status: 'prepare',
    groupId: 'g1',
    assignee: '王五',
  },
]

const emptyBrooch = {
  name: '',
  fabricType: '棉布',
  stitchRequirement: '',
  accessoryCount: 1,
  difficulty: 'easy',
  estimatedTime: 30,
  productionSteps: '',
  demoNotes: '',
  alternativeMethod: '',
  status: 'prepare',
  groupId: '',
  assignee: '',
}

function generateId() {
  return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 9)
}

function App() {
  const [brooches, setBrooches] = useState([])
  const [groups, setGroups] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingBrooch, setEditingBrooch] = useState(null)
  const [formData, setFormData] = useState(emptyBrooch)
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [showBatchAssignee, setShowBatchAssignee] = useState(false)
  const [batchAssigneeValue, setBatchAssigneeValue] = useState('')
  const [showGroupModal, setShowGroupModal] = useState(false)
  const [newGroupName, setNewGroupName] = useState('')
  const [newGroupCount, setNewGroupCount] = useState(5)

  const [filters, setFilters] = useState({
    fabric: '',
    difficulty: '',
    status: '',
    group: '',
    assignee: '',
    search: '',
  })

  useEffect(() => {
    async function loadData() {
      try {
        const saved = await localforage.getItem(STORAGE_KEY)
        if (saved && saved.brooches && saved.groups) {
          const migratedBrooches = saved.brooches.map(b => ({
            ...emptyBrooch,
            ...b,
            productionSteps: b.productionSteps || '',
          }))
          setBrooches(migratedBrooches)
          setGroups(saved.groups)
        } else {
          setBrooches(defaultBrooches)
          setGroups(defaultGroups)
        }
      } catch (e) {
        console.error('Failed to load data:', e)
        setBrooches(defaultBrooches)
        setGroups(defaultGroups)
      }
      setLoaded(true)
    }
    loadData()
  }, [])

  useEffect(() => {
    if (!loaded) return
    async function saveData() {
      try {
        await localforage.setItem(STORAGE_KEY, { brooches, groups })
      } catch (e) {
        console.error('Failed to save data:', e)
      }
    }
    saveData()
  }, [brooches, groups, loaded])

  const warnings = useMemo(() => {
    const result = []
    const demoNoteMap = new Map()
    const assigneeCount = new Map()
    const groupDifficulty = new Map()

    groups.forEach(g => {
      groupDifficulty.set(g.id, { easy: 0, medium: 0, hard: 0 })
    })

    brooches.forEach(b => {
      if (b.demoNotes && b.demoNotes.trim()) {
        const note = b.demoNotes.trim()
        if (!demoNoteMap.has(note)) {
          demoNoteMap.set(note, [])
        }
        demoNoteMap.get(note).push(b.name)
      }

      if (b.assignee && b.assignee.trim()) {
        const a = b.assignee.trim()
        assigneeCount.set(a, (assigneeCount.get(a) || 0) + 1)
      }

      if (b.groupId && groupDifficulty.has(b.groupId)) {
        const d = groupDifficulty.get(b.groupId)
        d[b.difficulty] = (d[b.difficulty] || 0) + 1
      }

      if (b.groupId) {
        const group = groups.find(g => g.id === b.groupId)
        if (group && b.accessoryCount < group.memberCount) {
          result.push({
            type: '配件不足',
            message: `"${b.name}" 配件数量(${b.accessoryCount})低于小组人数(${group.memberCount})`,
            broochId: b.id,
          })
        }
      }

      if (!b.alternativeMethod || !b.alternativeMethod.trim()) {
        result.push({
          type: '缺少替代做法',
          message: `"${b.name}" 未填写替代做法`,
          broochId: b.id,
        })
      }
    })

    demoNoteMap.forEach((names, note) => {
      if (names.length > 1 && note.length > 3) {
        result.push({
          type: '示范备注相似',
          message: `${names.join('、')} 的示范备注重复："${note.substring(0, 30)}${note.length > 30 ? '...' : ''}"`,
        })
      }
    })

    assigneeCount.forEach((count, name) => {
      if (count >= 4) {
        result.push({
          type: '任务过多',
          message: `负责人"${name}"当前有 ${count} 个款式任务`,
        })
      }
    })

    groupDifficulty.forEach((diff, groupId) => {
      const group = groups.find(g => g.id === groupId)
      if (group && diff.hard >= 2) {
        result.push({
          type: '难度集中',
          message: `${group.name} 分配了 ${diff.hard} 个困难款式，负担过重`,
        })
      }
    })

    return result
  }, [brooches, groups])

  const filteredBrooches = useMemo(() => {
    return brooches.filter(b => {
      if (filters.fabric && b.fabricType !== filters.fabric) return false
      if (filters.difficulty && b.difficulty !== filters.difficulty) return false
      if (filters.status && b.status !== filters.status) return false
      if (filters.group && b.groupId !== filters.group) return false
      if (filters.assignee) {
        if (!b.assignee || !b.assignee.includes(filters.assignee)) return false
      }
      if (filters.search) {
        const s = filters.search.toLowerCase()
        const match = b.name.toLowerCase().includes(s) ||
          (b.stitchRequirement && b.stitchRequirement.toLowerCase().includes(s)) ||
          (b.productionSteps && b.productionSteps.toLowerCase().includes(s)) ||
          (b.demoNotes && b.demoNotes.toLowerCase().includes(s))
        if (!match) return false
      }
      return true
    })
  }, [brooches, filters])

  const assigneeOptions = useMemo(() => {
    const set = new Set()
    brooches.forEach(b => {
      if (b.assignee && b.assignee.trim()) set.add(b.assignee.trim())
    })
    return Array.from(set).sort()
  }, [brooches])

  const getBroochWarnings = useCallback((broochId) => {
    return warnings.filter(w => w.broochId === broochId)
  }, [warnings])

  const stats = useMemo(() => {
    const total = brooches.length
    const done = brooches.filter(b => b.status === 'done').length
    const inProgress = brooches.filter(b => b.status === 'making').length
    const needHelp = brooches.filter(b => b.status === 'help').length
    return { total, done, inProgress, needHelp }
  }, [brooches])

  function openAddModal() {
    setEditingBrooch(null)
    setFormData({ ...emptyBrooch })
    setShowModal(true)
  }

  function openEditModal(brooch) {
    setEditingBrooch(brooch)
    setFormData({ ...brooch })
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setEditingBrooch(null)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!formData.name.trim()) return

    if (editingBrooch) {
      setBrooches(prev => prev.map(b =>
        b.id === editingBrooch.id ? { ...formData, id: b.id } : b
      ))
    } else {
      setBrooches(prev => [...prev, { ...formData, id: generateId() }])
    }
    closeModal()
  }

  function deleteBrooch(id) {
    if (!confirm('确定要删除这个款式吗？')) return
    setBrooches(prev => prev.filter(b => b.id !== id))
    setSelectedIds(prev => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }

  function duplicateBrooch(brooch) {
    const copy = { ...brooch, id: generateId(), name: brooch.name + ' (副本)', status: 'prepare' }
    setBrooches(prev => [...prev, copy])
  }

  function toggleSelect(id) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  function toggleSelectAll() {
    const filteredIds = new Set(filteredBrooches.map(b => b.id))
    const allSelectedInFilter = filteredBrooches.length > 0 && 
      filteredBrooches.every(b => selectedIds.has(b.id))
    
    if (allSelectedInFilter) {
      setSelectedIds(prev => {
        const next = new Set(prev)
        filteredIds.forEach(id => next.delete(id))
        return next
      })
    } else {
      setSelectedIds(prev => {
        const next = new Set(prev)
        filteredIds.forEach(id => next.add(id))
        return next
      })
    }
  }

  function applyBatchAssignee() {
    if (!batchAssigneeValue.trim()) {
      setShowBatchAssignee(false)
      return
    }
    setBrooches(prev => prev.map(b =>
      selectedIds.has(b.id) ? { ...b, assignee: batchAssigneeValue.trim() } : b
    ))
    setSelectedIds(new Set())
    setShowBatchAssignee(false)
    setBatchAssigneeValue('')
  }

  function exportCSV() {
    const headers = ['款式名', '布料类型', '针脚要求', '配件数量', '难度', '预计时长(分钟)', '制作步骤', '示范备注', '替代做法', '状态', '小组', '负责人']
    const rows = filteredBrooches.map(b => {
      const group = groups.find(g => g.id === b.groupId)
      const diff = DIFFICULTY_OPTIONS.find(d => d.value === b.difficulty)
      const stat = STATUS_OPTIONS.find(s => s.value === b.status)
      return [
        b.name,
        b.fabricType,
        b.stitchRequirement || '',
        b.accessoryCount,
        diff ? diff.label : b.difficulty,
        b.estimatedTime,
        b.productionSteps || '',
        b.demoNotes || '',
        b.alternativeMethod || '',
        stat ? stat.label : b.status,
        group ? group.name : '',
        b.assignee || '',
      ]
    })

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n')

    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `布艺胸针清单_${new Date().toLocaleDateString('zh-CN')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  function addGroup() {
    if (!newGroupName.trim()) return
    const newGroup = {
      id: generateId(),
      name: newGroupName.trim(),
      memberCount: newGroupCount,
    }
    setGroups(prev => [...prev, newGroup])
    setNewGroupName('')
    setNewGroupCount(5)
    setShowGroupModal(false)
  }

  function deleteGroup(id) {
    const group = groups.find(g => g.id === id)
    if (!group) return
    const count = brooches.filter(b => b.groupId === id).length
    if (count > 0) {
      if (!confirm(`小组"${group.name}"下有 ${count} 个款式，删除后将取消这些款式的小组分配，确定继续？`)) return
      setBrooches(prev => prev.map(b => b.groupId === id ? { ...b, groupId: '' } : b))
    }
    setGroups(prev => prev.filter(g => g.id !== id))
  }

  function assignToGroup(groupId) {
    setBrooches(prev => prev.map(b =>
      selectedIds.has(b.id) ? { ...b, groupId } : b
    ))
    setSelectedIds(new Set())
  }

  function setStatus(id, status) {
    setBrooches(prev => prev.map(b => b.id === id ? { ...b, status } : b))
  }

  if (!loaded) {
    return (
      <div className="app">
        <div style={{ textAlign: 'center', padding: '100px 20px', color: '#999' }}>
          加载中...
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <div className="header">
        <h1>🧵 布艺胸针协作管理板</h1>
        <p>集中维护款式资料、制作步骤与小组分配，实时提示协作风险</p>
      </div>

      <div className="toolbar">
        <button className="btn btn-primary" onClick={openAddModal}>
          + 新增款式
        </button>
        <button className="btn btn-secondary" onClick={exportCSV}>
          📥 导出清单
        </button>
        <button className="btn btn-secondary" onClick={() => setShowGroupModal(true)}>
          👥 管理小组
        </button>
        {selectedIds.size > 0 && (
          <>
            <span style={{ fontSize: '13px', color: '#c97b84', fontWeight: 500 }}>
              已选 {selectedIds.size} 项
            </span>
            <button className="btn btn-secondary" onClick={() => setShowBatchAssignee(true)}>
              批量设置负责人
            </button>
            <select
              className="btn btn-secondary"
              style={{ appearance: 'auto', padding: '8px 12px' }}
              value=""
              onChange={(e) => {
                if (e.target.value) assignToGroup(e.target.value)
                e.target.value = ''
              }}
            >
              <option value="">分配到小组...</option>
              {groups.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
            <button
              className="btn btn-secondary"
              onClick={() => setSelectedIds(new Set())}
            >
              取消选择
            </button>
          </>
        )}
      </div>

      <div className="filters">
        <div className="filter-group">
          <label>搜索</label>
          <input
            type="text"
            placeholder="搜索款式名/针脚/步骤/备注..."
            value={filters.search}
            onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
          />
        </div>
        <div className="filter-group">
          <label>布料类型</label>
          <select
            value={filters.fabric}
            onChange={e => setFilters(prev => ({ ...prev, fabric: e.target.value }))}
          >
            <option value="">全部布料</option>
            {FABRIC_OPTIONS.map(f => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>难度</label>
          <select
            value={filters.difficulty}
            onChange={e => setFilters(prev => ({ ...prev, difficulty: e.target.value }))}
          >
            <option value="">全部难度</option>
            {DIFFICULTY_OPTIONS.map(d => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>状态</label>
          <select
            value={filters.status}
            onChange={e => setFilters(prev => ({ ...prev, status: e.target.value }))}
          >
            <option value="">全部状态</option>
            {STATUS_OPTIONS.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>小组</label>
          <select
            value={filters.group}
            onChange={e => setFilters(prev => ({ ...prev, group: e.target.value }))}
          >
            <option value="">全部小组</option>
            {groups.map(g => (
              <option key={g.id} value={g.id}>{g.name} ({g.memberCount}人)</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>负责人</label>
          <select
            value={filters.assignee}
            onChange={e => setFilters(prev => ({ ...prev, assignee: e.target.value }))}
          >
            <option value="">全部负责人</option>
            {assigneeOptions.map(a => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
        {(filters.fabric || filters.difficulty || filters.status || filters.group || filters.assignee || filters.search) && (
          <div className="filter-group" style={{ justifyContent: 'flex-end' }}>
            <label>&nbsp;</label>
            <button
              className="btn btn-secondary btn-small"
              onClick={() => setFilters({ fabric: '', difficulty: '', status: '', group: '', assignee: '', search: '' })}
            >
              清除筛选
            </button>
          </div>
        )}
      </div>

      {warnings.length > 0 && (
        <div className="warnings-panel">
          <h3>⚠️ 自动检查提醒 ({warnings.length}条)</h3>
          {warnings.slice(0, 5).map((w, i) => (
            <div key={i} className="warning-item">
              <span className="warning-type">{w.type}</span>
              <span>{w.message}</span>
            </div>
          ))}
          {warnings.length > 5 && (
            <div className="warning-item" style={{ color: '#999', fontStyle: 'italic' }}>
              还有 {warnings.length - 5} 条提醒，请查看各款式卡片详情...
            </div>
          )}
        </div>
      )}

      <div className="content-grid">
        <div>
          <div className="brooch-list">
            <div style={{ display: 'flex', alignItems: 'center', padding: '8px 0', fontSize: '13px', color: '#888' }}>
              <div className="checkbox-wrapper">
                <input
                  type="checkbox"
                  checked={filteredBrooches.length > 0 && filteredBrooches.every(b => selectedIds.has(b.id))}
                  ref={(el) => {
                    if (el) {
                      const selectedInFilter = filteredBrooches.filter(b => selectedIds.has(b.id)).length
                      el.indeterminate = selectedInFilter > 0 && selectedInFilter < filteredBrooches.length
                    }
                  }}
                  onChange={toggleSelectAll}
                />
              </div>
              <span>全选</span>
              <span style={{ marginLeft: 'auto' }}>共 {filteredBrooches.length} 个款式</span>
            </div>

            {filteredBrooches.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🌸</div>
                <p>暂无符合条件的款式</p>
                <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={openAddModal}>
                  添加第一个款式
                </button>
              </div>
            ) : (
              filteredBrooches.map(b => {
                const group = groups.find(g => g.id === b.groupId)
                const diff = DIFFICULTY_OPTIONS.find(d => d.value === b.difficulty)
                const stat = STATUS_OPTIONS.find(s => s.value === b.status)
                const cardWarnings = getBroochWarnings(b.id)
                const hasCardWarning = cardWarnings.length > 0

                return (
                  <div
                    key={b.id}
                    className={`brooch-card ${selectedIds.has(b.id) ? 'selected' : ''} ${hasCardWarning ? 'has-warning' : ''}`}
                  >
                    <div className="card-header">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="checkbox-wrapper">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(b.id)}
                            onChange={() => toggleSelect(b.id)}
                          />
                        </div>
                        <span className="card-title">{b.name}</span>
                        <span className={`badge-status ${stat?.className || ''}`}>
                          {stat?.label || b.status}
                        </span>
                      </div>
                      <div className="card-actions">
                        <select
                          value={b.status}
                          onChange={(e) => setStatus(b.id, e.target.value)}
                          style={{
                            padding: '6px 10px',
                            fontSize: '12px',
                            border: '1px solid #e0d8d0',
                            borderRadius: '6px',
                            background: '#faf8f6',
                            cursor: 'pointer',
                          }}
                        >
                          {STATUS_OPTIONS.map(s => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                        <button className="btn btn-secondary btn-small" onClick={() => openEditModal(b)}>
                          编辑
                        </button>
                        <button className="btn btn-secondary btn-small" onClick={() => duplicateBrooch(b)}>
                          复制
                        </button>
                        <button className="btn btn-danger btn-small" onClick={() => deleteBrooch(b.id)}>
                          删除
                        </button>
                      </div>
                    </div>

                    <div className="card-badges">
                      <span className="badge badge-fabric">{b.fabricType}</span>
                      <span className={`badge ${diff?.className || ''}`}>
                        难度: {diff?.label || b.difficulty}
                      </span>
                      {group && (
                        <span className="badge badge-group">
                          {group.name} ({group.memberCount}人)
                        </span>
                      )}
                      {b.assignee && (
                        <span className="badge badge-assignee">
                          👤 {b.assignee}
                        </span>
                      )}
                    </div>

                    <div className="card-details">
                      <div className="detail-item">
                        <div className="detail-label">针脚要求</div>
                        <div className="detail-value">{b.stitchRequirement || '-'}</div>
                      </div>
                      <div className="detail-item">
                        <div className="detail-label">配件数量</div>
                        <div className="detail-value">
                          {b.accessoryCount} 件
                          {group && b.accessoryCount < group.memberCount && (
                            <span style={{ color: '#e74c3c', marginLeft: '8px', fontSize: '12px' }}>
                              ⚠ 不足{group.memberCount}人
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="detail-item">
                        <div className="detail-label">预计时长</div>
                        <div className="detail-value">{b.estimatedTime} 分钟</div>
                      </div>
                    </div>

                    {b.productionSteps && (
                      <div className="detail-item" style={{ marginBottom: '12px' }}>
                        <div className="detail-label">制作步骤</div>
                        <div className="detail-value" style={{ whiteSpace: 'pre-line', lineHeight: '1.8' }}>
                          {b.productionSteps}
                        </div>
                      </div>
                    )}

                    {(b.demoNotes || b.alternativeMethod || !b.alternativeMethod) && (
                      <div className="card-details">
                        {b.demoNotes && (
                          <div className="detail-item">
                            <div className="detail-label">示范备注</div>
                            <div className="detail-value">{b.demoNotes}</div>
                          </div>
                        )}
                        {b.alternativeMethod ? (
                          <div className="detail-item">
                            <div className="detail-label">替代做法</div>
                            <div className="detail-value" style={{ color: '#27ae60' }}>✓ {b.alternativeMethod}</div>
                          </div>
                        ) : (
                          <div className="detail-item">
                            <div className="detail-label">替代做法</div>
                            <div className="detail-value" style={{ color: '#e74c3c' }}>✗ 未填写</div>
                          </div>
                        )}
                      </div>
                    )}

                    {hasCardWarning && (
                      <div className="card-warnings">
                        {cardWarnings.map((w, i) => (
                          <span key={i} className="card-warning">
                            ⚠ {w.type}: {w.message}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>

        <div className="sidebar">
          <div className="sidebar-section">
            <h3>📊 统计概览</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-number">{stats.total}</div>
                <div className="stat-label">总款式</div>
              </div>
              <div className="stat-item">
                <div className="stat-number" style={{ color: '#27ae60' }}>{stats.done}</div>
                <div className="stat-label">已完成</div>
              </div>
              <div className="stat-item">
                <div className="stat-number" style={{ color: '#3498db' }}>{stats.inProgress}</div>
                <div className="stat-label">制作中</div>
              </div>
              <div className="stat-item">
                <div className="stat-number" style={{ color: '#e74c3c' }}>{stats.needHelp}</div>
                <div className="stat-label">需协助</div>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <h3>👥 小组分配</h3>
            <div className="group-list">
              {groups.map(g => {
                const count = brooches.filter(b => b.groupId === g.id).length
                const hardCount = brooches.filter(b => b.groupId === g.id && b.difficulty === 'hard').length
                return (
                  <div key={g.id} className="group-item">
                    <div>
                      <span className="group-name">{g.name}</span>
                      <span style={{ color: '#999', fontSize: '12px', marginLeft: '8px' }}>
                        {g.memberCount}人
                      </span>
                      {hardCount >= 2 && (
                        <span style={{ color: '#e74c3c', fontSize: '11px', marginLeft: '6px' }}>
                          ⚠ 难度集中
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="group-count">{count} 个款式</span>
                      <button
                        className="btn btn-danger btn-small"
                        style={{ padding: '2px 8px', fontSize: '11px' }}
                        onClick={() => deleteGroup(g.id)}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                )
              })}
              <button
                className="btn btn-secondary btn-small"
                onClick={() => setShowGroupModal(true)}
                style={{ marginTop: '8px' }}
              >
                + 添加小组
              </button>
            </div>
          </div>

          <div className="sidebar-section">
            <h3>👤 负责人任务</h3>
            <div className="group-list">
              {assigneeOptions.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#999', fontSize: '13px', padding: '20px 0' }}>
                  暂无负责人
                </div>
              ) : (
                assigneeOptions.map(a => {
                  const count = brooches.filter(b => b.assignee === a).length
                  const isOverloaded = count >= 4
                  return (
                    <div key={a} className="group-item">
                      <span className="group-name" style={{ color: isOverloaded ? '#e74c3c' : undefined }}>
                        {a}
                        {isOverloaded && ' ⚠'}
                      </span>
                      <span className="group-count">{count} 个任务</span>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="modal">
            <div className="modal-header">
              <h2>{editingBrooch ? '编辑款式' : '新增款式'}</h2>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>款式名 *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="如：玫瑰花卉胸针"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>布料类型</label>
                    <select
                      value={formData.fabricType}
                      onChange={e => setFormData(prev => ({ ...prev, fabricType: e.target.value }))}
                    >
                      {FABRIC_OPTIONS.map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>难度</label>
                    <select
                      value={formData.difficulty}
                      onChange={e => setFormData(prev => ({ ...prev, difficulty: e.target.value }))}
                    >
                      {DIFFICULTY_OPTIONS.map(d => (
                        <option key={d.value} value={d.value}>{d.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>针脚要求</label>
                  <input
                    type="text"
                    value={formData.stitchRequirement}
                    onChange={e => setFormData(prev => ({ ...prev, stitchRequirement: e.target.value }))}
                    placeholder="如：卷针绣+锁边、回针缝"
                  />
                </div>

                <div className="form-group">
                  <label>制作步骤</label>
                  <textarea
                    value={formData.productionSteps}
                    onChange={e => setFormData(prev => ({ ...prev, productionSteps: e.target.value }))}
                    placeholder={`按步骤填写制作流程，每行一个步骤。如：
1. 裁剪布料
2. 缝制主体
3. 安装配件`}
                    style={{ minHeight: '120px' }}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>配件数量</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.accessoryCount}
                      onChange={e => setFormData(prev => ({ ...prev, accessoryCount: parseInt(e.target.value) || 0 }))}
                    />
                  </div>
                  <div className="form-group">
                    <label>预计时长（分钟）</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.estimatedTime}
                      onChange={e => setFormData(prev => ({ ...prev, estimatedTime: parseInt(e.target.value) || 0 }))}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>状态</label>
                    <select
                      value={formData.status}
                      onChange={e => setFormData(prev => ({ ...prev, status: e.target.value }))}
                    >
                      {STATUS_OPTIONS.map(s => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>分配小组</label>
                    <select
                      value={formData.groupId}
                      onChange={e => setFormData(prev => ({ ...prev, groupId: e.target.value }))}
                    >
                      <option value="">暂不分配</option>
                      {groups.map(g => (
                        <option key={g.id} value={g.id}>{g.name} ({g.memberCount}人)</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>负责人</label>
                  <input
                    type="text"
                    value={formData.assignee}
                    onChange={e => setFormData(prev => ({ ...prev, assignee: e.target.value }))}
                    placeholder="输入负责人姓名"
                    list="assignee-list"
                  />
                  <datalist id="assignee-list">
                    {assigneeOptions.map(a => (
                      <option key={a} value={a} />
                    ))}
                  </datalist>
                </div>

                <div className="form-group">
                  <label>示范备注</label>
                  <textarea
                    value={formData.demoNotes}
                    onChange={e => setFormData(prev => ({ ...prev, demoNotes: e.target.value }))}
                    placeholder="制作要点、注意事项、示范时需强调的内容..."
                  />
                </div>

                <div className="form-group">
                  <label>替代做法</label>
                  <textarea
                    value={formData.alternativeMethod}
                    onChange={e => setFormData(prev => ({ ...prev, alternativeMethod: e.target.value }))}
                    placeholder="简化方法、材料替换方案、适合新手的做法..."
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  取消
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingBrooch ? '保存修改' : '添加款式'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showBatchAssignee && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowBatchAssignee(false)}>
          <div className="modal" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2>批量设置负责人</h2>
              <button className="modal-close" onClick={() => setShowBatchAssignee(false)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: '16px', fontSize: '14px', color: '#666' }}>
                将为选中的 {selectedIds.size} 个款式设置负责人
              </p>
              <div className="form-group">
                <label>负责人姓名</label>
                <input
                  type="text"
                  value={batchAssigneeValue}
                  onChange={e => setBatchAssigneeValue(e.target.value)}
                  placeholder="输入负责人姓名"
                  autoFocus
                  list="batch-assignee-list"
                />
                <datalist id="batch-assignee-list">
                  {assigneeOptions.map(a => (
                    <option key={a} value={a} />
                  ))}
                </datalist>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowBatchAssignee(false)}>
                取消
              </button>
              <button className="btn btn-primary" onClick={applyBatchAssignee}>
                确认设置
              </button>
            </div>
          </div>
        </div>
      )}

      {showGroupModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowGroupModal(false)}>
          <div className="modal" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2>添加小组</h2>
              <button className="modal-close" onClick={() => setShowGroupModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>小组名称</label>
                <input
                  type="text"
                  value={newGroupName}
                  onChange={e => setNewGroupName(e.target.value)}
                  placeholder="如：第五组"
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label>小组人数</label>
                <input
                  type="number"
                  min="1"
                  value={newGroupCount}
                  onChange={e => setNewGroupCount(parseInt(e.target.value) || 1)}
                />
              </div>
              <div style={{ marginTop: '16px' }}>
                <label style={{ fontSize: '13px', fontWeight: 500, color: '#555', marginBottom: '8px', display: 'block' }}>
                  现有小组
                </label>
                <div className="group-list">
                  {groups.map(g => {
                    const count = brooches.filter(b => b.groupId === g.id).length
                    return (
                      <div key={g.id} className="group-item">
                        <span>{g.name} ({g.memberCount}人)</span>
                        <span className="group-count">{count} 个款式</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowGroupModal(false)}>
                关闭
              </button>
              <button className="btn btn-primary" onClick={addGroup}>
                添加小组
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
