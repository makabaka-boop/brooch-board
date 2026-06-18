import { STATUS_OPTIONS, DIFFICULTY_OPTIONS, FABRIC_OPTIONS } from '../storage'

const statusColors = {
  '待准备': '#94a3b8',
  '待示范': '#f59e0b',
  '制作中': '#3b82f6',
  '需协助': '#ef4444',
  '完成展示': '#10b981',
}

const difficultyColors = {
  '简单': '#22c55e',
  '中等': '#f59e0b',
  '困难': '#ef4444',
}

export default function BroochCard({ style, groups, assignees, selected, onToggleSelect, onEdit, onDelete, onDuplicate }) {
  const groupName = groups.find(g => g.id === style.groupId)?.name || '未分配'

  return (
    <div className={`brooch-card ${selected ? 'selected' : ''}`}>
      <div className="card-header">
        <label className="card-select">
          <input type="checkbox" checked={selected} onChange={onToggleSelect} />
        </label>
        <h3 className="card-title" title={style.name}>{style.name}</h3>
        <span
          className="status-badge"
          style={{ backgroundColor: statusColors[style.status] || '#64748b' }}
        >
          {style.status}
        </span>
      </div>

      <div className="card-body">
        <div className="card-row">
          <span className="label">🧵 布料:</span>
          <span className="value">{style.fabricType || '-'}</span>
        </div>
        <div className="card-row">
          <span className="label">✂️ 针脚:</span>
          <span className="value">{style.stitchRequirement || '-'}</span>
        </div>
        <div className="card-row">
          <span className="label">📦 配件数:</span>
          <span className="value">{style.accessoryCount} 件</span>
        </div>
        <div className="card-row">
          <span className="label">⭐ 难度:</span>
          <span
            className="difficulty-badge"
            style={{ backgroundColor: difficultyColors[style.difficulty] }}
          >
            {style.difficulty}
          </span>
        </div>
        <div className="card-row">
          <span className="label">⏱️ 预计:</span>
          <span className="value">{style.estimatedTime} 分钟</span>
        </div>
        <div className="card-row">
          <span className="label">👥 小组:</span>
          <span className="value">{groupName}</span>
        </div>
        <div className="card-row">
          <span className="label">👤 负责人:</span>
          <span className="value">{style.assignee || '-'}</span>
        </div>

        {style.demoNotes && (
          <div className="card-notes">
            <div className="notes-label">💡 示范备注:</div>
            <div className="notes-content">{style.demoNotes}</div>
          </div>
        )}

        {style.alternativeMethod && (
          <div className="card-notes">
            <div className="notes-label">🔄 替代做法:</div>
            <div className="notes-content">{style.alternativeMethod}</div>
          </div>
        )}
      </div>

      <div className="card-actions">
        <button className="btn-icon" onClick={onDuplicate} title="复制款式">📋</button>
        <button className="btn-icon" onClick={onEdit} title="编辑">✏️</button>
        <button className="btn-icon btn-danger" onClick={onDelete} title="删除">🗑️</button>
      </div>
    </div>
  )
}
