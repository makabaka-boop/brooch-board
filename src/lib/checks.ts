import type { Brooch, Group, Issue, Member } from "@/types";

export function runChecks(
  broochs: Brooch[],
  groups: Group[],
  members: Member[],
): Issue[] {
  const issues: Issue[] = [];

  const memberCountByGroup = new Map<string, number>();
  for (const g of groups) memberCountByGroup.set(g.id, 0);
  for (const m of members) {
    memberCountByGroup.set(
      m.groupId,
      (memberCountByGroup.get(m.groupId) ?? 0) + 1,
    );
  }
  const groupName = (id: string | null) =>
    groups.find((g) => g.id === id)?.name ?? "未分配";
  const memberName = (id: string | null) =>
    members.find((m) => m.id === id)?.name ?? "未指定";

  // R1: accessoryCount < group member count
  for (const b of broochs) {
    if (!b.groupId) continue;
    const need = memberCountByGroup.get(b.groupId) ?? 0;
    if (need > 0 && b.accessoryCount < need) {
      issues.push({
        id: `R1-${b.id}`,
        rule: "R1",
        level: "danger",
        title: `配件不足：${b.name}`,
        detail: `${groupName(b.groupId)}有 ${need} 位组员，但仅准备了 ${b.accessoryCount} 份配件。`,
        broochIds: [b.id],
      });
    }
  }

  // R2: 同小组挑战级款式 >= 3
  const challengeByGroup = new Map<string, Brooch[]>();
  for (const b of broochs) {
    if (b.difficulty === "挑战" && b.groupId) {
      const arr = challengeByGroup.get(b.groupId) ?? [];
      arr.push(b);
      challengeByGroup.set(b.groupId, arr);
    }
  }
  for (const [gid, arr] of challengeByGroup.entries()) {
    if (arr.length >= 3) {
      issues.push({
        id: `R2-${gid}`,
        rule: "R2",
        level: "warn",
        title: `难度过载：${groupName(gid)}`,
        detail: `共有 ${arr.length} 个「挑战」级款式，建议拆分到其他小组。`,
        broochIds: arr.map((x) => x.id),
      });
    }
  }

  // R3: 示范备注重复
  const noteMap = new Map<string, Brooch[]>();
  for (const b of broochs) {
    const key = b.demoNote.replace(/\s+/g, "");
    if (!key) continue;
    const arr = noteMap.get(key) ?? [];
    arr.push(b);
    noteMap.set(key, arr);
  }
  for (const [key, arr] of noteMap.entries()) {
    if (arr.length >= 2) {
      issues.push({
        id: `R3-${key.slice(0, 8)}-${arr.length}`,
        rule: "R3",
        level: "info",
        title: `示范备注重复 (${arr.length} 条)`,
        detail: `${arr.map((b) => b.name).join("、")} 共用同一份示范备注，建议合并示范或区分细节。`,
        broochIds: arr.map((x) => x.id),
      });
    }
  }

  // R4: 替代做法缺失
  for (const b of broochs) {
    if (!b.alternative.trim()) {
      issues.push({
        id: `R4-${b.id}`,
        rule: "R4",
        level: "info",
        title: `替代做法缺失：${b.name}`,
        detail: `尚未填写「替代做法」，建议补充以应对突发情况。`,
        broochIds: [b.id],
      });
    }
  }

  // R5: 负责人任务过多
  const activeStatus = new Set(["待示范", "制作中", "需协助"]);
  const tasksByMember = new Map<string, Brooch[]>();
  for (const b of broochs) {
    if (!b.memberId) continue;
    if (!activeStatus.has(b.status)) continue;
    const arr = tasksByMember.get(b.memberId) ?? [];
    arr.push(b);
    tasksByMember.set(b.memberId, arr);
  }
  for (const [mid, arr] of tasksByMember.entries()) {
    if (arr.length >= 4) {
      issues.push({
        id: `R5-${mid}`,
        rule: "R5",
        level: "warn",
        title: `负责人超载：${memberName(mid)}`,
        detail: `当前同时负责 ${arr.length} 个进行中的款式，建议分摊。`,
        broochIds: arr.map((x) => x.id),
      });
    }
  }

  return issues;
}
