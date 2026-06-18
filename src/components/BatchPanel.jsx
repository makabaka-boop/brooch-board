export default function BatchPanel({
  selectedCount, groups, assignees, statusOptions,
  onSetAssignee, onSetGroup, onSetStatus, onDelete, onClear
}) {
  return (
    <div className="batch-panel">
      <div className="batch-info">
        <span className="batch-count">✓ 已选中 {selectedCount} 个款式</span>
      </div>
      <div className="batch-actions">
        <select onChange={e => { if (e.target.value) { onSetAssignee(e.target.value); e.target.value = '' } }} defaultValue="">
          <option value="">批量设置负责人...</option>
          {assignees.map(a => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
        <select onChange={e => { if (e.target.value) { onSetGroup(e.target.value); e.target.value = '' } }} defaultValue="">
          <option value="">批量分配小组...</option>
          {groups.map(g => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
        <select onChange={e => { if (e.target.value) { onSetStatus(e.target.value); e.target.value = '' } }} defaultValue="">
          <option value="">批量设置状态...</option>
          {statusOptions.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button className="btn-danger" onClick={onDelete}>🗑️ 批量删除</button>
        <button className="btn-secondary" onClick={onClear}>取消选择</button>
      </div>
    </div>
  )
}
