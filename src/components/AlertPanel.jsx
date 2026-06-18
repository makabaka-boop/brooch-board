import { useState } from 'react'

export default function AlertPanel({ issues }) {
  const [expanded, setExpanded] = useState(true)

  if (issues.length === 0) {
    return (
      <div className="alert-panel success">
        <span>✅ 数据检查通过，无异常提醒</span>
      </div>
    )
  }

  const warnings = issues.filter(i => i.type === 'warning')
  const infos = issues.filter(i => i.type === 'info')

  return (
    <div className="alert-panel">
      <div className="alert-header" onClick={() => setExpanded(!expanded)}>
        <span>
          ⚠️ 发现 {issues.length} 条提醒
          {warnings.length > 0 && <span className="warning-count"> ({warnings.length} 个警告)</span>}
        </span>
        <span className="toggle-icon">{expanded ? '▼' : '▶'}</span>
      </div>
      {expanded && (
        <div className="alert-list">
          {warnings.map((issue, idx) => (
            <div key={`w-${idx}`} className="alert-item warning">
              <span className="alert-icon">⚠️</span>
              <span>{issue.message}</span>
            </div>
          ))}
          {infos.map((issue, idx) => (
            <div key={`i-${idx}`} className="alert-item info">
              <span className="alert-icon">💡</span>
              <span>{issue.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
