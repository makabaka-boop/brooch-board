import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Save, X } from "lucide-react";
import type {
  Brooch,
  BroochStatus,
  Difficulty,
  Group,
  Member,
} from "@/types";
import { DIFFICULTIES, STATUSES } from "@/types";
import { difficultyTone, statusTone } from "@/lib/tone";
import { cn } from "@/lib/utils";

const fabricSuggestions = [
  "羊毛毡",
  "棉麻",
  "亚麻",
  "丝绒",
  "雪纺",
  "棉布",
  "牛仔",
  "提花",
];

interface BroochDrawerProps {
  open: boolean;
  editing: Brooch | null;
  groups: Group[];
  members: Member[];
  onClose: () => void;
  onSave: (
    data: Omit<Brooch, "id" | "createdAt" | "updatedAt"> & { id?: string },
  ) => void;
}

const blankForm = {
  name: "",
  fabric: "羊毛毡",
  stitch: "",
  accessoryCount: 4,
  difficulty: "入门" as Difficulty,
  durationMinutes: 30,
  demoNote: "",
  alternative: "",
  status: "待准备" as BroochStatus,
  groupId: null as string | null,
  memberId: null as string | null,
};

type FormShape = typeof blankForm;

export function BroochDrawer({
  open,
  editing,
  groups,
  members,
  onClose,
  onSave,
}: BroochDrawerProps) {
  const [form, setForm] = useState<FormShape>(blankForm);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        name: editing.name,
        fabric: editing.fabric,
        stitch: editing.stitch,
        accessoryCount: editing.accessoryCount,
        difficulty: editing.difficulty,
        durationMinutes: editing.durationMinutes,
        demoNote: editing.demoNote,
        alternative: editing.alternative,
        status: editing.status,
        groupId: editing.groupId,
        memberId: editing.memberId,
      });
    } else {
      setForm(blankForm);
    }
    setError(null);
  }, [open, editing]);

  const availableMembers = members.filter(
    (m) => !form.groupId || m.groupId === form.groupId,
  );

  const submit = () => {
    if (!form.name.trim()) {
      setError("请填写款式名");
      return;
    }
    if (form.accessoryCount < 0 || Number.isNaN(form.accessoryCount)) {
      setError("配件数量需为非负整数");
      return;
    }
    if (form.durationMinutes < 0 || Number.isNaN(form.durationMinutes)) {
      setError("预计时长需为非负整数");
      return;
    }
    onSave({
      id: editing?.id,
      ...form,
      name: form.name.trim(),
      stitch: form.stitch.trim(),
      fabric: form.fabric.trim() || "未指定",
      demoNote: form.demoNote.trim(),
      alternative: form.alternative.trim(),
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-ink-950/70 backdrop-blur-sm z-40"
            onClick={onClose}
          />
          <motion.aside
            key="panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
            className="fixed right-0 top-0 bottom-0 w-full sm:w-[480px] bg-ink-900 border-l border-cream-100/10 z-50 flex flex-col"
          >
            <header className="px-6 py-5 flex items-start justify-between border-b border-cream-100/8">
              <div>
                <p className="text-[10px] uppercase tracking-[0.32em] text-cream-300/55">
                  {editing ? "编辑款式" : "新增款式"}
                </p>
                <h3 className="font-display text-2xl mt-1 text-cream-50">
                  {editing ? editing.name || "未命名款式" : "新建一枚胸针"}
                </h3>
              </div>
              <button
                aria-label="关闭"
                onClick={onClose}
                className="w-9 h-9 flex items-center justify-center text-cream-300/65 hover:text-cream-50 hover:bg-white/5 rounded-sm"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <Field label="款式名" required>
                <input
                  className="input-field"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  placeholder="例如：雾雪山茶"
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="布料类型">
                  <input
                    list="fabric-list"
                    className="input-field"
                    value={form.fabric}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, fabric: e.target.value }))
                    }
                  />
                  <datalist id="fabric-list">
                    {fabricSuggestions.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                </Field>
                <Field label="针脚要求">
                  <input
                    className="input-field"
                    value={form.stitch}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, stitch: e.target.value }))
                    }
                    placeholder="例如：锁边针 + 法式结"
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field label="配件数量">
                  <input
                    type="number"
                    min={0}
                    className="input-field"
                    value={form.accessoryCount}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        accessoryCount: Number(e.target.value),
                      }))
                    }
                  />
                </Field>
                <Field label="预计时长（分钟）">
                  <input
                    type="number"
                    min={0}
                    step={5}
                    className="input-field"
                    value={form.durationMinutes}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        durationMinutes: Number(e.target.value),
                      }))
                    }
                  />
                </Field>
              </div>

              <Field label="难度">
                <div className="grid grid-cols-3 gap-1.5">
                  {DIFFICULTIES.map((d) => {
                    const tone = difficultyTone[d];
                    const active = form.difficulty === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() =>
                          setForm((f) => ({ ...f, difficulty: d as Difficulty }))
                        }
                        className={cn(
                          "py-2 text-sm border rounded-sm transition-colors",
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
              </Field>

              <Field label="状态">
                <div className="grid grid-cols-5 gap-1.5">
                  {STATUSES.map((s) => {
                    const tone = statusTone[s];
                    const active = form.status === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() =>
                          setForm((f) => ({ ...f, status: s as BroochStatus }))
                        }
                        className={cn(
                          "py-2 text-[12px] border rounded-sm transition-colors",
                          active
                            ? `${tone.bg} ${tone.text} border-current/40`
                            : "border-cream-100/15 text-cream-300/65 hover:text-cream-100",
                        )}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </Field>

              <Field label="示范备注">
                <textarea
                  className="input-field min-h-[72px] font-body"
                  value={form.demoNote}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, demoNote: e.target.value }))
                  }
                  placeholder="示范要点、易错处、关键步骤……"
                />
              </Field>

              <Field label="替代做法">
                <textarea
                  className="input-field min-h-[60px] font-body"
                  value={form.alternative}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, alternative: e.target.value }))
                  }
                  placeholder="若材料/时间受限，可用怎样的替代做法？"
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="分配小组">
                  <select
                    className="input-field"
                    value={form.groupId ?? ""}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        groupId: e.target.value || null,
                        memberId: null,
                      }))
                    }
                  >
                    <option value="">未分配</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="负责人">
                  <select
                    className="input-field"
                    value={form.memberId ?? ""}
                    onChange={(e) => {
                      const nextId = e.target.value || null;
                      const nextMember = nextId
                        ? members.find((m) => m.id === nextId) ?? null
                        : null;
                      setForm((f) => ({
                        ...f,
                        memberId: nextId,
                        groupId: nextMember
                          ? nextMember.groupId
                          : f.groupId,
                      }));
                    }}
                  >
                    <option value="">未指定</option>
                    {availableMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              {error ? (
                <p className="text-sm text-rose">{error}</p>
              ) : null}
            </div>

            <footer className="px-6 py-4 border-t border-cream-100/8 flex items-center justify-end gap-2">
              <button onClick={onClose} className="btn-ghost">
                取消
              </button>
              <button onClick={submit} className="btn-primary">
                <Save className="w-4 h-4" />
                {editing ? "保存改动" : "建立款式"}
              </button>
            </footer>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="label-floating">
        {label}
        {required ? <span className="text-clay ml-1">*</span> : null}
      </span>
      {children}
    </label>
  );
}
