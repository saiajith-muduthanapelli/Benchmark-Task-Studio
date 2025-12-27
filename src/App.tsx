import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import TaskListPage from './pages/TaskListPage'
import TaskDetailPage from './pages/TaskDetailPage'

const router = createBrowserRouter([
  {
    path: '/',
    element: <TaskListPage />,
  },
  {
    path: '/tasks/:id',
    element: <TaskDetailPage />,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
