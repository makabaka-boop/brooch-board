import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pencil, Plus, Trash2, UserPlus, X } from "lucide-react";
import { useBoardStore } from "@/store/useBoardStore";
import { initials } from "@/lib/tone";

export function GroupManager() {
  const open = useBoardStore((s) => s.groupManagerOpen);
  const close = useBoardStore((s) => s.closeGroupManager);
  const groups = useBoardStore((s) => s.groups);
  const members = useBoardStore((s) => s.members);
  const broochs = useBoardStore((s) => s.broochs);
  const addGroup = useBoardStore((s) => s.addGroup);
  const renameGroup = useBoardStore((s) => s.renameGroup);
  const removeGroup = useBoardStore((s) => s.removeGroup);
  const addMember = useBoardStore((s) => s.addMember);
  const renameMember = useBoardStore((s) => s.renameMember);
  const removeMember = useBoardStore((s) => s.removeMember);

  const [newGroup, setNewGroup] = useState("");

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            key="ov"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-ink-950/70 backdrop-blur-sm z-40"
            onClick={close}
          />
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 pointer-events-none"
          >
            <div className="bg-ink-900 border border-cream-100/12 rounded-sm w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col pointer-events-auto shadow-paper">
              <header className="px-6 py-5 flex items-start justify-between border-b border-cream-100/8">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.32em] text-cream-300/55">
                    Atelier · Members
                  </p>
                  <h3 className="font-display text-2xl mt-1 text-cream-50">
                    小组与组员
                  </h3>
                </div>
                <button
                  onClick={close}
                  aria-label="关闭"
                  className="w-9 h-9 flex items-center justify-center text-cream-300/65 hover:text-cream-50 hover:bg-white/5 rounded-sm"
                >
                  <X className="w-4 h-4" />
                </button>
              </header>

              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                <div className="flex items-center gap-2">
                  <input
                    value={newGroup}
                    onChange={(e) => setNewGroup(e.target.value)}
                    placeholder="新增小组名（如：藤蔓组）"
                    className="input-field flex-1"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        addGroup(newGroup);
                        setNewGroup("");
                      }
                    }}
                  />
                  <button
                    className="btn-primary"
                    onClick={() => {
                      addGroup(newGroup);
                      setNewGroup("");
                    }}
                  >
                    <Plus className="w-4 h-4" /> 新建小组
                  </button>
                </div>

                {groups.length === 0 ? (
                  <p className="text-sm text-cream-300/60">尚未创建小组。</p>
                ) : null}

                {groups.map((g) => {
                  const groupMembers = members.filter((m) => m.groupId === g.id);
                  const broochCount = broochs.filter(
                    (b) => b.groupId === g.id,
                  ).length;
                  return (
                    <GroupBlock
                      key={g.id}
                      groupId={g.id}
                      name={g.name}
                      color={g.color}
                      memberCount={groupMembers.length}
                      broochCount={broochCount}
                      members={groupMembers}
                      onRenameGroup={(v) => renameGroup(g.id, v)}
                      onDeleteGroup={() => {
                        if (
                          confirm(
                            `删除「${g.name}」会解除该组所有款式与组员的关联，确定继续？`,
                          )
                        ) {
                          removeGroup(g.id);
                        }
                      }}
                      onAddMember={(v) => addMember(g.id, v)}
                      onRenameMember={renameMember}
                      onRemoveMember={removeMember}
                    />
                  );
                })}
              </div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

interface GroupBlockProps {
  groupId: string;
  name: string;
  color: string;
  memberCount: number;
  broochCount: number;
  members: { id: string; name: string }[];
  onRenameGroup: (v: string) => void;
  onDeleteGroup: () => void;
  onAddMember: (v: string) => void;
  onRenameMember: (id: string, v: string) => void;
  onRemoveMember: (id: string) => void;
}

function GroupBlock({
  name,
  color,
  memberCount,
  broochCount,
  members,
  onRenameGroup,
  onDeleteGroup,
  onAddMember,
  onRenameMember,
  onRemoveMember,
}: GroupBlockProps) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(name);
  const [newMember, setNewMember] = useState("");

  return (
    <div className="border border-cream-100/10 rounded-sm overflow-hidden">
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ background: color + "18" }}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span
            className="w-2.5 h-7 rounded-sm"
            style={{ backgroundColor: color }}
          />
          {editingName ? (
            <input
              value={draftName}
              autoFocus
              onChange={(e) => setDraftName(e.target.value)}
              onBlur={() => {
                onRenameGroup(draftName);
                setEditingName(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  onRenameGroup(draftName);
                  setEditingName(false);
                }
              }}
              className="input-field max-w-[220px]"
            />
          ) : (
            <h4 className="font-display text-lg text-cream-50">{name}</h4>
          )}
          <span className="text-[11px] text-cream-300/65">
            {memberCount} 人 · {broochCount} 款
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setEditingName((v) => !v)}
            className="w-7 h-7 rounded-sm flex items-center justify-center text-cream-300/65 hover:text-cream-50 hover:bg-white/5"
            aria-label="重命名小组"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onDeleteGroup}
            className="w-7 h-7 rounded-sm flex items-center justify-center text-rose hover:bg-rose/15"
            aria-label="删除小组"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="px-4 py-3 space-y-2 bg-ink-950/40">
        {members.length === 0 ? (
          <p className="text-[12px] text-cream-300/45">尚无组员</p>
        ) : (
          members.map((m) => (
            <MemberRow
              key={m.id}
              name={m.name}
              onRename={(v) => onRenameMember(m.id, v)}
              onRemove={() => {
                if (confirm(`移除组员「${m.name}」？`)) onRemoveMember(m.id);
              }}
            />
          ))
        )}
        <div className="flex items-center gap-2 pt-1">
          <input
            value={newMember}
            onChange={(e) => setNewMember(e.target.value)}
            placeholder="添加组员姓名"
            className="input-field flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                onAddMember(newMember);
                setNewMember("");
              }
            }}
          />
          <button
            className="btn-outline text-xs"
            onClick={() => {
              onAddMember(newMember);
              setNewMember("");
            }}
          >
            <UserPlus className="w-3.5 h-3.5" /> 加入
          </button>
        </div>
      </div>
    </div>
  );
}

function MemberRow({
  name,
  onRename,
  onRemove,
}: {
  name: string;
  onRename: (v: string) => void;
  onRemove: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  return (
    <div className="flex items-center gap-3 group">
      <span className="w-7 h-7 rounded-full bg-clay/20 text-clay-light text-[10px] font-mono flex items-center justify-center">
        {initials(name)}
      </span>
      {editing ? (
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => {
            onRename(draft);
            setEditing(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              onRename(draft);
              setEditing(false);
            }
          }}
          className="input-field max-w-[220px]"
        />
      ) : (
        <span className="text-sm text-cream-50 flex-1">{name}</span>
      )}
      <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => setEditing((v) => !v)}
          className="w-7 h-7 rounded-sm flex items-center justify-center text-cream-300/65 hover:text-cream-50 hover:bg-white/5"
          aria-label="重命名组员"
        >
          <Pencil className="w-3 h-3" />
        </button>
        <button
          onClick={onRemove}
          className="w-7 h-7 rounded-sm flex items-center justify-center text-rose hover:bg-rose/15"
          aria-label="移除组员"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
