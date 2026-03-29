import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { roleToDepartment } from '@/lib/rbac'
import { TaskStatus } from '@prisma/client'
import Link from 'next/link'

const STATUS_COLORS: Record<TaskStatus, string> = {
  TODO: 'bg-gray-100 text-gray-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  BLOCKED: 'bg-red-100 text-red-700',
  DONE: 'bg-green-100 text-green-700',
}

async function getStats(role: string) {
  const dept = roleToDepartment(role as any)
  const where = dept ? { department: dept } : {}

  const [total, byStatus, byDept] = await Promise.all([
    prisma.task.count({ where }),
    prisma.task.groupBy({ by: ['status'], where, _count: true }),
    role === 'ADMIN'
      ? prisma.task.groupBy({ by: ['department'], _count: true })
      : Promise.resolve([]),
  ])

  return { total, byStatus, byDept }
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session) return null
  const { total, byStatus, byDept } = await getStats(session.user.role)

  const statusOrder: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE']
  const statusLabels: Record<TaskStatus, string> = {
    TODO: 'To Do',
    IN_PROGRESS: 'In Progress',
    BLOCKED: 'Blocked',
    DONE: 'Done',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          {session.user.role === 'ADMIN' ? 'All departments' : `${session.user.role} department`}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statusOrder.map(status => {
          const count = byStatus.find(s => s.status === status)?._count ?? 0
          return (
            <Link
              key={status}
              href={`/dashboard/tasks?status=${status}`}
              className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-sm transition-shadow"
            >
              <div className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium mb-2 ${STATUS_COLORS[status]}`}>
                {statusLabels[status]}
              </div>
              <div className="text-3xl font-bold text-gray-900">{count}</div>
              <div className="text-xs text-gray-400 mt-0.5">tasks</div>
            </Link>
          )
        })}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-medium text-gray-700">Total tasks</span>
          <span className="text-2xl font-bold text-gray-900">{total}</span>
        </div>
        {(byDept as any[]).length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">By department</p>
            {(byDept as any[]).map((d: any) => (
              <div key={d.department} className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{d.department}</span>
                <span className="text-sm font-semibold text-gray-900">{d._count}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <Link
          href="/dashboard/tasks"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          View all tasks
        </Link>
        {session.user.role === 'ADMIN' && (
          <Link
            href="/dashboard/admin"
            className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
          >
            Admin panel
          </Link>
        )}
      </div>
    </div>
  )
}
