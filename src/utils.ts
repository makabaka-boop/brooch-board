import type { BroochStyle, Group, ValidationWarning } from './types';

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function runValidationChecks(
  styles: BroochStyle[],
  groups: Group[]
): ValidationWarning[] {
  const warnings: ValidationWarning[] = [];
  const groupMap = new Map(groups.map((g) => [g.id, g]));

  const assigneeCount = new Map<string, number>();
  const demoNoteMap = new Map<string, string[]>();

  for (const s of styles) {
    if (s.assignee.trim()) {
      assigneeCount.set(s.assignee, (assigneeCount.get(s.assignee) ?? 0) + 1);
    }
    const key = s.demoNotes.trim();
    if (key) {
      if (!demoNoteMap.has(key)) demoNoteMap.set(key, []);
      demoNoteMap.get(key)!.push(s.id);
    }
  }

  for (const s of styles) {
    if (s.groupId) {
      const grp = groupMap.get(s.groupId);
      if (grp && grp.memberCount > 0 && s.accessoryCount < grp.memberCount) {
        warnings.push({
          styleId: s.id,
          type: 'accessory_low',
          message: `配件数量(${s.accessoryCount})低于小组人数(${grp.memberCount})`,
        });
      }
    }

    if (s.groupId && s.difficulty === '困难') {
      const hardCount = styles.filter(
        (x) => x.groupId === s.groupId && x.difficulty === '困难'
      ).length;
      if (hardCount >= 2) {
        warnings.push({
          styleId: s.id,
          type: 'difficulty_cluster',
          message: '同小组困难款式过多，建议分散',
        });
      }
    }

    const noteKey = s.demoNotes.trim();
    if (noteKey) {
      const ids = demoNoteMap.get(noteKey)!;
      if (ids.length > 1) {
        warnings.push({
          styleId: s.id,
          type: 'demo_duplicate',
          message: '示范备注与其他款式重复',
        });
      }
    }

    if (!s.alternativeMethods.trim()) {
      warnings.push({
        styleId: s.id,
        type: 'alt_missing',
        message: '替代做法尚未填写',
      });
    }

    if (s.steps.length === 0) {
      warnings.push({
        styleId: s.id,
        type: 'alt_missing',
        message: '制作步骤尚未添加',
      });
    }

    if (s.assignee.trim()) {
      const cnt = assigneeCount.get(s.assignee) ?? 0;
      if (cnt >= 4) {
        warnings.push({
          styleId: s.id,
          type: 'assignee_overload',
          message: `负责人"${s.assignee}"任务过多(${cnt}项)`,
        });
      }
    }
  }

  return warnings;
}

export function exportToCSV(styles: BroochStyle[], groups: Group[]): string {
  const groupMap = new Map(groups.map((g) => [g.id, g.name]));
  const headers = [
    '款式名', '布料类型', '针脚要求', '配件数量', '难度',
    '预计时长', '示范备注', '替代做法', '制作步骤', '状态', '小组', '负责人'
  ];
  const rows = styles.map((s) => {
    const stepsText = s.steps
      .map((st, i) => `${i + 1}. ${st.title}${st.detail ? '：' + st.detail : ''}`)
      .join(' | ');
    return [
      s.name, s.fabricType, s.stitchRequirement, String(s.accessoryCount),
      s.difficulty, s.estimatedDuration, s.demoNotes, s.alternativeMethods,
      stepsText,
      s.status, s.groupId ? groupMap.get(s.groupId) ?? '' : '', s.assignee,
    ];
  });
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const all = [headers, ...rows].map((r) => r.map(escape).join(',')).join('\n');
  return '\uFEFF' + all;
}

export function downloadCSV(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
