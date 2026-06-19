import { STATUS_OPTIONS, DIFFICULTY_OPTIONS } from '../storage'

export default function FilterBar({ filters, setFilters, fabricTypes, groups, assignees }) {
  return (
    <div className="filter-bar">
      <input
        type="text"
        placeholder="🔍 搜索款式名..."
        value={filters.search}
        onChange={e => setFilters({ ...filters, search: e.target.value })}
        className="filter-search"
      />
      <select
        value={filters.fabricType}
        onChange={e => setFilters({ ...filters, fabricType: e.target.value })}
      >
        <option value="">全部布料</option>
        {fabricTypes.map(f => (
          <option key={f} value={f}>{f}</option>
        ))}
      </select>
      <select
        value={filters.difficulty}
        onChange={e => setFilters({ ...filters, difficulty: e.target.value })}
      >
        <option value="">全部难度</option>
        {DIFFICULTY_OPTIONS.map(d => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>
      <select
        value={filters.status}
        onChange={e => setFilters({ ...filters, status: e.target.value })}
      >
        <option value="">全部状态</option>
        {STATUS_OPTIONS.map(s => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <select
        value={filters.groupId}
        onChange={e => setFilters({ ...filters, groupId: e.target.value })}
      >
        <option value="">全部小组</option>
        {groups.map(g => (
          <option key={g.id} value={g.id}>{g.name}({g.memberCount}人)</option>
        ))}
      </select>
      <select
        value={filters.assignee}
        onChange={e => setFilters({ ...filters, assignee: e.target.value })}
      >
        <option value="">全部负责人</option>
        {assignees.map(a => (
          <option key={a} value={a}>{a}</option>
        ))}
      </select>
      <button
        className="btn-reset"
        onClick={() => setFilters({
          fabricType: '', difficulty: '', status: '',
          groupId: '', assignee: '', search: ''
        })}
      >
        重置筛选
      </button>
    </div>
  )
}
