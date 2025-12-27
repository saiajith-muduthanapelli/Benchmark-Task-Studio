import type { TaskStatus } from '../types/benchmarkTask'

export default function StatusBadge({ status }: { status: TaskStatus }) {
  const statusClass = status === 'Approved' ? 'pill--status-approved' : 'pill--status-draft'
  return (
    <span className={`pill ${statusClass}`} aria-label={`Status : ${status}`}>
      <strong>Status :</strong>&nbsp;{status}
    </span>
  )
}
