import { AnimatePresence, motion } from "framer-motion";
import { Copy, Download, Layers, UserCheck, X } from "lucide-react";
import type { BroochStatus, Group, Member } from "@/types";
import { STATUSES } from "@/types";

const NONE_VALUE = "__none__";
const PLACEHOLDER = "__placeholder__";

interface BatchToolbarProps {
  selectionCount: number;
  groups: Group[];
  members: Member[];
  onClear: () => void;
  onAssignGroup: (groupId: string | null) => void;
  onAssignMember: (memberId: string | null) => void;
  onSetStatus: (status: BroochStatus) => void;
  onDuplicate: () => void;
  onExport: () => void;
}

export function BatchToolbar({
  selectionCount,
  groups,
  members,
  onClear,
  onAssignGroup,
  onAssignMember,
  onSetStatus,
  onDuplicate,
  onExport,
}: BatchToolbarProps) {
  return (
    <AnimatePresence>
      {selectionCount > 0 ? (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-32px)]"
        >
          <div className="bg-ink-900/95 backdrop-blur border border-cream-100/15 shadow-paper rounded-sm flex flex-wrap items-center gap-2 px-3 py-2.5">
            <div className="flex items-center gap-2 pr-3 border-r border-cream-100/10">
              <span className="font-mono text-xl text-clay-light">
                {String(selectionCount).padStart(2, "0")}
              </span>
              <span className="text-[11px] uppercase tracking-[0.22em] text-cream-300/70">
                已选中
              </span>
            </div>

            <BatchSelect
              icon={<Layers className="w-3.5 h-3.5" />}
              label="分配小组"
              placeholder="选择小组…"
              onChange={(v) => {
                if (v === NONE_VALUE) onAssignGroup(null);
                else onAssignGroup(v);
              }}
            >
              <option value={NONE_VALUE}>清空小组分配</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </BatchSelect>

            <BatchSelect
              icon={<UserCheck className="w-3.5 h-3.5" />}
              label="设置负责人"
              placeholder="选择负责人…"
              onChange={(v) => {
                if (v === NONE_VALUE) onAssignMember(null);
                else onAssignMember(v);
              }}
            >
              <option value={NONE_VALUE}>清空负责人</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </BatchSelect>

            <BatchSelect
              icon={
                <span className="w-1.5 h-1.5 rounded-full bg-mustard inline-block" />
              }
              label="切换状态"
              placeholder="选择状态…"
              onChange={(v) => onSetStatus(v as BroochStatus)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </BatchSelect>

            <button onClick={onDuplicate} className="btn-ghost text-xs px-2.5">
              <Copy className="w-3.5 h-3.5" /> 批量复制
            </button>
            <button onClick={onExport} className="btn-paper text-xs px-2.5">
              <Download className="w-3.5 h-3.5" /> 导出选中
            </button>
            <button
              onClick={onClear}
              className="ml-1 w-7 h-7 rounded-sm flex items-center justify-center text-cream-300/65 hover:text-rose hover:bg-rose/15"
              aria-label="清空选择"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function BatchSelect({
  label,
  icon,
  placeholder,
  onChange,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  placeholder: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-center gap-1.5 text-xs text-cream-300/80">
      <span className="flex items-center gap-1 px-2 py-1 bg-ink-950/60 border border-cream-100/10 rounded-sm">
        {icon}
        {label}
      </span>
      <select
        defaultValue={PLACEHOLDER}
        onChange={(e) => {
          const v = e.target.value;
          e.currentTarget.value = PLACEHOLDER;
          if (v === PLACEHOLDER) return;
          onChange(v);
        }}
        className="bg-ink-950/60 border border-cream-100/15 rounded-sm text-xs text-cream-50 py-1.5 px-2 outline-none hover:border-clay focus:border-clay"
      >
        <option value={PLACEHOLDER} disabled hidden>
          {placeholder}
        </option>
        {children}
      </select>
    </label>
  );
}
