import { useState, useEffect, useMemo, useCallback } from 'react';
import type { BroochStyle, Group, FilterState, ValidationWarning, Difficulty, Status, Step } from './types';
import { STATUSES, DIFFICULTIES } from './types';
import { loadData, saveData } from './storage';
import { uid, runValidationChecks, exportToCSV, downloadCSV } from './utils';

const emptyForm = (): Omit<BroochStyle, 'id' | 'createdAt'> => ({
  name: '',
  fabricType: '',
  stitchRequirement: '',
  accessoryCount: 1,
  difficulty: '简单',
  estimatedDuration: '',
  demoNotes: '',
  alternativeMethods: '',
  steps: [],
  status: '待准备',
  groupId: null,
  assignee: '',
});

export default function App() {
  const [styles, setStyles] = useState<BroochStyle[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [filters, setFilters] = useState<FilterState>({
    fabricType: '', difficulty: '', status: '', groupId: '', assignee: '',
  });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkAssignee, setBulkAssignee] = useState('');
  const [showBulk, setShowBulk] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupCount, setNewGroupCount] = useState(4);
  const [showGroupForm, setShowGroupForm] = useState(false);

  useEffect(() => {
    loadData().then((d) => {
      const migrated = d.styles.map((s) => ({
        ...s,
        steps: Array.isArray((s as BroochStyle).steps) ? (s as BroochStyle).steps : [],
      }));
      setStyles(migrated);
      setGroups(d.groups);
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) saveData({ styles, groups });
  }, [styles, groups, loaded]);

  const warnings: ValidationWarning[] = useMemo(
    () => runValidationChecks(styles, groups),
    [styles, groups]
  );

  const warningMap = useMemo(() => {
    const m = new Map<string, ValidationWarning[]>();
    for (const w of warnings) {
      if (!m.has(w.styleId)) m.set(w.styleId, []);
      m.get(w.styleId)!.push(w);
    }
    return m;
  }, [warnings]);

  const fabricOptions = useMemo(
    () => Array.from(new Set(styles.map((s) => s.fabricType).filter(Boolean))),
    [styles]
  );
  const assigneeOptions = useMemo(
    () => Array.from(new Set(styles.map((s) => s.assignee).filter(Boolean))),
    [styles]
  );

  const filteredStyles = useMemo(() => {
    return styles.filter((s) => {
      if (filters.fabricType && s.fabricType !== filters.fabricType) return false;
      if (filters.difficulty && s.difficulty !== filters.difficulty) return false;
      if (filters.status && s.status !== filters.status) return false;
      if (filters.groupId && s.groupId !== filters.groupId) return false;
      if (filters.assignee && s.assignee !== filters.assignee) return false;
      return true;
    });
  }, [styles, filters]);

  const groupMap = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);

  const resetForm = useCallback(() => {
    setForm(emptyForm());
    setEditingId(null);
    setShowForm(false);
  }, []);

  const openAdd = () => {
    setForm(emptyForm());
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (s: BroochStyle) => {
    const { id: _id, createdAt: _c, ...rest } = s;
    setForm({ ...rest, steps: [...rest.steps] });
    setEditingId(s.id);
    setShowForm(true);
  };

  const submitForm = () => {
    if (!form.name.trim()) return;
    if (editingId) {
      setStyles((prev) => prev.map((s) => (s.id === editingId ? { ...s, ...form } : s)));
    } else {
      const newStyle: BroochStyle = { ...form, id: uid(), createdAt: Date.now() };
      setStyles((prev) => [newStyle, ...prev]);
    }
    resetForm();
  };

  const deleteStyle = (id: string) => {
    if (!confirm('确定删除该款式？')) return;
    setStyles((prev) => prev.filter((s) => s.id !== id));
    setSelectedIds((prev) => {
      const n = new Set(prev);
      n.delete(id);
      return n;
    });
  };

  const duplicateStyle = (s: BroochStyle) => {
    const copy: BroochStyle = {
      ...s,
      id: uid(),
      name: s.name + ' (副本)',
      steps: s.steps.map((st) => ({ ...st, id: uid() })),
      createdAt: Date.now(),
    };
    setStyles((prev) => [copy, ...prev]);
  };

  const assignGroup = (styleId: string, groupId: string | null) => {
    setStyles((prev) => prev.map((s) => (s.id === styleId ? { ...s, groupId } : s)));
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const selectAllVisible = () => {
    setSelectedIds(new Set(filteredStyles.map((s) => s.id)));
  };

  const clearSelection = () => setSelectedIds(new Set());

  const applyBulkAssignee = () => {
    if (!bulkAssignee.trim()) return;
    setStyles((prev) =>
      prev.map((s) => (selectedIds.has(s.id) ? { ...s, assignee: bulkAssignee } : s))
    );
    setBulkAssignee('');
    setShowBulk(false);
    clearSelection();
  };

  const addGroup = () => {
    if (!newGroupName.trim()) return;
    const count = Math.max(1, Math.floor(newGroupCount));
    const g: Group = { id: uid(), name: newGroupName.trim(), memberCount: count };
    setGroups((prev) => [...prev, g]);
    setNewGroupName('');
    setNewGroupCount(4);
    setShowGroupForm(false);
  };

  const updateGroupCount = (id: string, memberCount: number) => {
    const safe = Math.max(1, Math.floor(memberCount || 1));
    setGroups((prev) => prev.map((g) => (g.id === id ? { ...g, memberCount: safe } : g)));
  };

  const deleteGroup = (id: string) => {
    if (!confirm('删除该小组？该组款式将变为未分配。')) return;
    setGroups((prev) => prev.filter((g) => g.id !== id));
    setStyles((prev) => prev.map((s) => (s.groupId === id ? { ...s, groupId: null } : s)));
  };

  const doExport = () => {
    const csv = exportToCSV(filteredStyles, groups);
    downloadCSV(`胸针款式清单_${new Date().toISOString().slice(0, 10)}.csv`, csv);
  };

  const addStep = () => {
    setForm((f) => ({
      ...f,
      steps: [...f.steps, { id: uid(), title: '', detail: '' }],
    }));
  };
  const updateStep = (stepId: string, patch: Partial<Step>) => {
    setForm((f) => ({
      ...f,
      steps: f.steps.map((st) => (st.id === stepId ? { ...st, ...patch } : st)),
    }));
  };
  const removeStep = (stepId: string) => {
    setForm((f) => ({ ...f, steps: f.steps.filter((st) => st.id !== stepId) }));
  };
  const moveStep = (stepId: string, dir: -1 | 1) => {
    setForm((f) => {
      const idx = f.steps.findIndex((s) => s.id === stepId);
      if (idx < 0) return f;
      const newIdx = idx + dir;
      if (newIdx < 0 || newIdx >= f.steps.length) return f;
      const next = [...f.steps];
      [next[idx], next[newIdx]] = [next[newIdx], next[idx]];
      return { ...f, steps: next };
    });
  };

  const statusColor = (st: Status) => {
    switch (st) {
      case '待准备': return '#8b7355';
      case '待示范': return '#c87a4d';
      case '制作中': return '#4d8cc8';
      case '需协助': return '#c84d4d';
      case '完成展示': return '#4dc87a';
    }
  };

  const diffColor = (d: Difficulty) => {
    switch (d) {
      case '简单': return '#e8f5e9';
      case '中等': return '#fff3e0';
      case '困难': return '#ffebee';
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🧵 布艺胸针协作管理板</h1>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={openAdd}>+ 新增款式</button>
          <button className="btn" onClick={doExport}>📥 导出清单</button>
        </div>
      </header>

      {warnings.length > 0 && (
        <div className="warning-bar">
          <strong>⚠️ 系统检查发现 {warnings.length} 条提示：</strong>
          <span className="warning-tags">
            {Array.from(new Set(warnings.map((w) => w.message))).slice(0, 6).map((msg, i) => (
              <span key={i} className="warn-tag">{msg}</span>
            ))}
          </span>
        </div>
      )}

      <section className="groups-section">
        <h3>小组管理</h3>
        <div className="groups-list">
          {groups.map((g) => {
            const count = styles.filter((s) => s.groupId === g.id).length;
            return (
              <div key={g.id} className="group-chip">
                <span>{g.name} · {count}款</span>
                <input
                  type="number"
                  min={1}
                  value={g.memberCount}
                  onChange={(e) => updateGroupCount(g.id, Number(e.target.value))}
                  className="group-count-input"
                  title="小组人数"
                />
                <span>人</span>
                <button className="x-btn" onClick={() => deleteGroup(g.id)}>×</button>
              </div>
            );
          })}
          {showGroupForm ? (
            <div className="group-form">
              <input
                placeholder="小组名"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
              />
              <input
                type="number" min={1} value={newGroupCount}
                onChange={(e) => setNewGroupCount(Math.max(1, Number(e.target.value) || 1))}
                style={{ width: 60 }}
              />
              <button className="btn btn-sm" onClick={addGroup}>添加</button>
              <button className="btn btn-sm" onClick={() => setShowGroupForm(false)}>取消</button>
            </div>
          ) : (
            <button className="btn btn-dashed" onClick={() => setShowGroupForm(true)}>+ 新建小组</button>
          )}
        </div>
      </section>

      <section className="filters-section">
        <div className="filter-row">
          <label>布料：
            <select value={filters.fabricType} onChange={(e) => setFilters({ ...filters, fabricType: e.target.value })}>
              <option value="">全部</option>
              {fabricOptions.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </label>
          <label>难度：
            <select value={filters.difficulty} onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}>
              <option value="">全部</option>
              {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
          <label>状态：
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">全部</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label>小组：
            <select value={filters.groupId} onChange={(e) => setFilters({ ...filters, groupId: e.target.value })}>
              <option value="">全部</option>
              {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </label>
          <label>负责人：
            <select value={filters.assignee} onChange={(e) => setFilters({ ...filters, assignee: e.target.value })}>
              <option value="">全部</option>
              {assigneeOptions.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>
          <button className="btn btn-sm" onClick={() => setFilters({ fabricType: '', difficulty: '', status: '', groupId: '', assignee: '' })}>清除筛选</button>
        </div>
        <div className="bulk-row">
          <button className="btn btn-sm" onClick={selectAllVisible}>全选当前视图</button>
          <button className="btn btn-sm" onClick={clearSelection}>取消选择</button>
          <span className="selected-count">已选 {selectedIds.size} 项</span>
          {selectedIds.size > 0 && (
            <>
              {showBulk ? (
                <>
                  <input
                    placeholder="负责人姓名"
                    value={bulkAssignee}
                    onChange={(e) => setBulkAssignee(e.target.value)}
                  />
                  <button className="btn btn-sm btn-primary" onClick={applyBulkAssignee}>应用</button>
                  <button className="btn btn-sm" onClick={() => setShowBulk(false)}>取消</button>
                </>
              ) : (
                <button className="btn btn-sm" onClick={() => setShowBulk(true)}>批量设置负责人</button>
              )}
            </>
          )}
        </div>
      </section>

      <main className="card-grid">
        {filteredStyles.length === 0 && (
          <div className="empty-state">
            {styles.length === 0 ? '还没有款式，点击"新增款式"开始管理。' : '当前筛选条件下无款式。'}
          </div>
        )}
        {filteredStyles.map((s) => {
          const sw = warningMap.get(s.id) ?? [];
          const grp = s.groupId ? groupMap.get(s.groupId) : null;
          return (
            <div key={s.id} className={`card ${sw.length ? 'has-warn' : ''}`}>
              <div className="card-head">
                <label className="check-wrap">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(s.id)}
                    onChange={() => toggleSelect(s.id)}
                  />
                </label>
                <h3 className="card-title">{s.name}</h3>
                <span className="status-badge" style={{ background: statusColor(s.status) }}>{s.status}</span>
              </div>

              <div className="card-meta">
                <span className="diff-tag" style={{ background: diffColor(s.difficulty) }}>{s.difficulty}</span>
                {s.fabricType && <span className="meta-tag">🧵 {s.fabricType}</span>}
                {s.estimatedDuration && <span className="meta-tag">⏱ {s.estimatedDuration}</span>}
                <span className="meta-tag">📦 {s.accessoryCount}</span>
                {s.steps.length > 0 && <span className="meta-tag">📋 {s.steps.length}步</span>}
              </div>

              <div className="card-body">
                {s.steps.length > 0 && (
                  <div className="field">
                    <label>制作步骤</label>
                    <ol className="step-list">
                      {s.steps.map((st, i) => (
                        <li key={st.id}>
                          <strong>{i + 1}. {st.title || '(未命名)'}</strong>
                          {st.detail && <p>{st.detail}</p>}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                {s.steps.length === 0 && (
                  <div className="field missing"><label>制作步骤</label><p>未添加</p></div>
                )}
                {s.stitchRequirement && <div className="field"><label>针脚要求</label><p>{s.stitchRequirement}</p></div>}
                {s.demoNotes && <div className="field"><label>示范备注</label><p>{s.demoNotes}</p></div>}
                {s.alternativeMethods
                  ? <div className="field"><label>替代做法</label><p>{s.alternativeMethods}</p></div>
                  : <div className="field missing"><label>替代做法</label><p>未填写</p></div>}
              </div>

              <div className="card-assign">
                <label>小组：
                  <select value={s.groupId ?? ''} onChange={(e) => assignGroup(s.id, e.target.value || null)}>
                    <option value="">未分配</option>
                    {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                  </select>
                </label>
                <input
                  className="assignee-input"
                  placeholder="负责人"
                  value={s.assignee}
                  onChange={(e) => setStyles((prev) => prev.map((x) => x.id === s.id ? { ...x, assignee: e.target.value } : x))}
                />
                {grp && <span className="grp-info">{grp.name} · {grp.memberCount}人</span>}
              </div>

              {sw.length > 0 && (
                <div className="card-warnings">
                  {sw.map((w, i) => (
                    <span key={i} className={`warn-dot w-${w.type}`} title={w.message}>!</span>
                  ))}
                  <span className="warn-text">{sw.map((w) => w.message).filter((v, i, a) => a.indexOf(v) === i).join('；')}</span>
                </div>
              )}

              <div className="card-actions">
                <button className="btn-link" onClick={() => openEdit(s)}>编辑</button>
                <button className="btn-link" onClick={() => duplicateStyle(s)}>复制</button>
                <button className="btn-link danger" onClick={() => deleteStyle(s.id)}>删除</button>
              </div>
            </div>
          );
        })}
      </main>

      {showForm && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingId ? '编辑款式' : '新增款式'}</h2>
            <div className="form-grid">
              <label>款式名 *
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="如：玫瑰布艺胸针" />
              </label>
              <label>布料类型
                <input value={form.fabricType} onChange={(e) => setForm({ ...form, fabricType: e.target.value })} placeholder="如：棉布/丝绸/毛毡" />
              </label>
              <label>针脚要求
                <input value={form.stitchRequirement} onChange={(e) => setForm({ ...form, stitchRequirement: e.target.value })} placeholder="如：藏针缝/卷针缝" />
              </label>
              <label>配件数量
                <input type="number" min={0} value={form.accessoryCount} onChange={(e) => setForm({ ...form, accessoryCount: Number(e.target.value) })} />
              </label>
              <label>难度
                <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })}>
                  {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </label>
              <label>预计时长
                <input value={form.estimatedDuration} onChange={(e) => setForm({ ...form, estimatedDuration: e.target.value })} placeholder="如：30分钟" />
              </label>
              <label>状态
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label>小组
                <select value={form.groupId ?? ''} onChange={(e) => setForm({ ...form, groupId: e.target.value || null })}>
                  <option value="">未分配</option>
                  {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </label>
              <label>负责人
                <input value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })} placeholder="姓名" />
              </label>
              <label className="full">示范备注
                <textarea rows={2} value={form.demoNotes} onChange={(e) => setForm({ ...form, demoNotes: e.target.value })} placeholder="示范时需特别说明的要点" />
              </label>
              <label className="full">替代做法
                <textarea rows={2} value={form.alternativeMethods} onChange={(e) => setForm({ ...form, alternativeMethods: e.target.value })} placeholder="供参考的替代制作方案" />
              </label>

              <div className="full steps-section">
                <div className="steps-header">
                  <label className="steps-label">制作步骤</label>
                  <button type="button" className="btn btn-sm" onClick={addStep}>+ 添加步骤</button>
                </div>
                {form.steps.length === 0 && (
                  <p className="steps-empty">尚未添加步骤，点击上方按钮添加制作流程</p>
                )}
                {form.steps.map((st, i) => (
                  <div key={st.id} className="step-row">
                    <span className="step-idx">{i + 1}</span>
                    <div className="step-inputs">
                      <input
                        className="step-title"
                        placeholder="步骤名称（如：裁剪布料）"
                        value={st.title}
                        onChange={(e) => updateStep(st.id, { title: e.target.value })}
                      />
                      <textarea
                        rows={2}
                        placeholder="步骤详细说明（可选）"
                        value={st.detail}
                        onChange={(e) => updateStep(st.id, { detail: e.target.value })}
                      />
                    </div>
                    <div className="step-btns">
                      <button type="button" className="mini-btn" onClick={() => moveStep(st.id, -1)} disabled={i === 0}>↑</button>
                      <button type="button" className="mini-btn" onClick={() => moveStep(st.id, 1)} disabled={i === form.steps.length - 1}>↓</button>
                      <button type="button" className="mini-btn danger" onClick={() => removeStep(st.id)}>×</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn" onClick={resetForm}>取消</button>
              <button className="btn btn-primary" onClick={submitForm}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
