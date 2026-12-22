/**
 * The permission matrix from docs/information-architecture.md §3.
 *
 * These checks shape the interface only. Every one of them is also a backend obligation
 * (BR-017, docs/api-contracts.md §6) — a guard here hides a door, it does not lock it.
 */

import type { Role } from '@/types/user'

export const permissions = [
  'public.view',
  'profile.manage.own',
  'course.view.published',
  'course.enrol',
  'lesson.complete',
  'quiz.attempt',
  'assignment.submit',
  'lab.submit',
  'challenge.submit',
  'progress.view.own',
  'certificate.view.own',
  'course.create',
  'course.edit',
  'course.publish',
  'course.delete',
  'lesson.manage',
  'quiz.manage',
  'assignment.manage',
  'lab.manage',
  'challenge.manage',
  'question-bank.manage',
  'submission.review',
  'submission.grade',
  'student.monitor',
  'announcement.course',
  'membership.approve',
  'membership.reject',
  'member.suspend',
  'member.view.all',
  'role.assign.instructor',
  'role.assign.admin',
  'instructor.assign',
  'path.manage',
  'announcement.global',
  'event.manage',
  'project.manage',
  'report.view',
  'analytics.platform',
  'activity-log.view',
  'settings.platform',
  'admin.manage',
  'permission.manage',
  'system.monitor',
] as const

export type Permission = (typeof permissions)[number]

const learnerPermissions: Permission[] = [
  'public.view',
  'profile.manage.own',
  'course.view.published',
  'course.enrol',
  'lesson.complete',
  'quiz.attempt',
  'assignment.submit',
  'lab.submit',
  'challenge.submit',
  'progress.view.own',
  'certificate.view.own',
]

const instructorPermissions: Permission[] = [
  ...learnerPermissions,
  'course.create',
  'course.edit',
  'course.publish',
  'lesson.manage',
  'quiz.manage',
  'assignment.manage',
  'lab.manage',
  'challenge.manage',
  'question-bank.manage',
  'submission.review',
  'submission.grade',
  'student.monitor',
  'announcement.course',
]

const adminPermissions: Permission[] = [
  ...instructorPermissions,
  'course.delete',
  'membership.approve',
  'membership.reject',
  'member.suspend',
  'member.view.all',
  'role.assign.instructor',
  'instructor.assign',
  'path.manage',
  'announcement.global',
  'event.manage',
  'project.manage',
  'report.view',
  'analytics.platform',
  'activity-log.view',
  'settings.platform',
]

const superAdminPermissions: Permission[] = [
  ...adminPermissions,
  'role.assign.admin',
  'admin.manage',
  'permission.manage',
  'system.monitor',
]

const byRole: Record<Role, Permission[]> = {
  student: learnerPermissions,
  instructor: instructorPermissions,
  admin: adminPermissions,
  superadmin: superAdminPermissions,
}

/** A user's effective permissions are the union of their roles' permissions (BR-010). */
export function permissionsForRoles(roles: Role[]): Permission[] {
  const set = new Set<Permission>()
  for (const role of roles) {
    for (const permission of byRole[role]) set.add(permission)
  }
  return [...set]
}

export function hasPermission(granted: string[], required: Permission): boolean {
  return granted.includes(required)
}

/** True when the user holds every one of the required permissions. */
export function hasAllPermissions(granted: string[], required: Permission[]): boolean {
  return required.every((permission) => granted.includes(permission))
}
