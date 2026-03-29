import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { roleToDepartment } from '@/lib/rbac'
import { Department, TaskPriority, TaskStatus } from '@prisma/client'
import { TaskTable } from '@/components/tasks/TaskTable'

interface Props {
  searchParams: { status?: string; priority?: string; department?: string }
}

export default async function TasksPage({ searchParams }: Props) {
  const session = await getServerSession(authOptions)
  if (!session) return null
  const role = session.user.role

  const deptFilter =
    role === 'ADMIN'
      ? (searchParams.department as Department | undefined)
      : roleToDepartment(role as any) ?? undefined

  const tasks = await prisma.task.findMany({
    where: {
      ...(deptFilter ? { department: deptFilter } : {}),
      ...(searchParams.status ? { status: searchParams.status as TaskStatus } : {}),
      ...(searchParams.priority ? { priority: searchParams.priority as TaskPriority } : {}),
    },
    include: {
      assignee: { select: { id: true, name: true, email: true } },
      creator: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true } })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
        <p className="text-gray-500 text-sm mt-1">{tasks.length} tasks found</p>
      </div>
      <TaskTable tasks={tasks} role={role} users={users} currentUserId={session.user.id} />
    </div>
  )
}
