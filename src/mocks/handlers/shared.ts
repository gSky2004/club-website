/**
 * Helpers shared by the mock handlers.
 *
 * These were extracted from `assessment.ts` in Phase 5 so the instructor handlers enforce
 * exactly the same membership, ownership and curriculum rules. Duplicating them is how two
 * endpoints end up disagreeing about who may do what.
 */

import { computeCurriculumState } from '@/features/progress/lib/progress'
import { currentUser, db, nextId, persist } from '@/mocks/db'
import { hasPermission, permissionsForRoles, type Permission } from '@/lib/permissions'
import { ApiError } from '@/services/api/error'
import type { ActivityAction, ActivityEntry } from '@/types/administration'
import type { Course } from '@/types/catalogue'
import type { ItemCompletion } from '@/types/learning'
import type { AppNotification, NotificationKind } from '@/types/notification'
import type { User } from '@/types/user'

export function notFound(what: string): never {
  throw new ApiError({ status: 404, code: 'NOT_FOUND', message: `We could not find that ${what}.` })
}

export function requireMember(): User {
  const user = currentUser()
  if (!user) {
    throw new ApiError({ status: 401, code: 'UNAUTHENTICATED', message: 'Sign in to continue.' })
  }
  if (user.membershipStatus !== 'active') {
    throw new ApiError({
      status: 403,
      code: 'MEMBERSHIP_INACTIVE',
      message: 'Your membership is not active.',
    })
  }
  return user
}

/**
 * The permission check the backend must repeat (BR-017). A guard in the interface hides a
 * door; this is the one that locks it.
 */
export function requirePermission(permission: Permission): User {
  const user = requireMember()
  if (!hasPermission(permissionsForRoles(user.roles), permission)) {
    throw new ApiError({
      status: 403,
      code: 'FORBIDDEN',
      message: 'You do not have permission to do that.',
    })
  }
  return user
}

/**
 * A course may be changed by the instructor it is assigned to, or by an administrator
 * (BR-070). Instructors cannot edit each other's courses.
 */
export function requireCourseOwner(permission: Permission, courseSlug: string): Course {
  const user = requirePermission(permission)
  const course = db().courses.find((candidate) => candidate.slug === courseSlug)
  if (!course) notFound('course')

  const isAdmin = user.roles.some((role) => role === 'admin' || role === 'superadmin')
  if (!isAdmin && course.instructorId !== user.id) {
    throw new ApiError({
      status: 403,
      code: 'FORBIDDEN',
      message: 'This course is assigned to another instructor.',
    })
  }

  return course
}

/**
 * An assessment item is reachable only when the curriculum says it is open. Without this,
 * a direct URL would walk straight past the unlock rules the course page enforces (BR-026).
 * Reads and writes both go through it: submitting to a locked item is the same offence as
 * opening one (ADR-021).
 */
export function ensureUnlocked(courseSlug: string, itemId: string): void {
  const user = requireMember()
  const enrolled = db().enrolments.some(
    (enrolment) => enrolment.userId === user.id && enrolment.courseSlug === courseSlug,
  )

  if (!enrolled) {
    throw new ApiError({
      status: 403,
      code: 'FORBIDDEN',
      message: 'Enrol in this course to open this item.',
    })
  }

  const modules = computeCurriculumState({
    modules: db().modules[courseSlug] ?? [],
    completions: db().completions.filter(
      (completion) => completion.userId === user.id && completion.courseSlug === courseSlug,
    ),
  })

  const item = modules
    .flatMap((module) => module.items)
    .find((candidate) => candidate.id === itemId)

  if (item?.state === 'locked') {
    throw new ApiError({
      status: 403,
      code: 'FORBIDDEN',
      message: item.lockedReason ?? 'This item is locked until you finish the ones before it.',
    })
  }
}

/**
 * Records who did what (FR-1113). Membership, role, publication and grading actions all
 * write one: an action nobody can be asked about is not an accountable action.
 */
export function logActivity(
  actor: Pick<User, 'id' | 'fullName'>,
  action: ActivityAction,
  targetType: ActivityEntry['targetType'],
  targetId: string,
  summary: string,
): void {
  db().activityLog.push({
    id: nextId('act'),
    at: new Date().toISOString(),
    actorId: actor.id,
    actorName: actor.fullName,
    action,
    targetType,
    targetId,
    summary: `${actor.fullName} ${summary}`,
  })
}

export function notify(
  userId: string,
  kind: NotificationKind,
  title: string,
  body: string,
  link: string,
): void {
  const notification: AppNotification = {
    id: nextId('n'),
    userId,
    kind,
    title,
    body,
    link,
    createdAt: new Date().toISOString(),
    read: false,
  }
  db().notifications.push(notification)
}

export function recordCompletion(
  userId: string,
  courseSlug: string,
  itemId: string,
  type: ItemCompletion['type'],
  extra: { score?: number; passed?: boolean } = {},
): void {
  const existing = db().completions.find(
    (completion) => completion.userId === userId && completion.itemId === itemId,
  )

  if (existing) {
    // Keep the best outcome: a later failed attempt does not undo a pass (BR-045).
    if (extra.passed && existing.passed === false) {
      existing.passed = true
      existing.completedAt = new Date().toISOString()
    }
    if (extra.score !== undefined && (existing.score ?? -1) < extra.score) {
      existing.score = extra.score
    }
    return
  }

  db().completions.push({
    id: nextId('done'),
    userId,
    courseSlug,
    itemId,
    type,
    completedAt: new Date().toISOString(),
    ...(extra.score === undefined ? {} : { score: extra.score }),
    ...(extra.passed === undefined ? {} : { passed: extra.passed }),
  })
  persist()
}
