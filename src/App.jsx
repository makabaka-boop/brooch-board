import { useState, useEffect, useMemo } from 'react'
import { loadData, saveData, generateId, runChecks, exportToCSV, STATUS_OPTIONS, DIFFICULTY_OPTIONS } from './storage'
import FilterBar from './components/FilterBar'
import BroochList from './components/BroochList'
import BroochForm from './components/BroochForm'
import BatchPanel from './components/BatchPanel'
import AlertPanel from './components/AlertPanel'

function App() {
  const [styles, setStyles] = useState([])
  const [groups, setGroups] = useState([])
  const [assignees, setAssignees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingStyle, setEditingStyle] = useState(null)
  const [selectedIds, setSelectedIds] = useState([])
  const [filters, setFilters] = useState({
    fabricType: '',
    difficulty: '',
    status: '',
    groupId: '',
    assignee: '',
    search: '',
  })

  useEffect(() => {
    loadData().then(data => {
      setStyles(data.styles || [])
      setGroups(data.groups || [])
      setAssignees(data.assignees || [])
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    if (!loading) {
      saveData({ styles, groups, assignees })
    }
  }, [styles, groups, assignees, loading])

  const issues = useMemo(() => runChecks(styles, groups), [styles, groups])

  const filteredStyles = useMemo(() => {
    return styles.filter(s => {
      if (filters.fabricType && s.fabricType !== filters.fabricType) return false
      if (filters.difficulty && s.difficulty !== filters.difficulty) return false
      if (filters.status && s.status !== filters.status) return false
      if (filters.groupId && s.groupId !== filters.groupId) return false
      if (filters.assignee && s.assignee !== filters.assignee) return false
      if (filters.search && !s.name.toLowerCase().includes(filters.search.toLowerCase())) return false
      return true
    })
  }, [styles, filters])

  useEffect(() => {
    const visibleIds = new Set(filteredStyles.map(s => s.id))
    setSelectedIds(prev => prev.filter(id => visibleIds.has(id)))
  }, [filteredStyles])

  const fabricTypes = useMemo(() => {
    const set = new Set(styles.map(s => s.fabricType).filter(Boolean))
    return Array.from(set)
  }, [styles])

  function handleAddStyle(data) {
    const newStyle = {
      id: generateId(),
      ...data,
      createdAt: Date.now(),
    }
    setStyles(prev => [...prev, newStyle])
    setShowForm(false)
  }

  function handleUpdateStyle(id, data) {
    setStyles(prev => prev.map(s => s.id === id ? { ...s, ...data } : s))
    setEditingStyle(null)
  }

  function handleDeleteStyle(id) {
    if (confirm('确定要删除这个款式吗？')) {
      setStyles(prev => prev.filter(s => s.id !== id))
      setSelectedIds(prev => prev.filter(sid => sid !== id))
    }
  }

  function handleDuplicateStyle(id) {
    const original = styles.find(s => s.id === id)
    if (original) {
      const copy = {
        ...original,
        id: generateId(),
        name: original.name + ' (副本)',
        createdAt: Date.now(),
      }
      setStyles(prev => [...prev, copy])
    }
  }

  function handleBatchSetAssignee(assignee) {
    if (selectedIds.length === 0) return
    setStyles(prev => prev.map(s =>
      selectedIds.includes(s.id) ? { ...s, assignee } : s
    ))
  }

  function handleBatchSetGroup(groupId) {
    if (selectedIds.length === 0) return
    setStyles(prev => prev.map(s =>
      selectedIds.includes(s.id) ? { ...s, groupId } : s
    ))
  }

  function handleBatchSetStatus(status) {
    if (selectedIds.length === 0) return
    setStyles(prev => prev.map(s =>
      selectedIds.includes(s.id) ? { ...s, status } : s
    ))
  }

  function handleBatchDelete() {
    if (selectedIds.length === 0) return
    if (confirm(`确定要删除选中的${selectedIds.length}个款式吗？`)) {
      setStyles(prev => prev.filter(s => !selectedIds.includes(s.id)))
      setSelectedIds([])
    }
  }

  function toggleSelect(id) {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    )
  }

  function toggleSelectAll() {
    if (selectedIds.length === filteredStyles.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(filteredStyles.map(s => s.id))
    }
  }

  if (loading) {
    return <div className="loading">加载中...</div>
  }

  return (
    <div className="app">
      <header className="header">
        <h1>🎀 布艺胸针协作管理</h1>
        <div className="header-actions">
          <span className="stats">
            共 {styles.length} 个款式
            {filteredStyles.length !== styles.length && ` (筛选后 ${filteredStyles.length} 个)`}
          </span>
          <button className="btn-export" onClick={() => exportToCSV(filteredStyles, groups)}>
            📥 导出清单
          </button>
          <button className="btn-primary" onClick={() => { setEditingStyle(null); setShowForm(true) }}>
            ➕ 新增款式
          </button>
        </div>
      </header>

      <AlertPanel issues={issues} />

      <FilterBar
        filters={filters}
        setFilters={setFilters}
        fabricTypes={fabricTypes}
        groups={groups}
        assignees={assignees}
      />

      {selectedIds.length > 0 && (
        <BatchPanel
          selectedCount={selectedIds.length}
          groups={groups}
          assignees={assignees}
          statusOptions={STATUS_OPTIONS}
          onSetAssignee={handleBatchSetAssignee}
          onSetGroup={handleBatchSetGroup}
          onSetStatus={handleBatchSetStatus}
          onDelete={handleBatchDelete}
          onClear={() => setSelectedIds([])}
        />
      )}

      <BroochList
        styles={filteredStyles}
        groups={groups}
        assignees={assignees}
        selectedIds={selectedIds}
        onToggleSelect={toggleSelect}
        onToggleSelectAll={toggleSelectAll}
        onEdit={(s) => { setEditingStyle(s); setShowForm(true) }}
        onDelete={handleDeleteStyle}
        onDuplicate={handleDuplicateStyle}
        allSelected={filteredStyles.length > 0 && selectedIds.length === filteredStyles.length}
      />

      {showForm && (
        <BroochForm
          initialData={editingStyle}
          groups={groups}
          assignees={assignees}
          onSubmit={(data) => {
            if (editingStyle) {
              handleUpdateStyle(editingStyle.id, data)
            } else {
              handleAddStyle(data)
            }
          }}
          onClose={() => { setShowForm(false); setEditingStyle(null) }}
        />
      )}
    </div>
  )
}

export default App
