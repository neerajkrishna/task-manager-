'use client'

import Link from 'next/link'
import { signOut } from 'next-auth/react'
import { Role } from '@prisma/client'

interface Props {
  user: { name: string; email: string; role: Role }
}

const ROLE_COLORS: Record<Role, string> = {
  OPERATIONS: 'bg-orange-100 text-orange-700',
  FINANCE: 'bg-teal-100 text-teal-700',
  ADMIN: 'bg-purple-100 text-purple-700',
}

export function Navbar({ user }: Props) {
  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="font-bold text-gray-900">TaskDash</Link>
          <Link href="/dashboard/tasks" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
            Tasks
          </Link>
          <Link href="/dashboard/tasks/new" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
            Add Task
          </Link>
          {user.role === 'ADMIN' && (
            <Link href="/dashboard/admin" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              Admin
            </Link>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_COLORS[user.role]}`}>
            {user.role}
          </span>
          <span className="text-sm text-gray-600">{user.name}</span>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </nav>
  )
}
