export type TaskCategory = 'Performance' | 'Hooks' | 'Async'
export type TaskDifficulty = 'Easy' | 'Medium' | 'Hard'
export type TaskStatus = 'Draft' | 'Approved'

export type TaskReview = {
  bug: string
  cause: string
  fixChange: string
  testsGuarantee: string
}

export type BenchmarkTask = {
  id: string
  title: string
  category: TaskCategory
  difficulty: TaskDifficulty
  status: TaskStatus
  description: string
  benchmarkRationale: string
  buggyCode: string
  fixedCode: string
  testExplanation: string
  review: TaskReview
}
