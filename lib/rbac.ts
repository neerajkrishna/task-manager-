import { Role, Department } from '@prisma/client'

export function roleToDepartment(role: Role): Department | null {
  if (role === Role.OPERATIONS) return Department.OPERATIONS
  if (role === Role.FINANCE) return Department.FINANCE
  return null
}

export function canAccessDepartment(role: Role, department: Department): boolean {
  if (role === Role.ADMIN) return true
  return roleToDepartment(role) === department
}
