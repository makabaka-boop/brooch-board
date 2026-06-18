import { create } from "zustand";
import { nanoid } from "nanoid";
import type {
  BoardState,
  Brooch,
  BroochStatus,
  Difficulty,
  FilterState,
  Group,
  Member,
} from "@/types";
import { saveState, clearState } from "./persist";
import { createSeed } from "@/lib/seed";

const STATE_VERSION = 1;

const emptyFilter: FilterState = {
  search: "",
  fabrics: [],
  difficulties: [],
  statuses: [],
  groupIds: [],
  memberIds: [],
};

const groupColorPalette = [
  "#D97757",
  "#7FB7A3",
  "#E4B363",
  "#C8617A",
  "#6F8AB7",
  "#A48CC8",
];

interface BoardStore {
  hydrated: boolean;
  broochs: Brooch[];
  groups: Group[];
  members: Member[];
  filter: FilterState;
  selection: string[];
  drawer: { open: boolean; editingId: string | null };
  groupManagerOpen: boolean;

  hydrate: (s: BoardState | null) => void;
  setFilter: (patch: Partial<FilterState>) => void;
  toggleFilterValue: <K extends keyof FilterState>(
    key: K,
    value: FilterState[K] extends Array<infer U> ? U : never,
  ) => void;
  clearFilter: () => void;

  upsertBrooch: (
    data: Omit<Brooch, "id" | "createdAt" | "updatedAt"> & { id?: string },
  ) => void;
  removeBrooch: (id: string) => void;
  duplicateBrooch: (id: string) => void;
  updateBroochField: <K extends keyof Brooch>(
    id: string,
    key: K,
    value: Brooch[K],
  ) => void;

  openDrawer: (id: string | null) => void;
  closeDrawer: () => void;
  openGroupManager: () => void;
  closeGroupManager: () => void;

  toggleSelection: (id: string) => void;
  clearSelection: () => void;
  selectAll: (ids: string[]) => void;
  bulkAssignGroup: (groupId: string | null) => void;
  bulkAssignMember: (memberId: string | null) => void;
  bulkSetStatus: (status: BroochStatus) => void;
  bulkDuplicate: () => void;

  addGroup: (name: string) => void;
  renameGroup: (id: string, name: string) => void;
  removeGroup: (id: string) => void;
  addMember: (groupId: string, name: string) => void;
  renameMember: (id: string, name: string) => void;
  moveMember: (id: string, groupId: string) => void;
  removeMember: (id: string) => void;

  resetData: () => void;
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleSave(get: () => BoardStore) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const s = get();
    saveState({
      version: STATE_VERSION,
      broochs: s.broochs,
      groups: s.groups,
      members: s.members,
      filter: s.filter,
    });
  }, 280);
}

export const useBoardStore = create<BoardStore>((set, get) => ({
  hydrated: false,
  broochs: [],
  groups: [],
  members: [],
  filter: { ...emptyFilter },
  selection: [],
  drawer: { open: false, editingId: null },
  groupManagerOpen: false,

  hydrate: (s) => {
    if (s && s.version === STATE_VERSION) {
      set({
        hydrated: true,
        broochs: s.broochs,
        groups: s.groups,
        members: s.members,
        filter: { ...emptyFilter, ...s.filter },
      });
    } else {
      const seed = createSeed();
      set({
        hydrated: true,
        broochs: seed.broochs,
        groups: seed.groups,
        members: seed.members,
        filter: { ...emptyFilter },
      });
      scheduleSave(get);
    }
  },

  setFilter: (patch) => {
    set((st) => ({ filter: { ...st.filter, ...patch } }));
    scheduleSave(get);
  },

  toggleFilterValue: (key, value) => {
    set((st) => {
      const list = st.filter[key] as unknown as string[];
      const exists = list.includes(value as unknown as string);
      const next = exists
        ? list.filter((x) => x !== (value as unknown as string))
        : [...list, value as unknown as string];
      return { filter: { ...st.filter, [key]: next } } as Partial<BoardStore>;
    });
    scheduleSave(get);
  },

  clearFilter: () => {
    set({ filter: { ...emptyFilter } });
    scheduleSave(get);
  },

  upsertBrooch: (data) => {
    const now = Date.now();
    if (data.id) {
      set((st) => ({
        broochs: st.broochs.map((b) =>
          b.id === data.id ? { ...b, ...data, updatedAt: now } : b,
        ),
      }));
    } else {
      const created: Brooch = {
        ...data,
        id: nanoid(10),
        createdAt: now,
        updatedAt: now,
      };
      set((st) => ({ broochs: [created, ...st.broochs] }));
    }
    scheduleSave(get);
  },

  removeBrooch: (id) => {
    set((st) => ({
      broochs: st.broochs.filter((b) => b.id !== id),
      selection: st.selection.filter((x) => x !== id),
    }));
    scheduleSave(get);
  },

  duplicateBrooch: (id) => {
    const target = get().broochs.find((b) => b.id === id);
    if (!target) return;
    const now = Date.now();
    const clone: Brooch = {
      ...target,
      id: nanoid(10),
      name: `${target.name} · 副本`,
      status: "待准备",
      createdAt: now,
      updatedAt: now,
    };
    set((st) => ({ broochs: [clone, ...st.broochs] }));
    scheduleSave(get);
  },

  updateBroochField: (id, key, value) => {
    set((st) => ({
      broochs: st.broochs.map((b) =>
        b.id === id ? { ...b, [key]: value, updatedAt: Date.now() } : b,
      ),
    }));
    scheduleSave(get);
  },

  openDrawer: (id) => set({ drawer: { open: true, editingId: id } }),
  closeDrawer: () => set({ drawer: { open: false, editingId: null } }),
  openGroupManager: () => set({ groupManagerOpen: true }),
  closeGroupManager: () => set({ groupManagerOpen: false }),

  toggleSelection: (id) =>
    set((st) => ({
      selection: st.selection.includes(id)
        ? st.selection.filter((x) => x !== id)
        : [...st.selection, id],
    })),
  clearSelection: () => set({ selection: [] }),
  selectAll: (ids) => set({ selection: ids }),

  bulkAssignGroup: (groupId) => {
    const ids = new Set(get().selection);
    set((st) => ({
      broochs: st.broochs.map((b) =>
        ids.has(b.id)
          ? { ...b, groupId, memberId: null, updatedAt: Date.now() }
          : b,
      ),
    }));
    scheduleSave(get);
  },

  bulkAssignMember: (memberId) => {
    const member = get().members.find((m) => m.id === memberId) ?? null;
    const ids = new Set(get().selection);
    set((st) => ({
      broochs: st.broochs.map((b) =>
        ids.has(b.id)
          ? {
              ...b,
              memberId,
              groupId: member ? member.groupId : b.groupId,
              updatedAt: Date.now(),
            }
          : b,
      ),
    }));
    scheduleSave(get);
  },

  bulkSetStatus: (status) => {
    const ids = new Set(get().selection);
    set((st) => ({
      broochs: st.broochs.map((b) =>
        ids.has(b.id) ? { ...b, status, updatedAt: Date.now() } : b,
      ),
    }));
    scheduleSave(get);
  },

  bulkDuplicate: () => {
    const ids = get().selection;
    const map = new Map(get().broochs.map((b) => [b.id, b]));
    const now = Date.now();
    const clones: Brooch[] = [];
    for (const id of ids) {
      const target = map.get(id);
      if (!target) continue;
      clones.push({
        ...target,
        id: nanoid(10),
        name: `${target.name} · 副本`,
        status: "待准备",
        createdAt: now,
        updatedAt: now,
      });
    }
    if (clones.length === 0) return;
    set((st) => ({ broochs: [...clones, ...st.broochs], selection: [] }));
    scheduleSave(get);
  },

  addGroup: (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const palette = groupColorPalette;
    const used = get().groups.length;
    const group: Group = {
      id: nanoid(8),
      name: trimmed,
      color: palette[used % palette.length],
    };
    set((st) => ({ groups: [...st.groups, group] }));
    scheduleSave(get);
  },

  renameGroup: (id, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    set((st) => ({
      groups: st.groups.map((g) => (g.id === id ? { ...g, name: trimmed } : g)),
    }));
    scheduleSave(get);
  },

  removeGroup: (id) => {
    set((st) => ({
      groups: st.groups.filter((g) => g.id !== id),
      members: st.members.filter((m) => m.groupId !== id),
      broochs: st.broochs.map((b) =>
        b.groupId === id ? { ...b, groupId: null, memberId: null } : b,
      ),
    }));
    scheduleSave(get);
  },

  addMember: (groupId, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    set((st) => ({
      members: [...st.members, { id: nanoid(8), name: trimmed, groupId }],
    }));
    scheduleSave(get);
  },

  renameMember: (id, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    set((st) => ({
      members: st.members.map((m) =>
        m.id === id ? { ...m, name: trimmed } : m,
      ),
    }));
    scheduleSave(get);
  },

  moveMember: (id, groupId) => {
    set((st) => ({
      members: st.members.map((m) => (m.id === id ? { ...m, groupId } : m)),
      broochs: st.broochs.map((b) =>
        b.memberId === id ? { ...b, groupId } : b,
      ),
    }));
    scheduleSave(get);
  },

  removeMember: (id) => {
    set((st) => ({
      members: st.members.filter((m) => m.id !== id),
      broochs: st.broochs.map((b) =>
        b.memberId === id ? { ...b, memberId: null } : b,
      ),
    }));
    scheduleSave(get);
  },

  resetData: () => {
    clearState();
    const seed = createSeed();
    set({
      broochs: seed.broochs,
      groups: seed.groups,
      members: seed.members,
      filter: { ...emptyFilter },
      selection: [],
    });
    scheduleSave(get);
  },
}));

export const filterBroochs = (
  broochs: Brooch[],
  filter: FilterState,
): Brooch[] => {
  const term = filter.search.trim().toLowerCase();
  return broochs.filter((b) => {
    if (term) {
      const haystack = [
        b.name,
        b.fabric,
        b.stitch,
        b.demoNote,
        b.alternative,
      ]
        .join("\u0000")
        .toLowerCase();
      if (!haystack.includes(term)) return false;
    }
    if (filter.fabrics.length && !filter.fabrics.includes(b.fabric))
      return false;
    if (
      filter.difficulties.length &&
      !filter.difficulties.includes(b.difficulty as Difficulty)
    )
      return false;
    if (filter.statuses.length && !filter.statuses.includes(b.status))
      return false;
    if (filter.groupIds.length && !filter.groupIds.includes(b.groupId ?? "_"))
      return false;
    if (
      filter.memberIds.length &&
      !filter.memberIds.includes(b.memberId ?? "_")
    )
      return false;
    return true;
  });
};
