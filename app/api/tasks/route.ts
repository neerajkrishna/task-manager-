import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { roleToDepartment } from '@/lib/rbac'
import { z } from 'zod'
import { Department, TaskPriority, TaskStatus } from '@prisma/client'

const CreateTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  status: z.nativeEnum(TaskStatus).default(TaskStatus.TODO),
  priority: z.nativeEnum(TaskPriority).default(TaskPriority.MEDIUM),
  department: z.nativeEnum(Department),
  dueDate: z.string().optional(),
  assigneeId: z.string().optional(),
})

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { role } = session.user
  const { searchParams } = new URL(req.url)

  const statusFilter = searchParams.get('status') as TaskStatus | null
  const priorityFilter = searchParams.get('priority') as TaskPriority | null

  // RBAC: always derive department from server-side session
  const deptFilter = role === 'ADMIN'
    ? (searchParams.get('department') as Department | null)
    : roleToDepartment(role)

  const tasks = await prisma.task.findMany({
    where: {
      ...(deptFilter ? { department: deptFilter } : {}),
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(priorityFilter ? { priority: priorityFilter } : {}),
    },
    include: { assignee: { select: { id: true, name: true, email: true } }, creator: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(tasks)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = CreateTaskSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { role } = session.user
  const allowedDept = roleToDepartment(role)
  if (role !== 'ADMIN' && parsed.data.department !== allowedDept) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const task = await prisma.task.create({
    data: {
      ...parsed.data,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
      creatorId: session.user.id,
    },
    include: { assignee: { select: { id: true, name: true } }, creator: { select: { id: true, name: true } } },
  })

  return NextResponse.json(task, { status: 201 })
}
