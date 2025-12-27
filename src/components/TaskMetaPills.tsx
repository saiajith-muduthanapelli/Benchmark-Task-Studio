import type { BenchmarkTask, TaskCategory, TaskDifficulty } from '../types/benchmarkTask'
import StatusBadge from './StatusBadge'

const categoryClassName: Record<TaskCategory, string> = {
  Performance: 'pill--cat-performance',
  Hooks: 'pill--cat-hooks',
  Async: 'pill--cat-async',
}

const difficultyClassName: Record<TaskDifficulty, string> = {
  Easy: 'pill--diff-easy',
  Medium: 'pill--diff-medium',
  Hard: 'pill--diff-hard',
}

export default function TaskMetaPills({ task }: { task: BenchmarkTask }) {
  return (
    <div className="row">
      <span className={`pill ${categoryClassName[task.category]}`} aria-label={`Category : ${task.category}`}>
        <strong>Category :</strong>&nbsp;{task.category}
      </span>
      <span className={`pill ${difficultyClassName[task.difficulty]}`} aria-label={`Difficulty : ${task.difficulty}`}>
        <strong>Difficulty :</strong>&nbsp;{task.difficulty}
      </span>
      <StatusBadge status={task.status} />
    </div>
  )
}
