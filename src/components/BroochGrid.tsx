import { AnimatePresence } from "framer-motion";
import { Plus, Sparkles } from "lucide-react";
import type { Brooch, Group, Issue, Member } from "@/types";
import { BroochCard } from "./BroochCard";

interface BroochGridProps {
  broochs: Brooch[];
  groups: Group[];
  members: Member[];
  selection: string[];
  issues: Issue[];
  onToggleSelect: (id: string) => void;
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
}

export function BroochGrid({
  broochs,
  groups,
  members,
  selection,
  issues,
  onToggleSelect,
  onEdit,
  onDuplicate,
  onDelete,
  onCreate,
}: BroochGridProps) {
  const issueIds = new Set<string>();
  for (const i of issues) {
    if (i.level === "danger" || i.level === "warn") {
      i.broochIds.forEach((id) => issueIds.add(id));
    }
  }

  if (broochs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 rounded-full bg-cream-100/8 flex items-center justify-center mb-4">
          <Sparkles className="w-7 h-7 text-clay-light" />
        </div>
        <h3 className="font-display text-2xl text-cream-50 mb-2">
          这里安静得像没绷线的绣框
        </h3>
        <p className="text-cream-300/70 text-sm mb-5 max-w-sm">
          调整左侧筛选条件，或新增一款胸针，让它跃然台面。
        </p>
        <button className="btn-primary" onClick={onCreate}>
          <Plus className="w-4 h-4" /> 新增第一款
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-5 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
      <AnimatePresence>
        {broochs.map((b) => (
          <BroochCard
            key={b.id}
            brooch={b}
            group={groups.find((g) => g.id === b.groupId) || undefined}
            member={members.find((m) => m.id === b.memberId) || undefined}
            selected={selection.includes(b.id)}
            highlightIssue={issueIds.has(b.id)}
            onToggleSelect={() => onToggleSelect(b.id)}
            onEdit={() => onEdit(b.id)}
            onDuplicate={() => onDuplicate(b.id)}
            onDelete={() => onDelete(b.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
