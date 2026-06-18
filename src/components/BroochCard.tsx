import { motion } from "framer-motion";
import {
  Clock,
  Copy,
  Pencil,
  Scissors,
  Sparkles,
  Trash2,
  AlertCircle,
} from "lucide-react";
import type { Brooch, Group, Member } from "@/types";
import { difficultyTone, initials, statusTone } from "@/lib/tone";
import { cn } from "@/lib/utils";

interface BroochCardProps {
  brooch: Brooch;
  group?: Group;
  member?: Member;
  selected: boolean;
  highlightIssue?: boolean;
  onToggleSelect: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export function BroochCard({
  brooch,
  group,
  member,
  selected,
  highlightIssue,
  onToggleSelect,
  onEdit,
  onDuplicate,
  onDelete,
}: BroochCardProps) {
  const tone = difficultyTone[brooch.difficulty];
  const status = statusTone[brooch.status];
  const noAlternative = !brooch.alternative.trim();

  return (
    <motion.article
      layout
      data-brooch-id={brooch.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
      className={cn(
        "group paper-card relative overflow-hidden rounded-sm flex flex-col",
        "transition-all duration-200 hover:-translate-y-1 hover:shadow-paper",
        selected && "ring-2 ring-clay shadow-glow",
        highlightIssue && !selected && "ring-1 ring-rose/60",
      )}
    >
      <div className={cn("absolute inset-y-0 left-0 w-1.5", tone.bar)} />
      <div className="grain-overlay" />

      <div className="relative px-5 pt-4 pb-3">
        <div className="flex items-start gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSelect();
            }}
            aria-label="选择款式"
            className={cn(
              "mt-1 w-4 h-4 border border-ink-900/30 flex items-center justify-center transition-colors",
              selected ? "bg-clay border-clay text-cream-50" : "bg-transparent",
            )}
          >
            {selected ? <span className="block w-2 h-2 bg-cream-50" /> : null}
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-ink-900/55">
              <Scissors className="w-3 h-3" />
              <span>{brooch.fabric}</span>
              <span className="text-ink-900/25">·</span>
              <span>{brooch.stitch}</span>
            </div>
            <h3 className="font-display text-[22px] leading-tight text-ink-900 mt-1">
              {brooch.name}
            </h3>
          </div>
          <div className={cn("pill", status.bg, status.text)}>
            <span className={cn("w-1.5 h-1.5 rounded-full", status.dot)} />
            {brooch.status}
          </div>
        </div>
      </div>

      <div className="px-5 pb-3 grid grid-cols-3 gap-3">
        <Metric
          label="配件"
          value={brooch.accessoryCount}
          unit="份"
          tone="text-ink-900"
        />
        <Metric
          label="时长"
          value={brooch.durationMinutes}
          unit="分"
          tone="text-ink-900"
          icon={<Clock className="w-3 h-3" />}
        />
        <Metric
          label="难度"
          value={brooch.difficulty}
          tone={tone.text}
          plain
        />
      </div>

      <div className="px-5">
        <div className="h-px bg-stitch-x text-ink-900/20" />
      </div>

      <div className="px-5 py-3 space-y-2 text-[13px] leading-relaxed text-ink-900/85 flex-1">
        <div>
          <span className="text-[10px] uppercase tracking-[0.22em] text-ink-900/45 mr-2">
            示范
          </span>
          <span className="line-clamp-2">{brooch.demoNote || "—"}</span>
        </div>
        <div>
          <span className="text-[10px] uppercase tracking-[0.22em] text-ink-900/45 mr-2">
            替代
          </span>
          {noAlternative ? (
            <span className="inline-flex items-center gap-1 text-rose text-[12px]">
              <AlertCircle className="w-3 h-3" />
              尚未填写替代做法
            </span>
          ) : (
            <span className="line-clamp-2">{brooch.alternative}</span>
          )}
        </div>
      </div>

      <div className="px-5 pb-4 pt-2 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          {group ? (
            <span
              className="pill bg-ink-900/8 text-ink-900 border border-ink-900/10 max-w-[120px] truncate"
              style={{
                backgroundColor: group.color + "22",
                color: group.color,
                borderColor: group.color + "44",
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-sm"
                style={{ backgroundColor: group.color }}
              />
              {group.name}
            </span>
          ) : (
            <span className="pill bg-ink-900/8 text-ink-900/55">未分配小组</span>
          )}
          {member ? (
            <span className="flex items-center gap-1.5 text-[12px] text-ink-900">
              <span className="w-6 h-6 rounded-full bg-ink-900 text-cream-50 text-[10px] font-mono flex items-center justify-center">
                {initials(member.name)}
              </span>
              {member.name}
            </span>
          ) : (
            <span className="text-[12px] text-ink-900/45 inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              待指派
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <IconBtn label="编辑" onClick={onEdit}>
            <Pencil className="w-3.5 h-3.5" />
          </IconBtn>
          <IconBtn label="复制" onClick={onDuplicate}>
            <Copy className="w-3.5 h-3.5" />
          </IconBtn>
          <IconBtn label="删除" onClick={onDelete} danger>
            <Trash2 className="w-3.5 h-3.5" />
          </IconBtn>
        </div>
      </div>
    </motion.article>
  );
}

function Metric({
  label,
  value,
  unit,
  icon,
  tone,
  plain,
}: {
  label: string;
  value: number | string;
  unit?: string;
  icon?: React.ReactNode;
  tone: string;
  plain?: boolean;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.22em] text-ink-900/45 mb-1 flex items-center gap-1">
        {icon}
        {label}
      </div>
      <div
        className={cn(
          "flex items-baseline gap-1",
          plain ? "font-display text-base font-medium" : "font-mono text-xl",
          tone,
        )}
      >
        <span>{value}</span>
        {unit ? (
          <span className="text-[10px] uppercase tracking-widest text-ink-900/45">
            {unit}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function IconBtn({
  label,
  onClick,
  children,
  danger,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <button
      title={label}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "w-7 h-7 rounded-sm flex items-center justify-center transition-colors",
        danger
          ? "text-rose hover:bg-rose/15"
          : "text-ink-900/65 hover:bg-ink-900/10 hover:text-ink-900",
      )}
    >
      {children}
    </button>
  );
}
