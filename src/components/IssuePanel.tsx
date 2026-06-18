import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ChevronDown,
  Info,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { Issue } from "@/types";
import { cn } from "@/lib/utils";

const levelMeta: Record<
  Issue["level"],
  { icon: React.ReactNode; label: string; color: string; bg: string }
> = {
  danger: {
    icon: <ShieldAlert className="w-4 h-4" />,
    label: "严重",
    color: "text-clay-light",
    bg: "bg-clay/10 border-clay/30",
  },
  warn: {
    icon: <AlertTriangle className="w-4 h-4" />,
    label: "警告",
    color: "text-mustard",
    bg: "bg-mustard/10 border-mustard/30",
  },
  info: {
    icon: <Info className="w-4 h-4" />,
    label: "提示",
    color: "text-mint",
    bg: "bg-mint/8 border-mint/25",
  },
};

const order: Issue["level"][] = ["danger", "warn", "info"];

interface IssuePanelProps {
  issues: Issue[];
  onJump: (broochId: string) => void;
}

export function IssuePanel({ issues, onJump }: IssuePanelProps) {
  const [open, setOpen] = useState(true);
  if (issues.length === 0) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 mb-5 border border-mint/30 bg-mint/8 rounded-sm">
        <ShieldCheck className="w-4 h-4 text-mint" />
        <p className="text-sm text-mint">
          自动检查未发现冲突 · 一切就绪，可以开针。
        </p>
      </div>
    );
  }

  const grouped = order
    .map((lvl) => ({ level: lvl, items: issues.filter((i) => i.level === lvl) }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="mb-6 border border-cream-100/12 rounded-sm overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 bg-ink-950/55 hover:bg-ink-950/75 transition-colors"
      >
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 text-clay-light" />
          <span className="font-display text-base text-cream-50">
            自动检查 · {issues.length} 项待关注
          </span>
          <div className="flex items-center gap-1.5 text-[11px]">
            {grouped.map((g) => (
              <span
                key={g.level}
                className={cn(
                  "pill border",
                  levelMeta[g.level].bg,
                  levelMeta[g.level].color,
                )}
              >
                {levelMeta[g.level].label} {g.items.length}
              </span>
            ))}
          </div>
        </div>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-cream-300/60 transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      {open ? (
        <motion.ul
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="divide-y divide-cream-100/8 bg-ink-900/60 overflow-hidden"
        >
          {grouped.flatMap((g) =>
            g.items.map((i) => {
              const meta = levelMeta[i.level];
              return (
                <li
                  key={i.id}
                  className="px-4 py-3 flex items-start gap-3 hover:bg-white/3 transition-colors"
                >
                  <span
                    className={cn(
                      "mt-0.5 w-7 h-7 rounded-sm flex items-center justify-center border",
                      meta.bg,
                      meta.color,
                    )}
                  >
                    {meta.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "text-[10px] uppercase tracking-[0.22em] font-medium",
                          meta.color,
                        )}
                      >
                        {meta.label} · 规则 {i.rule}
                      </span>
                    </div>
                    <p className="text-sm text-cream-50 font-medium mt-0.5">
                      {i.title}
                    </p>
                    <p className="text-[13px] text-cream-300/75 mt-0.5 leading-relaxed">
                      {i.detail}
                    </p>
                  </div>
                  {i.broochIds.length > 0 ? (
                    <button
                      onClick={() => onJump(i.broochIds[0])}
                      className="text-[12px] text-clay-light hover:text-clay self-center whitespace-nowrap"
                    >
                      查看 →
                    </button>
                  ) : null}
                </li>
              );
            }),
          )}
        </motion.ul>
      ) : null}
    </div>
  );
}
