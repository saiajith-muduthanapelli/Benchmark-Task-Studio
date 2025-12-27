import type { BenchmarkTask } from '../types/benchmarkTask'

export const benchmarkTasks: BenchmarkTask[] = [
  {
    id: 'memo-deps-001',
    title: 'Stale derived data from missing deps',
    category: 'Hooks',
    difficulty: 'Easy',
    status: 'Approved',
    description:
      'A component derives filtered rows using useMemo. The UI shows stale results after changing the search input.',
    benchmarkRationale:
      'This mirrors common React performance patterns (memoization) and a frequent real-world bug: missing dependencies causing stale UI. It tests understanding of React rendering and hook semantics without requiring heavy infrastructure.',
    buggyCode: `import { useMemo, useState } from 'react'

type Row = { id: string; name: string }

export function PeopleList({ rows }: { rows: Row[] }) {
  const [query, setQuery] = useState('')

  // BUG: query is missing from deps -> filteredRows can become stale.
  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows.filter(r => r.name.toLowerCase().includes(q))
  }, [rows])

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <ul>
        {filteredRows.map(r => (
          <li key={r.id}>{r.name}</li>
        ))}
      </ul>
    </div>
  )
}
`,
    fixedCode: `import { useMemo, useState } from 'react'

type Row = { id: string; name: string }

export function PeopleList({ rows }: { rows: Row[] }) {
  const [query, setQuery] = useState('')

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows.filter(r => r.name.toLowerCase().includes(q))
  }, [rows, query])

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <ul>
        {filteredRows.map(r => (
          <li key={r.id}>{r.name}</li>
        ))}
      </ul>
    </div>
  )
}
`,
    testExplanation:
      'Verifies that typing in the search input updates the rendered list immediately; specifically, the list should shrink/grow based on the current query and never show stale results.',
    review: {
      bug: 'The list is memoized but does not re-compute when query changes.',
      cause: 'useMemo only recomputes when its dependency array changes; query was omitted so the memoized value becomes stale.',
      fixChange: 'Adds query to the dependency array so filteredRows recomputes whenever query or rows change.',
      testsGuarantee:
        'Any change to the search input affects rendered items; regression prevents reintroducing missing-deps stale UI.',
    },
  },
  {
    id: 'async-race-002',
    title: 'Out-of-order async search results',
    category: 'Async',
    difficulty: 'Medium',
    status: 'Draft',
    description:
      'A search box triggers fetch calls on each keystroke. Slow responses can arrive after fast ones and overwrite the latest results.',
    benchmarkRationale:
      'This models a classic UI correctness issue in real apps: race conditions in client-side async requests. It tests practical async reasoning (abort, sequencing) rather than exotic algorithms.',
    buggyCode: `import { useEffect, useState } from 'react'

async function fetchUsers(q: string): Promise<string[]> {
  const resp = await fetch('/mock?q=' + encodeURIComponent(q))
  return resp.json()
}

export function UserSearch() {
  const [query, setQuery] = useState('')
  const [users, setUsers] = useState<string[]>([])

  useEffect(() => {
    if (!query.trim()) {
      setUsers([])
      return
    }

    // BUG: an older request can resolve later and overwrite newer results.
    fetchUsers(query).then(setUsers)
  }, [query])

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <ul>{users.map(u => <li key={u}>{u}</li>)}</ul>
    </div>
  )
}
`,
    fixedCode: `import { useEffect, useState } from 'react'

async function fetchUsers(q: string, signal: AbortSignal): Promise<string[]> {
  const resp = await fetch('/mock?q=' + encodeURIComponent(q), { signal })
  return resp.json()
}

export function UserSearch() {
  const [query, setQuery] = useState('')
  const [users, setUsers] = useState<string[]>([])

  useEffect(() => {
    const q = query.trim()
    if (!q) {
      setUsers([])
      return
    }

    const controller = new AbortController()
    fetchUsers(q, controller.signal)
      .then(setUsers)
      .catch(err => {
        if (err?.name !== 'AbortError') throw err
      })

    return () => controller.abort()
  }, [query])

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <ul>{users.map(u => <li key={u}>{u}</li>)}</ul>
    </div>
  )
}
`,
    testExplanation:
      'Verifies that when typing quickly, the UI only shows results for the latest query; earlier in-flight requests must not overwrite newer state.',
    review: {
      bug: 'Older network responses can overwrite the latest search results.',
      cause: 'Promises resolve out of order; without cancellation or sequencing, state updates can apply stale data.',
      fixChange: 'Uses AbortController and aborts previous requests on query change/unmount to prevent stale updates.',
      testsGuarantee:
        'The rendered list corresponds to the most recent query even when earlier requests are slower.',
    },
  },
  {
    id: 'perf-reduce-003',
    title: 'Quadratic aggregation in render loop',
    category: 'Performance',
    difficulty: 'Hard',
    status: 'Approved',
    description:
      'A table recalculates expensive aggregates for each row during rendering, causing major slowdowns as the dataset grows.',
    benchmarkRationale:
      'Performance issues in UI often come from doing extra work on every render. This task tests the ability to identify hot paths, reduce algorithmic complexity, and still keep code readable.',
    buggyCode: `type Row = { id: string; value: number }

export function StatsTable({ rows }: { rows: Row[] }) {
  return (
    <table>
      <tbody>
        {rows.map(r => {
          // BUG: O(n) work per row -> O(n^2) total.
          const total = rows.reduce((acc, x) => acc + x.value, 0)
          const percent = total === 0 ? 0 : (r.value / total) * 100
          return (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{percent.toFixed(2)}%</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
`,
    fixedCode: `import { useMemo } from 'react'

type Row = { id: string; value: number }

export function StatsTable({ rows }: { rows: Row[] }) {
  const total = useMemo(() => rows.reduce((acc, x) => acc + x.value, 0), [rows])

  return (
    <table>
      <tbody>
        {rows.map(r => {
          const percent = total === 0 ? 0 : (r.value / total) * 100
          return (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{percent.toFixed(2)}%</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
`,
    testExplanation:
      'Verifies the percent values are correct and stable, and that total aggregation runs once per render rather than once per row (typically asserted via a spy/counter around reduce or the aggregation helper).',
    review: {
      bug: 'Expensive aggregation runs inside the per-row render loop.',
      cause: 'Computing total via reduce for every row makes the render cost scale quadratically with dataset size.',
      fixChange: 'Computes total once (memoized) and uses it to derive each row’s percent.',
      testsGuarantee:
        'Percent math remains correct and the aggregation isn’t invoked per row (preventing regression to O(n^2)).',
    },
  },
]

export function getBenchmarkTaskById(id: string) {
  return benchmarkTasks.find(t => t.id === id)
}
