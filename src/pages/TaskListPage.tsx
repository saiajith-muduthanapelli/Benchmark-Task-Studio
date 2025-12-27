import { useEffect, useMemo, useState } from 'react'
import { benchmarkTasks } from '../data/tasks'
import TaskCard from '../components/TaskCard'
import type { TaskCategory, TaskStatus } from '../types/benchmarkTask'

type LoadState = 'loading' | 'ready'

const categoryOptions: Array<TaskCategory | 'All'> = ['All', 'Performance', 'Hooks', 'Async']
const statusOptions: Array<TaskStatus | 'All'> = ['All', 'Draft', 'Approved']

export default function TaskListPage() {
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<(typeof categoryOptions)[number]>('All')
  const [status, setStatus] = useState<(typeof statusOptions)[number]>('All')

  useEffect(() => {
    const t = window.setTimeout(() => setLoadState('ready'), 150)
    return () => window.clearTimeout(t)
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return benchmarkTasks.filter(task => {
      const matchesTitle = q.length === 0 || task.title.toLowerCase().includes(q)
      const matchesCategory = category === 'All' || task.category === category
      const matchesStatus = status === 'All' || task.status === status
      return matchesTitle && matchesCategory && matchesStatus
    })
  }, [query, category, status])

  return (
    <div className="container">
      <div className="pageHeader">
        <div className="pageHeaderMain">
          <h1 className="pageTitle">Benchmark Task Studio</h1>
          <div className="pageSubtitle">Author, review, and validate coding benchmark tasks (mocked)</div>
        </div>
      </div>

      <div className="card controlsCard" aria-label="Task filters">
        <div className="controls">
          <input
            aria-label="Search by title"
            placeholder="Search by title"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />

          <select
            aria-label="Filter by category"
            value={category}
            onChange={e => setCategory(e.target.value as any)}
          >
            {categoryOptions.map(opt => (
              <option key={opt} value={opt}>
                Category: {opt}
              </option>
            ))}
          </select>

          <select aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value as any)}>
            {statusOptions.map(opt => (
              <option key={opt} value={opt}>
                Status: {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loadState === 'loading' ? (
        <div className="card" aria-busy="true">
          Loading tasks…
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">No tasks match your filters.</div>
      ) : (
        <div className="grid" aria-label="Task list">
          {filtered.map(task => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}
    </div>
  )
}
