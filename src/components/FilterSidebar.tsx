import { Search, X, Filter as FilterIcon, Trash2 } from "lucide-react";
import { useBoardStore } from "@/store/useBoardStore";
import { DIFFICULTIES, STATUSES } from "@/types";
import type { Difficulty, BroochStatus } from "@/types";
import { difficultyTone, statusTone } from "@/lib/tone";
import { cn } from "@/lib/utils";

export function FilterSidebar({
  fabrics,
}: {
  fabrics: string[];
}) {
  const filter = useBoardStore((s) => s.filter);
  const groups = useBoardStore((s) => s.groups);
  const members = useBoardStore((s) => s.members);
  const setFilter = useBoardStore((s) => s.setFilter);
  const toggleFilterValue = useBoardStore((s) => s.toggleFilterValue);
  const clearFilter = useBoardStore((s) => s.clearFilter);
  const resetData = useBoardStore((s) => s.resetData);

  const isActive =
    filter.search ||
    filter.fabrics.length ||
    filter.difficulties.length ||
    filter.statuses.length ||
    filter.groupIds.length ||
    filter.memberIds.length;

  return (
    <aside className="w-72 shrink-0 px-6 py-6 sticky top-0 max-h-screen overflow-y-auto border-r border-cream-100/8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-cream-100">
          <FilterIcon className="w-4 h-4" />
          <h3 className="font-display text-lg">筛选 · Sift</h3>
        </div>
        {isActive ? (
          <button
            onClick={clearFilter}
            className="text-[11px] text-clay-light hover:text-clay flex items-center gap-1"
          >
            <X className="w-3 h-3" /> 清空
          </button>
        ) : null}
      </div>

      <div className="relative mb-5">
        <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-cream-300/45" />
        <input
          type="text"
          value={filter.search}
          onChange={(e) => setFilter({ search: e.target.value })}
          placeholder="搜索款式名 / 布料 / 备注…"
          className="input-field pl-8"
        />
      </div>

      <Section title="难度">
        <div className="flex flex-wrap gap-1.5">
          {DIFFICULTIES.map((d) => {
            const active = filter.difficulties.includes(d as Difficulty);
            const tone = difficultyTone[d];
            return (
              <button
                key={d}
                onClick={() => toggleFilterValue("difficulties", d)}
                className={cn(
                  "chip border transition-colors",
                  active
                    ? `${tone.bg} ${tone.text} ${tone.border}`
                    : "border-cream-100/15 text-cream-300/65 hover:text-cream-100",
                )}
              >
                {d}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="状态">
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((s) => {
            const active = filter.statuses.includes(s as BroochStatus);
            const tone = statusTone[s];
            return (
              <button
                key={s}
                onClick={() => toggleFilterValue("statuses", s)}
                className={cn(
                  "chip border flex items-center transition-colors",
                  active
                    ? `${tone.bg} ${tone.text} border-current/40`
                    : "border-cream-100/15 text-cream-300/65 hover:text-cream-100",
                )}
              >
                <span className={cn("w-1.5 h-1.5 rounded-full", tone.dot)} />
                {s}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="布料">
        <div className="flex flex-wrap gap-1.5">
          {fabrics.length === 0 ? (
            <p className="text-[11px] text-cream-300/45">暂无布料</p>
          ) : (
            fabrics.map((f) => {
              const active = filter.fabrics.includes(f);
              return (
                <button
                  key={f}
                  onClick={() => toggleFilterValue("fabrics", f)}
                  className={cn(
                    "chip border transition-colors",
                    active
                      ? "bg-cream-100 text-ink-900 border-cream-100"
                      : "border-cream-100/15 text-cream-300/65 hover:text-cream-100",
                  )}
                >
                  {f}
                </button>
              );
            })
          )}
        </div>
      </Section>

      <Section title="小组">
        <div className="flex flex-col gap-1">
          {groups.map((g) => {
            const active = filter.groupIds.includes(g.id);
            return (
              <button
                key={g.id}
                onClick={() => toggleFilterValue("groupIds", g.id)}
                className={cn(
                  "flex items-center gap-2 px-2 py-1.5 text-sm rounded-sm transition-colors",
                  active
                    ? "bg-cream-100/10 text-cream-50"
                    : "text-cream-300/70 hover:text-cream-100",
                )}
              >
                <span
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: g.color }}
                />
                <span>{g.name}</span>
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="负责人">
        <div className="flex flex-wrap gap-1.5">
          {members.map((m) => {
            const active = filter.memberIds.includes(m.id);
            return (
              <button
                key={m.id}
                onClick={() => toggleFilterValue("memberIds", m.id)}
                className={cn(
                  "chip border transition-colors",
                  active
                    ? "bg-clay/15 text-clay-light border-clay/40"
                    : "border-cream-100/15 text-cream-300/65 hover:text-cream-100",
                )}
              >
                {m.name}
              </button>
            );
          })}
        </div>
      </Section>

      <div className="mt-6 stitch-divider" />
      <button
        onClick={() => {
          if (
            confirm(
              "重置将清空所有数据并恢复示例款式（无法撤销），确定继续吗？",
            )
          ) {
            resetData();
          }
        }}
        className="mt-5 w-full text-[11px] text-cream-300/50 hover:text-rose flex items-center justify-center gap-1"
      >
        <Trash2 className="w-3 h-3" /> 重置示例数据
      </button>
    </aside>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-5">
      <h4 className="text-[10px] uppercase tracking-[0.22em] text-cream-300/55 mb-2">
        {title}
      </h4>
      {children}
    </div>
  );
}
