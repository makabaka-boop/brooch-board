import { useState } from 'react'
import { STATUS_OPTIONS, DIFFICULTY_OPTIONS, FABRIC_OPTIONS } from '../storage'

export default function BroochForm({ initialData, groups, assignees, onSubmit, onClose }) {
  const [form, setForm] = useState({
    name: initialData?.name || '',
    fabricType: initialData?.fabricType || '',
    stitchRequirement: initialData?.stitchRequirement || '',
    accessoryCount: initialData?.accessoryCount || 0,
    difficulty: initialData?.difficulty || '简单',
    estimatedTime: initialData?.estimatedTime || 30,
    demoNotes: initialData?.demoNotes || '',
    alternativeMethod: initialData?.alternativeMethod || '',
    status: initialData?.status || '待准备',
    groupId: initialData?.groupId || '',
    assignee: initialData?.assignee || '',
  })

  function handleChange(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) {
      alert('请输入款式名称')
      return
    }
    onSubmit({
      ...form,
      accessoryCount: Number(form.accessoryCount) || 0,
      estimatedTime: Number(form.estimatedTime) || 0,
    })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{initialData ? '✏️ 编辑款式' : '➕ 新增款式'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-row">
            <label>款式名称 *</label>
            <input
              type="text"
              value={form.name}
              onChange={e => handleChange('name', e.target.value)}
              placeholder="例如：玫瑰花朵胸针"
              required
            />
          </div>

          <div className="form-grid">
            <div className="form-row">
              <label>布料类型</label>
              <select value={form.fabricType} onChange={e => handleChange('fabricType', e.target.value)}>
                <option value="">请选择</option>
                {FABRIC_OPTIONS.map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>难度</label>
              <select value={form.difficulty} onChange={e => handleChange('difficulty', e.target.value)}>
                {DIFFICULTY_OPTIONS.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <label>针脚要求</label>
            <input
              type="text"
              value={form.stitchRequirement}
              onChange={e => handleChange('stitchRequirement', e.target.value)}
              placeholder="例如：藏针缝、卷针缝"
            />
          </div>

          <div className="form-grid">
            <div className="form-row">
              <label>配件数量</label>
              <input
                type="number"
                min="0"
                value={form.accessoryCount}
                onChange={e => handleChange('accessoryCount', e.target.value)}
              />
            </div>
            <div className="form-row">
              <label>预计时长(分钟)</label>
              <input
                type="number"
                min="0"
                value={form.estimatedTime}
                onChange={e => handleChange('estimatedTime', e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-row">
              <label>状态</label>
              <select value={form.status} onChange={e => handleChange('status', e.target.value)}>
                {STATUS_OPTIONS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>分配小组</label>
              <select value={form.groupId} onChange={e => handleChange('groupId', e.target.value)}>
                <option value="">未分配</option>
                {groups.map(g => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <label>负责人</label>
            <select value={form.assignee} onChange={e => handleChange('assignee', e.target.value)}>
              <option value="">未指定</option>
              {assignees.map(a => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <label>示范备注</label>
            <textarea
              value={form.demoNotes}
              onChange={e => handleChange('demoNotes', e.target.value)}
              placeholder="示范过程中的注意事项、技巧要点..."
              rows="2"
            />
          </div>

          <div className="form-row">
            <label>替代做法</label>
            <textarea
              value={form.alternativeMethod}
              onChange={e => handleChange('alternativeMethod', e.target.value)}
              placeholder="如果原做法遇到困难，可以采用的替代方案..."
              rows="2"
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>取消</button>
            <button type="submit" className="btn-primary">
              {initialData ? '保存修改' : '添加款式'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
