import { Link, useParams } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { getBenchmarkTaskById } from '../data/tasks'
import CodeBlock from '../components/CodeBlock'
import TaskMetaPills from '../components/TaskMetaPills'

type LoadState = 'loading' | 'ready'

export default function TaskDetailPage() {
  const params = useParams()
  const id = params.id
  const [loadState, setLoadState] = useState<LoadState>('loading')

  useEffect(() => {
    const t = window.setTimeout(() => setLoadState('ready'), 150)
    return () => window.clearTimeout(t)
  }, [id])

  const task = useMemo(() => (id ? getBenchmarkTaskById(id) : undefined), [id])

  return (
    <div className="container">
      <Link className="backLink" to="/">
        ← Back to task list
      </Link>

      {loadState === 'loading' ? (
        <div className="card" aria-busy="true">
          Loading task…
        </div>
      ) : !task ? (
        <div className="card">
          <h2 className="panelTitle" style={{ marginTop: 0 }}>
            Task not found
          </h2>
          <div className="muted">The task id “{id}” does not exist in mock data.</div>
        </div>
      ) : (
        <>
          <div className="pageHeader">
            <div className="pageHeaderMain">
              <h1 className="pageTitle">{task.title}</h1>
              <div className="badgeRow">
                <TaskMetaPills task={task} />
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="sectionTitle">Problem Description</h2>
            <div>{task.description}</div>

            <h2 className="sectionTitle">Why this is a good real-world benchmark</h2>
            <div>{task.benchmarkRationale}</div>

            <h2 className="sectionTitle">Test Intent Summary</h2>
            <div>{task.testExplanation}</div>
          </div>

          <div className="splitGrid">
            <CodeBlock label="Buggy code (read-only)" code={task.buggyCode} />
            <CodeBlock label="Fixed code (read-only)" code={task.fixedCode} />
          </div>

          <div className="card" aria-label="Task review panel">
            <h2 className="sectionTitle">Task Review Panel</h2>
            <div style={{ marginTop: 6 }}>
              Structured explanation derived from task data
            </div>

            <h2 className="sectionTitle">Bug Summary</h2>
            <div>{task.review.bug}</div>

            <h2 className="sectionTitle">Root Cause</h2>
            <div>{task.review.cause}</div>

            <h2 className="sectionTitle">Fix Approach</h2>
            <div>{task.review.fixChange}</div>

            <h2 className="sectionTitle">Test Guarantees</h2>
            <div>{task.review.testsGuarantee}</div>
          </div>
        </>
      )}
    </div>
  )
}
