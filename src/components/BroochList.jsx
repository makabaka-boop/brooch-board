import BroochCard from './BroochCard'

export default function BroochList({
  styles, groups, assignees, selectedIds,
  onToggleSelect, onToggleSelectAll, onEdit, onDelete, onDuplicate, allSelected
}) {
  if (styles.length === 0) {
    return (
      <div className="empty-state">
        <p>📭 暂无款式数据</p>
        <p className="empty-hint">点击右上角"新增款式"开始添加</p>
      </div>
    )
  }

  return (
    <div className="brooch-list">
      <div className="list-header">
        <label className="select-all">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={onToggleSelectAll}
          />
          <span>全选</span>
        </label>
        <span className="list-count">显示 {styles.length} 个款式</span>
      </div>
      <div className="card-grid">
        {styles.map(style => (
          <BroochCard
            key={style.id}
            style={style}
            groups={groups}
            assignees={assignees}
            selected={selectedIds.includes(style.id)}
            onToggleSelect={() => onToggleSelect(style.id)}
            onEdit={() => onEdit(style)}
            onDelete={() => onDelete(style.id)}
            onDuplicate={() => onDuplicate(style.id)}
          />
        ))}
      </div>
    </div>
  )
}
