import { motion } from "framer-motion";
import {
  AlertTriangle,
  Download,
  FileJson,
  Plus,
  Scissors,
  Users,
} from "lucide-react";
import type { Brooch, Issue, Member } from "@/types";
import { exportCsv, exportJson } from "@/lib/export";

interface HeaderProps {
  totalCount: number;
  visibleCount: number;
  statusCounts: Record<string, number>;
  issues: Issue[];
  maxLoad: number;
  broochs: Brooch[];
  filteredBroochs: Brooch[];
  groups: { id: string; name: string; color: string }[];
  members: Member[];
  onCreate: () => void;
  onOpenGroups: () => void;
}

export function Header(props: HeaderProps) {
  const {
    totalCount,
    visibleCount,
    statusCounts,
    issues,
    maxLoad,
    filteredBroochs,
    groups,
    members,
    onCreate,
    onOpenGroups,
  } = props;

  const dangerCount = issues.filter((i) => i.level === "danger").length;
  const warnCount = issues.filter((i) => i.level === "warn").length;

  const stats = [
    { label: "款式总数", value: totalCount, suffix: `· 当前显示 ${visibleCount}` },
    { label: "待示范", value: statusCounts["待示范"] ?? 0, accent: "text-mustard" },
    { label: "制作中", value: statusCounts["制作中"] ?? 0, accent: "text-clay-light" },
    { label: "需协助", value: statusCounts["需协助"] ?? 0, accent: "text-rose" },
    { label: "完成展示", value: statusCounts["完成展示"] ?? 0, accent: "text-mint" },
    { label: "负责人最大任务", value: maxLoad, suffix: "（进行中）" },
  ];

  return (
    <header className="relative">
      <div className="px-8 pt-10 pb-6 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 text-cream-300/70 text-[11px] uppercase tracking-[0.32em] mb-2">
              <Scissors className="w-3.5 h-3.5" />
              <span>Atelier · Brooch Workshop</span>
              <span className="w-10 h-px bg-cream-300/30" />
              <span>2026 春季工坊</span>
            </div>
            <h1 className="font-display text-4xl lg:text-5xl tracking-tight text-cream-50 leading-[1.05]">
              布艺胸针工坊看板
              <span className="font-display italic text-clay-light"> · 工作台</span>
            </h1>
            <p className="mt-3 max-w-xl text-cream-300/85 text-sm leading-relaxed">
              整理款式、统筹小组、追踪示范进度。所有数据保存在本机 IndexedDB
              中，关页再开仍如初见。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-outline" onClick={onOpenGroups}>
              <Users className="w-4 h-4" /> 小组与组员
            </button>
            <button
              className="btn-paper"
              onClick={() => exportCsv(filteredBroochs, groups, members)}
            >
              <Download className="w-4 h-4" /> 导出 CSV
            </button>
            <button
              className="btn-ghost"
              onClick={() => exportJson(filteredBroochs, groups, members)}
            >
              <FileJson className="w-4 h-4" /> 导出 JSON
            </button>
            <button className="btn-primary" onClick={onCreate}>
              <Plus className="w-4 h-4" /> 新增款式
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-cream-100/10 border border-cream-100/10 overflow-hidden rounded-sm">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i, duration: 0.4, ease: "easeOut" }}
              className="bg-ink-950/70 px-5 py-4 relative"
            >
              <div className="text-[10px] uppercase tracking-[0.22em] text-cream-300/55">
                {s.label}
              </div>
              <div
                className={`mt-2 font-mono text-3xl ${s.accent ?? "text-cream-50"}`}
              >
                {String(s.value).padStart(2, "0")}
              </div>
              {s.suffix ? (
                <div className="mt-1 text-[11px] text-cream-300/55">{s.suffix}</div>
              ) : null}
              <div className="absolute left-5 right-5 bottom-1 h-px bg-stitch-x text-cream-300/30" />
            </motion.div>
          ))}
        </div>

        {dangerCount + warnCount > 0 ? (
          <div className="mt-3 inline-flex items-center gap-2 text-[12px] text-clay-light">
            <AlertTriangle className="w-3.5 h-3.5" />
            自动检查：
            <span className="text-clay-light font-medium">{dangerCount} 严重</span>
            <span className="text-cream-300/40">·</span>
            <span className="text-mustard font-medium">{warnCount} 警告</span>
            <span className="text-cream-300/40">·</span>
            <span className="text-cream-300/60">
              {issues.length - dangerCount - warnCount} 提示
            </span>
          </div>
        ) : null}
      </div>
      <div className="stitch-divider mx-8 lg:mx-12" />
    </header>
  );
}
