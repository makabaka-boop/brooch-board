import { useEffect, useMemo, useRef } from "react";
import { Loader2 } from "lucide-react";
import { Header } from "@/components/Header";
import { FilterSidebar } from "@/components/FilterSidebar";
import { BroochGrid } from "@/components/BroochGrid";
import { BroochDrawer } from "@/components/BroochDrawer";
import { BatchToolbar } from "@/components/BatchToolbar";
import { IssuePanel } from "@/components/IssuePanel";
import { GroupManager } from "@/components/GroupManager";
import { filterBroochs, useBoardStore } from "@/store/useBoardStore";
import { loadState } from "@/store/persist";
import { runChecks } from "@/lib/checks";
import { exportCsv } from "@/lib/export";

export default function Home() {
  const hydrated = useBoardStore((s) => s.hydrated);
  const hydrate = useBoardStore((s) => s.hydrate);
  const broochs = useBoardStore((s) => s.broochs);
  const groups = useBoardStore((s) => s.groups);
  const members = useBoardStore((s) => s.members);
  const filter = useBoardStore((s) => s.filter);
  const selection = useBoardStore((s) => s.selection);
  const drawer = useBoardStore((s) => s.drawer);

  const upsertBrooch = useBoardStore((s) => s.upsertBrooch);
  const removeBrooch = useBoardStore((s) => s.removeBrooch);
  const duplicateBrooch = useBoardStore((s) => s.duplicateBrooch);

  const openDrawer = useBoardStore((s) => s.openDrawer);
  const closeDrawer = useBoardStore((s) => s.closeDrawer);
  const openGroupManager = useBoardStore((s) => s.openGroupManager);

  const toggleSelection = useBoardStore((s) => s.toggleSelection);
  const clearSelection = useBoardStore((s) => s.clearSelection);
  const bulkAssignGroup = useBoardStore((s) => s.bulkAssignGroup);
  const bulkAssignMember = useBoardStore((s) => s.bulkAssignMember);
  const bulkSetStatus = useBoardStore((s) => s.bulkSetStatus);
  const bulkDuplicate = useBoardStore((s) => s.bulkDuplicate);

  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mounted = true;
    loadState().then((state) => {
      if (mounted) hydrate(state);
    });
    return () => {
      mounted = false;
    };
  }, [hydrate]);

  const filteredBroochs = useMemo(
    () => filterBroochs(broochs, filter),
    [broochs, filter],
  );

  const issues = useMemo(
    () => runChecks(broochs, groups, members),
    [broochs, groups, members],
  );

  const fabrics = useMemo(() => {
    const set = new Set<string>();
    broochs.forEach((b) => b.fabric && set.add(b.fabric));
    return Array.from(set).sort();
  }, [broochs]);

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const b of broochs) map[b.status] = (map[b.status] ?? 0) + 1;
    return map;
  }, [broochs]);

  const maxLoad = useMemo(() => {
    const active = new Set(["待示范", "制作中", "需协助"]);
    const map = new Map<string, number>();
    for (const b of broochs) {
      if (!b.memberId || !active.has(b.status)) continue;
      map.set(b.memberId, (map.get(b.memberId) ?? 0) + 1);
    }
    let max = 0;
    map.forEach((v) => {
      if (v > max) max = v;
    });
    return max;
  }, [broochs]);

  const editingBrooch =
    drawer.editingId !== null
      ? broochs.find((b) => b.id === drawer.editingId) ?? null
      : null;

  const exportSelected = () => {
    const ids = new Set(selection);
    const subset = broochs.filter((b) => ids.has(b.id));
    if (subset.length === 0) return;
    exportCsv(subset, groups, members);
  };

  const jumpToBrooch = (id: string) => {
    const root = gridRef.current;
    if (!root) return;
    const el = root.querySelector(
      `[data-brooch-id="${id}"]`,
    ) as HTMLElement | null;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-2", "ring-clay");
      setTimeout(() => el.classList.remove("ring-2", "ring-clay"), 1600);
    }
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-cream-300/70">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="font-mono text-sm tracking-wider">
            正在从 IndexedDB 取出工作台…
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      <Header
        totalCount={broochs.length}
        visibleCount={filteredBroochs.length}
        statusCounts={statusCounts}
        issues={issues}
        maxLoad={maxLoad}
        broochs={broochs}
        filteredBroochs={filteredBroochs}
        groups={groups}
        members={members}
        onCreate={() => openDrawer(null)}
        onOpenGroups={openGroupManager}
      />

      <div className="flex flex-col lg:flex-row">
        <FilterSidebar fabrics={fabrics} />

        <main className="flex-1 px-6 lg:px-10 py-8">
          <IssuePanel issues={issues} onJump={jumpToBrooch} />

          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl text-cream-50">
              款式工作台
              <span className="ml-3 font-mono text-sm text-cream-300/55">
                {filteredBroochs.length} / {broochs.length}
              </span>
            </h2>
            {selection.length > 0 ? (
              <button
                onClick={clearSelection}
                className="text-[12px] text-cream-300/65 hover:text-cream-50"
              >
                取消所有选择
              </button>
            ) : null}
          </div>

          <div ref={gridRef}>
            <BroochGrid
              broochs={filteredBroochs}
              groups={groups}
              members={members}
              selection={selection}
              issues={issues}
              onToggleSelect={toggleSelection}
              onEdit={openDrawer}
              onDuplicate={duplicateBrooch}
              onDelete={(id) => {
                const target = broochs.find((b) => b.id === id);
                if (!target) return;
                if (confirm(`删除「${target.name}」？`)) removeBrooch(id);
              }}
              onCreate={() => openDrawer(null)}
            />
          </div>
        </main>
      </div>

      <BatchToolbar
        selectionCount={selection.length}
        groups={groups}
        members={members}
        onClear={clearSelection}
        onAssignGroup={bulkAssignGroup}
        onAssignMember={bulkAssignMember}
        onSetStatus={bulkSetStatus}
        onDuplicate={bulkDuplicate}
        onExport={exportSelected}
      />

      <BroochDrawer
        open={drawer.open}
        editing={editingBrooch}
        groups={groups}
        members={members}
        onClose={closeDrawer}
        onSave={(data) => upsertBrooch(data)}
      />

      <GroupManager />
    </div>
  );
}
