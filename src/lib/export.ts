import type { Brooch, Group, Member } from "@/types";

function csvEscape(value: unknown): string {
  const s = String(value ?? "");
  if (/["\n,]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportCsv(
  broochs: Brooch[],
  groups: Group[],
  members: Member[],
): void {
  const groupMap = new Map(groups.map((g) => [g.id, g.name]));
  const memberMap = new Map(members.map((m) => [m.id, m.name]));
  const headers = [
    "款式名",
    "布料",
    "针脚要求",
    "配件数量",
    "难度",
    "预计时长(分钟)",
    "示范备注",
    "替代做法",
    "状态",
    "小组",
    "负责人",
  ];
  const rows = broochs.map((b) =>
    [
      b.name,
      b.fabric,
      b.stitch,
      b.accessoryCount,
      b.difficulty,
      b.durationMinutes,
      b.demoNote,
      b.alternative,
      b.status,
      b.groupId ? groupMap.get(b.groupId) ?? "" : "",
      b.memberId ? memberMap.get(b.memberId) ?? "" : "",
    ]
      .map(csvEscape)
      .join(","),
  );
  const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
  download(csv, "text/csv;charset=utf-8", `brooch-list-${stamp()}.csv`);
}

export function exportJson(
  broochs: Brooch[],
  groups: Group[],
  members: Member[],
): void {
  const data = {
    exportedAt: new Date().toISOString(),
    groups,
    members,
    broochs,
  };
  download(
    JSON.stringify(data, null, 2),
    "application/json",
    `brooch-list-${stamp()}.json`,
  );
}

function stamp() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(
    d.getHours(),
  )}${pad(d.getMinutes())}`;
}

function download(content: string, mime: string, filename: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 800);
}
