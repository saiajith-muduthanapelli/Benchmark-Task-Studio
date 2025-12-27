import { Link } from 'react-router-dom'
import type { BenchmarkTask } from '../types/benchmarkTask'
import TaskMetaPills from './TaskMetaPills'

export default function TaskCard({ task }: { task: BenchmarkTask }) {
  return (
    <div className="card card--interactive">
      <div className="taskCardHeader">
        <h3 className="taskTitle">
          <Link className="link" to={`/tasks/${task.id}`}>
            {task.title}
          </Link>
        </h3>
      </div>

      <div className="badgeRow">
        <TaskMetaPills task={task} />
      </div>

      <p className="taskDescription">{task.description}</p>
    </div>
  )
}
