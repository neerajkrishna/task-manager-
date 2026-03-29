'use client'

import { useState } from 'react'
import { TaskStatus, TaskPriority, Department } from '@prisma/client'
import { TaskEditModal } from './TaskEditModal'
import { useRouter } from 'next/navigation'

interface User {
  id: string
  name: string
  email: string
  role?: string
}

interface Task {
  id: string
  title: string
  description?: string | null
  status: TaskStatus
  priority: TaskPriority
  department: Department
  dueDate?: string | Date | null
  assignee?: User | null
  creator?: { id: string; name: string } | null
  createdAt: string | Date
}

interface Props {
  tasks: Task[]
  role: string
  users: User[]
  currentUserId: string
  showDepartment?: boolean
}

const STATUS_COLORS: Record<TaskStatus, string> = {
  TODO: 'bg-gray-100 text-gray-600',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  BLOCKED: 'bg-red-100 text-red-700',
  DONE: 'bg-green-100 text-green-700',
}

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  LOW: 'text-gray-400',
  MEDIUM: 'text-yellow-500',
  HIGH: 'text-orange-500',
  CRITICAL: 'text-red-600',
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  BLOCKED: 'Blocked',
  DONE: 'Done',
}

export function TaskTable({ tasks, role, users, currentUserId, showDepartment }: Props) {
  const router = useRouter()
  const [editTask, setEditTask] = useState<Task | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [deptFilter, setDeptFilter] = useState<string>('')

  const filtered = tasks.filter(t => {
    if (statusFilter && t.status !== statusFilter) return false
    if (deptFilter && t.department !== deptFilter) return false
    return true
  })

  function canEdit(task: Task) {
    if (role === 'ADMIN') return true
    if (role === 'OPERATIONS') return task.department === 'OPERATIONS'
    if (role === 'FINANCE') return task.department === 'FINANCE'
    return false
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-3 flex-wrap">
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>

        {showDepartment && (
          <select
            value={deptFilter}
            onChange={e => setDeptFilter(e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All departments</option>
            <option value="OPERATIONS">Operations</option>
            <option value="FINANCE">Finance</option>
          </select>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Title</th>
              {showDepartment && <th className="text-left px-4 py-3 font-medium text-gray-600">Dept</th>}
              <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Priority</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Assignee</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Due</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 && (
              <tr>
                <td colSpan={showDepartment ? 7 : 6} className="px-4 py-8 text-center text-gray-400">
                  No tasks found
                </td>
              </tr>
            )}
            {filtered.map(task => (
              <tr key={task.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">{task.title}</div>
                  {task.description && (
                    <div className="text-gray-400 text-xs mt-0.5 line-clamp-1">{task.description}</div>
                  )}
                </td>
                {showDepartment && (
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                      task.department === 'OPERATIONS' ? 'bg-orange-100 text-orange-700' : 'bg-teal-100 text-teal-700'
                    }`}>{task.department}</span>
                  </td>
                )}
                <td className="px-4 py-3">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[task.status]}`}>
                    {STATUS_LABELS[task.status]}
                  </span>
                </td>
                <td className={`px-4 py-3 text-xs font-semibold ${PRIORITY_COLORS[task.priority]}`}>
                  {task.priority}
                </td>
                <td className="px-4 py-3 text-gray-500">{task.assignee?.name ?? '—'}</td>
                <td className="px-4 py-3 text-gray-500">
                  {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-GB') : '—'}
                </td>
                <td className="px-4 py-3 text-right">
                  {canEdit(task) && (
                    <button
                      onClick={() => setEditTask(task)}
                      className="text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
                    >
                      Edit
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editTask && (
        <TaskEditModal
          task={editTask}
          users={users}
          onClose={() => setEditTask(null)}
          onSaved={() => {
            setEditTask(null)
            router.refresh()
          }}
        />
      )}
    </div>
  )
}
