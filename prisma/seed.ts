import { PrismaClient, Role, Department, TaskStatus, TaskPriority } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Clear existing data
  await prisma.task.deleteMany()
  await prisma.user.deleteMany()

  const hash = async (p: string) => bcrypt.hash(p, 12)

  // Create users
  const opsUser = await prisma.user.create({
    data: {
      email: 'ops@example.com',
      name: 'Alex Operations',
      passwordHash: await hash('password123'),
      role: Role.OPERATIONS,
    },
  })

  const financeUser = await prisma.user.create({
    data: {
      email: 'finance@example.com',
      name: 'Sam Finance',
      passwordHash: await hash('password123'),
      role: Role.FINANCE,
    },
  })

  await prisma.user.create({
    data: {
      email: 'admin@example.com',
      name: 'Admin User',
      passwordHash: await hash('password123'),
      role: Role.ADMIN,
    },
  })

  // Create Operations tasks
  const opsTasks = [
    { title: 'Set up CI/CD pipeline', status: TaskStatus.DONE, priority: TaskPriority.HIGH },
    { title: 'Deploy staging environment', status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH },
    { title: 'Write runbooks', status: TaskStatus.TODO, priority: TaskPriority.MEDIUM },
    { title: 'Capacity planning Q2', status: TaskStatus.BLOCKED, priority: TaskPriority.CRITICAL },
    { title: 'Update SSL certificates', status: TaskStatus.DONE, priority: TaskPriority.HIGH },
    { title: 'Monitor server alerts', status: TaskStatus.IN_PROGRESS, priority: TaskPriority.MEDIUM },
  ]

  for (const t of opsTasks) {
    await prisma.task.create({
      data: {
        ...t,
        department: Department.OPERATIONS,
        creatorId: opsUser.id,
        assigneeId: opsUser.id,
        dueDate: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000),
      },
    })
  }

  // Create Finance tasks
  const financeTasks = [
    { title: 'Q1 budget review', status: TaskStatus.DONE, priority: TaskPriority.CRITICAL },
    { title: 'Expense reconciliation', status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH },
    { title: 'Vendor invoice processing', status: TaskStatus.TODO, priority: TaskPriority.MEDIUM },
    { title: 'Payroll audit', status: TaskStatus.BLOCKED, priority: TaskPriority.HIGH },
    { title: 'Tax filing preparation', status: TaskStatus.IN_PROGRESS, priority: TaskPriority.CRITICAL },
    { title: 'Annual report drafting', status: TaskStatus.TODO, priority: TaskPriority.LOW },
  ]

  for (const t of financeTasks) {
    await prisma.task.create({
      data: {
        ...t,
        department: Department.FINANCE,
        creatorId: financeUser.id,
        assigneeId: financeUser.id,
        dueDate: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000),
      },
    })
  }

  console.log('Seed complete.')
  console.log('Users created:')
  console.log('  ops@example.com / password123 (OPERATIONS)')
  console.log('  finance@example.com / password123 (FINANCE)')
  console.log('  admin@example.com / password123 (ADMIN)')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
