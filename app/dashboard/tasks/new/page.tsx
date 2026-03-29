import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { roleToDepartment } from '@/lib/rbac'
import { AddTaskForm } from '@/components/tasks/AddTaskForm'

export default async function NewTaskPage() {
  const session = await getServerSession(authOptions)
  if (!session) return null

  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true },
    orderBy: { name: 'asc' },
  })

  const defaultDepartment = roleToDepartment(session.user.role as any)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Add Task</h1>
        <p className="text-gray-500 text-sm mt-1">Create a new task for your department</p>
      </div>
      <AddTaskForm
        role={session.user.role as any}
        users={users}
        defaultDepartment={defaultDepartment}
      />
    </div>
  )
}
