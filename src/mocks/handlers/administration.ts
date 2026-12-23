/**
 * Mock administration handlers (Phase 6).
 *
 * Three rules shape this file, and the backend must repeat all three:
 *
 *   - only an administrator changes membership, and nobody changes their own (BR-002, BR-013),
 *   - the Administrator role is a super administrator's to grant, and the last super
 *     administrator cannot be demoted or suspended (BR-011, BR-014), and
 *   - every membership, role, publication and grading action is logged with its actor
 *     (FR-1113, docs/api-contracts.md §6.15).
 *
 * Numbers reported here are counted from records at the time of the request. Nothing on an
 * administrator's screen is a stored total, because a stale total is how a dashboard starts
 * disagreeing with the thing it describes (ADR-010).
 */

import { computeCourseProgress } from '@/features/progress/lib/progress'
import { db, findUserById, nextId, persist, publishedCourses } from '@/mocks/db'
import { logActivity, notFound, notify, requirePermission } from '@/mocks/handlers/shared'
import { publishBlockersFor } from '@/mocks/handlers/instructor'
import { permissionsForRoles } from '@/lib/permissions'
import { ApiError } from '@/services/api/error'
import type {
  ActivityEntry,
  ActivityQuery,
  AdminAnnouncement,
  AdminCourseRow,
  AdminDashboardView,
  AdminPathRow,
  BulkDecision,
  CompletionPoint,
  InstructorOption,
  InstructorWorkload,
  MemberDetail,
  MemberPage,
  MemberQuery,
  MemberRow,
  MembershipRequest,
  PlatformAnalytics,
  PlatformSettings,
  ReportKind,
  ReportTable,
} from '@/types/administration'
import { reportLabel } from '@/types/administration'
import type { MembershipStatus, Role, User } from '@/types/user'
import { roleLabel } from '@/types/user'

const DAY = 86_400_000

function invalid(message: string, fieldErrors?: Record<string, string>): never {
  throw new ApiError({
    status: 422,
    code: 'VALIDATION_FAILED',
    message,
    ...(fieldErrors ? { fieldErrors } : {}),
  })
}

function daysSince(iso: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / DAY))
}

function isSuperAdmin(user: User): boolean {
  return user.roles.includes('superadmin')
}

/** The member being administered, or 404. Self-administration is refused (BR-013). */
function targetMember(actor: User, userId: string): User {
  if (userId === actor.id) {
    throw new ApiError({
      status: 403,
      code: 'FORBIDDEN',
      message: 'You cannot change your own membership or roles.',
    })
  }
  const member = findUserById(userId)
  if (!member) notFound('member')
  return member
}

function activeSuperAdmins(exceptId?: string): User[] {
  return db().users.filter(
    (user) =>
      user.roles.includes('superadmin') &&
      user.membershipStatus === 'active' &&
      user.id !== exceptId,
  )
}

function openSubmissionCount(): number {
  const open = new Set(['submitted', 'under_review'])
  return (
    db().assignmentSubmissions.filter((entry) => open.has(entry.status)).length +
    db().challengeSubmissions.filter((entry) => open.has(entry.status)).length +
    db().attempts.filter(
      (entry) => entry.status !== 'in_progress' && (entry.pendingReviewCount ?? 0) > 0,
    ).length
  )
}

function lastActiveOf(user: User): string | null {
  const fromEnrolments = db()
    .enrolments.filter((entry) => entry.userId === user.id)
    .map((entry) => entry.lastActiveAt)
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1)
  return fromEnrolments ?? user.lastActiveAt ?? null
}

function averageScoreOf(userId: string): number | null {
  const scored = db().completions.filter(
    (entry) => entry.userId === userId && entry.score !== undefined,
  )
  if (scored.length === 0) return null
  return Math.round(scored.reduce((sum, entry) => sum + (entry.score ?? 0), 0) / scored.length)
}

function progressOf(userId: string, courseSlug: string): number {
  return computeCourseProgress(courseSlug, {
    modules: db().modules[courseSlug] ?? [],
    completions: db().completions.filter(
      (entry) => entry.userId === userId && entry.courseSlug === courseSlug,
    ),
  }).overall
}

/** Enrolments and completions bucketed by month, for the trend (FR-1101). */
function completionTrend(months = 6): CompletionPoint[] {
  const points: CompletionPoint[] = []
  const now = new Date()

  for (let offset = months - 1; offset >= 0; offset -= 1) {
    const start = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    const end = new Date(now.getFullYear(), now.getMonth() - offset + 1, 1)

    const within = (iso: string) => {
      const at = new Date(iso).getTime()
      return at >= start.getTime() && at < end.getTime()
    }

    points.push({
      month: start.toLocaleDateString('en-GB', { month: 'short' }),
      enrolled: db().enrolments.filter((entry) => within(entry.enrolledAt)).length,
      completed: db().completions.filter((entry) => within(entry.completedAt)).length,
    })
  }

  return points
}

function instructorWorkload(): InstructorWorkload[] {
  const instructors = db().users.filter((user) => user.roles.includes('instructor'))
  const open = new Set(['submitted', 'under_review'])

  const rows = instructors.map((instructor) => {
    const courses = db().courses.filter((course) => course.instructorId === instructor.id)
    const slugs = new Set(courses.map((course) => course.slug))

    const students = new Set(
      db()
        .enrolments.filter((entry) => slugs.has(entry.courseSlug))
        .map((entry) => entry.userId),
    ).size

    const assignmentIds = new Set([
      ...db()
        .assignments.filter((entry) => slugs.has(entry.courseSlug))
        .map((entry) => entry.id),
      ...db()
        .labs.filter((entry) => slugs.has(entry.courseSlug))
        .map((entry) => entry.id),
    ])

    const pendingReviews =
      db().assignmentSubmissions.filter(
        (entry) => assignmentIds.has(entry.assignmentId) && open.has(entry.status),
      ).length +
      db().attempts.filter(
        (entry) =>
          slugs.has(entry.courseSlug) &&
          entry.status !== 'in_progress' &&
          (entry.pendingReviewCount ?? 0) > 0,
      ).length

    return {
      userId: instructor.id,
      fullName: instructor.fullName,
      courses: courses.length,
      students,
      pendingReviews,
      load: 0,
    }
  })

  const busiest = Math.max(1, ...rows.map((row) => row.pendingReviews))
  return rows
    .map((row) => ({ ...row, load: Math.round((row.pendingReviews / busiest) * 100) }))
    .sort((a, b) => b.pendingReviews - a.pendingReviews)
}

function requestOf(user: User): MembershipRequest {
  return {
    userId: user.id,
    fullName: user.fullName,
    email: user.email,
    registrationNumber: user.registrationNumber,
    programme: user.programme,
    yearOfStudy: user.yearOfStudy,
    interests: user.interests,
    skillLevel: user.skillLevel,
    requestedAt: user.joinedAt,
    waitingDays: daysSince(user.joinedAt),
    previouslyRejected: Boolean(user.statusReason),
  }
}

function pendingRequests(): MembershipRequest[] {
  return db()
    .users.filter((user) => user.membershipStatus === 'pending')
    .map(requestOf)
    .sort((a, b) => b.waitingDays - a.waitingDays)
}

/** Members with no recorded activity inside the configured window (FR-1101). */
function inactiveMembers(): User[] {
  const limit = db().settings.inactivityDays
  return db().users.filter((user) => {
    if (user.membershipStatus !== 'active') return false
    if (!user.roles.includes('student')) return false
    const last = lastActiveOf(user)
    return !last || daysSince(last) > limit
  })
}

// --- Dashboard -------------------------------------------------------------------

export function dashboard(): AdminDashboardView {
  requirePermission('membership.approve')

  const requests = pendingRequests()
  const courses = db().courses

  const needsHelp = db()
    .enrolments.flatMap((enrolment) => {
      const student = findUserById(enrolment.userId)
      if (!student || student.membershipStatus !== 'active') return []

      const progress = progressOf(student.id, enrolment.courseSlug)
      const failed = db().completions.some(
        (entry) =>
          entry.userId === student.id &&
          entry.courseSlug === enrolment.courseSlug &&
          entry.passed === false,
      )
      const last = enrolment.lastActiveAt ?? student.lastActiveAt ?? null
      const quiet = !last || daysSince(last) > db().settings.inactivityDays

      if (!failed && !quiet) return []

      return [
        {
          userId: student.id,
          fullName: student.fullName,
          courseTitle:
            courses.find((course) => course.slug === enrolment.courseSlug)?.title ??
            enrolment.courseSlug,
          progressPercent: progress,
          reason: failed
            ? 'Has not yet passed a mandatory assessment'
            : `No activity in ${db().settings.inactivityDays} days`,
        },
      ]
    })
    .sort((a, b) => a.progressPercent - b.progressPercent)
    .slice(0, 6)

  return {
    pendingRequests: requests.length,
    unreviewedSubmissions: openSubmissionCount(),
    inactiveMembers: inactiveMembers().length,
    activeMembers: db().users.filter((user) => user.membershipStatus === 'active').length,
    instructorCount: db().users.filter((user) => user.roles.includes('instructor')).length,
    publishedCourses: courses.filter((course) => course.status === 'published').length,
    draftCourses: courses.filter((course) => course.status === 'draft').length,
    requests: requests.slice(0, 5),
    completionTrend: completionTrend(),
    workload: instructorWorkload(),
    needsHelp,
    recentActivity: db()
      .activityLog.slice()
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, 6),
  }
}

// --- Membership ---------------------------------------------------------------------

export function membershipRequests(): MembershipRequest[] {
  requirePermission('membership.approve')
  return pendingRequests()
}

export function approveMembership(userId: string): { userId: string } {
  const actor = requirePermission('membership.approve')
  const member = targetMember(actor, userId)

  if (member.membershipStatus === 'active') invalid('That membership is already active.')
  if (member.membershipStatus === 'suspended') {
    invalid('That account is suspended. Reactivate it instead.')
  }

  member.membershipStatus = 'active'
  delete member.statusReason

  notify(
    member.id,
    'membership',
    'Your membership is approved',
    'Welcome to the club. Your learning workspace is open.',
    '/app',
  )
  logActivity(
    actor,
    'membership.approved',
    'member',
    member.id,
    `approved the membership of ${member.fullName}`,
  )
  persist()

  return { userId: member.id }
}

export function rejectMembership(userId: string, reason: string): { userId: string } {
  const actor = requirePermission('membership.reject')
  const member = targetMember(actor, userId)

  // BR-003: the applicant is told why, so a rejection without a reason is refused.
  if (!reason?.trim()) {
    invalid('A rejection needs a reason, which the applicant will read.', {
      reason: 'Required.',
    })
  }

  member.membershipStatus = 'rejected'
  member.statusReason = reason.trim()

  notify(
    member.id,
    'membership',
    'Your application was not approved',
    reason.trim(),
    '/membership/rejected',
  )
  logActivity(
    actor,
    'membership.rejected',
    'member',
    member.id,
    `rejected the application of ${member.fullName}`,
  )
  persist()

  return { userId: member.id }
}

/** Approves several at once, reporting each refusal rather than failing the whole batch. */
export function approveBulk(userIds: string[]): BulkDecision {
  const actor = requirePermission('membership.approve')
  const decision: BulkDecision = { approved: [], failed: [] }

  for (const userId of userIds ?? []) {
    try {
      approveMembership(userId)
      decision.approved.push(userId)
    } catch (error) {
      decision.failed.push({
        userId,
        reason: ApiError.is(error) ? error.message : 'Could not be approved.',
      })
    }
  }

  if (decision.approved.length > 1) {
    logActivity(
      actor,
      'membership.approved',
      'member',
      decision.approved.join(','),
      `approved ${decision.approved.length} membership requests`,
    )
    persist()
  }

  return decision
}

export function suspendMember(userId: string, reason: string): { userId: string } {
  const actor = requirePermission('member.suspend')
  const member = targetMember(actor, userId)

  if (!reason?.trim()) {
    invalid('Say why the account is being suspended; the member is told.', {
      reason: 'Required.',
    })
  }
  // BR-014: the club must always have an active super administrator.
  if (member.roles.includes('superadmin') && activeSuperAdmins(member.id).length === 0) {
    invalid('This is the last active super administrator, so the account cannot be suspended.')
  }

  member.membershipStatus = 'suspended'
  member.statusReason = reason.trim()

  notify(
    member.id,
    'membership',
    'Your account has been suspended',
    `${reason.trim()} Your work is safe and nothing has been deleted.`,
    '/membership/suspended',
  )
  logActivity(actor, 'member.suspended', 'member', member.id, `suspended ${member.fullName}`)
  persist()

  return { userId: member.id }
}

export function reactivateMember(userId: string): { userId: string } {
  const actor = requirePermission('member.suspend')
  const member = targetMember(actor, userId)

  if (member.membershipStatus !== 'suspended') invalid('That account is not suspended.')

  // BR-006: reactivation restores access and loses nothing.
  member.membershipStatus = 'active'
  delete member.statusReason

  notify(
    member.id,
    'membership',
    'Your account is active again',
    'Your courses, progress and submissions are as you left them.',
    '/app',
  )
  logActivity(actor, 'member.reactivated', 'member', member.id, `reactivated ${member.fullName}`)
  persist()

  return { userId: member.id }
}

// --- Roles ----------------------------------------------------------------------------

/** Roles this actor may grant or revoke (BR-011, BR-012). */
function assignableRoles(actor: User): Role[] {
  if (isSuperAdmin(actor)) return ['student', 'instructor', 'admin']
  return ['student', 'instructor']
}

export function setRoles(userId: string, roles: Role[]): { roles: Role[] } {
  const actor = requirePermission('role.assign.instructor')
  const member = targetMember(actor, userId)

  const next = [...new Set(roles ?? [])]
  if (next.length === 0) invalid('A member needs at least one role.', { roles: 'Choose a role.' })

  const allowed = assignableRoles(actor)
  const changed = [
    ...next.filter((role) => !member.roles.includes(role)),
    ...member.roles.filter((role) => !next.includes(role)),
  ]

  for (const role of changed) {
    if (!allowed.includes(role)) {
      throw new ApiError({
        status: 403,
        code: 'FORBIDDEN',
        message:
          role === 'superadmin'
            ? 'The super administrator role cannot be granted here.'
            : `Only a super administrator may change the ${roleLabel[role].toLowerCase()} role.`,
      })
    }
  }

  // BR-014 again: demotion must not remove the last active super administrator.
  if (
    member.roles.includes('superadmin') &&
    !next.includes('superadmin') &&
    activeSuperAdmins(member.id).length === 0
  ) {
    invalid('This is the last active super administrator, so the role cannot be removed.')
  }

  // Losing the instructor role must not leave courses without an owner.
  if (member.roles.includes('instructor') && !next.includes('instructor')) {
    const owned = db().courses.filter((course) => course.instructorId === member.id)
    if (owned.length > 0) {
      invalid(
        `${member.fullName} still teaches ${owned.length} ${owned.length === 1 ? 'course' : 'courses'}. Reassign them first.`,
      )
    }
  }

  const before = member.roles.join(', ')
  member.roles = next

  notify(
    member.id,
    'membership',
    'Your club roles changed',
    `You now hold: ${next.map((role) => roleLabel[role]).join(', ')}.`,
    '/app',
  )
  logActivity(
    actor,
    'roles.changed',
    'member',
    member.id,
    `changed the roles of ${member.fullName} from ${before} to ${next.join(', ')}`,
  )
  persist()

  return { roles: next }
}

// --- People -----------------------------------------------------------------------

function memberRow(user: User): MemberRow {
  return {
    userId: user.id,
    fullName: user.fullName,
    email: user.email,
    registrationNumber: user.registrationNumber,
    programme: user.programme,
    yearOfStudy: user.yearOfStudy,
    roles: user.roles,
    membershipStatus: user.membershipStatus,
    joinedAt: user.joinedAt,
    lastActiveAt: lastActiveOf(user),
    enrolments: db().enrolments.filter((entry) => entry.userId === user.id).length,
    averageScore: averageScoreOf(user.id),
  }
}

export function members(query: MemberQuery = {}): MemberPage {
  requirePermission('member.view.all')

  let rows = db().users.slice()

  if (query.status) rows = rows.filter((user) => user.membershipStatus === query.status)
  if (query.role) rows = rows.filter((user) => user.roles.includes(query.role as Role))
  if (query.programme) rows = rows.filter((user) => user.programme === query.programme)
  if (query.year) rows = rows.filter((user) => user.yearOfStudy === query.year)
  if (query.q) {
    const needle = query.q.trim().toLowerCase()
    rows = rows.filter(
      (user) =>
        user.fullName.toLowerCase().includes(needle) ||
        user.email.toLowerCase().includes(needle) ||
        user.registrationNumber.includes(needle),
    )
  }

  const page = Math.max(1, query.page ?? 1)
  const pageSize = Math.min(50, Math.max(5, query.pageSize ?? 20))
  const sorted = rows.sort((a, b) => a.fullName.localeCompare(b.fullName))

  return {
    rows: sorted.slice((page - 1) * pageSize, page * pageSize).map(memberRow),
    total: sorted.length,
    page,
    pageSize,
    programmes: [...new Set(db().users.map((user) => user.programme))].sort(),
  }
}

export function memberDetail(userId: string): MemberDetail {
  const actor = requirePermission('member.view.all')
  const member = findUserById(userId)
  if (!member) notFound('member')

  const enrolments = db()
    .enrolments.filter((entry) => entry.userId === userId)
    .map((entry) => ({
      courseSlug: entry.courseSlug,
      courseTitle:
        db().courses.find((course) => course.slug === entry.courseSlug)?.title ?? entry.courseSlug,
      progressPercent: progressOf(userId, entry.courseSlug),
      enrolledAt: entry.enrolledAt,
      lastActiveAt: entry.lastActiveAt ?? null,
    }))

  const submissions = db()
    .assignmentSubmissions.filter((entry) => entry.userId === userId)
    .map((entry) => {
      const assignment = db().assignments.find((candidate) => candidate.id === entry.assignmentId)
      const lab = assignment
        ? undefined
        : db().labs.find((candidate) => candidate.id === entry.assignmentId)
      const source = assignment ?? lab

      return {
        id: entry.id,
        title: source?.title ?? 'Submission',
        courseTitle: db().courses.find((course) => course.slug === source?.courseSlug)?.title ?? '',
        submittedAt: entry.submittedAt,
        status: entry.status,
        ...(entry.score === undefined ? {} : { score: entry.score }),
      }
    })
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))

  return {
    member,
    ...(member.statusReason ? { statusReason: member.statusReason } : {}),
    enrolments,
    submissions,
    averageScore: averageScoreOf(userId),
    activity: db()
      .activityLog.filter((entry) => entry.targetId === userId || entry.actorId === userId)
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, 10),
    assignableRoles: assignableRoles(actor),
  }
}

// --- Catalogue oversight ---------------------------------------------------------------

export function adminCourses(): { courses: AdminCourseRow[]; instructors: InstructorOption[] } {
  requirePermission('instructor.assign')

  const courses: AdminCourseRow[] = db()
    .courses.map((course) => ({
      slug: course.slug,
      title: course.title,
      category: course.category,
      status: course.status,
      instructorId: course.instructorId,
      instructorName: course.instructorName,
      enrolledCount: db().enrolments.filter((entry) => entry.courseSlug === course.slug).length,
      moduleCount: (db().modules[course.slug] ?? []).length,
      itemCount: (db().modules[course.slug] ?? []).reduce(
        (sum, module) => sum + module.items.length,
        0,
      ),
      updatedAt: course.updatedAt,
      publishBlockers: publishBlockersFor(course),
    }))
    .sort((a, b) => a.title.localeCompare(b.title))

  const instructors: InstructorOption[] = db()
    .users.filter((user) => user.roles.includes('instructor') && user.membershipStatus === 'active')
    .map((user) => ({
      userId: user.id,
      fullName: user.fullName,
      courses: db().courses.filter((course) => course.instructorId === user.id).length,
    }))

  return { courses, instructors }
}

export function assignInstructor(courseSlug: string, instructorId: string): { slug: string } {
  const actor = requirePermission('instructor.assign')
  const course = db().courses.find((candidate) => candidate.slug === courseSlug)
  if (!course) notFound('course')

  const instructor = findUserById(instructorId)
  if (!instructor) notFound('instructor')
  if (!instructor.roles.includes('instructor')) {
    invalid(`${instructor.fullName} does not hold the instructor role.`)
  }
  if (instructor.membershipStatus !== 'active') {
    invalid(`${instructor.fullName}'s membership is not active.`)
  }

  course.instructorId = instructor.id
  course.instructorName = instructor.fullName
  course.updatedAt = new Date().toISOString()

  notify(
    instructor.id,
    'material',
    `You now teach ${course.title}`,
    'Open the teaching workspace to review its curriculum and the work waiting on you.',
    `/teach/courses/${course.slug}`,
  )
  logActivity(
    actor,
    'instructor.assigned',
    'course',
    course.slug,
    `assigned ${instructor.fullName} to ${course.title}`,
  )
  persist()

  return { slug: course.slug }
}

/** An administrator may publish or withdraw any course (BR-070). */
export function setCoursePublication(
  courseSlug: string,
  published: boolean,
): { status: string; blockers: string[] } {
  const actor = requirePermission('course.publish')
  const course = db().courses.find((candidate) => candidate.slug === courseSlug)
  if (!course) notFound('course')

  if (published) {
    const blockers = publishBlockersFor(course)
    if (blockers.length > 0) {
      throw new ApiError({
        status: 422,
        code: 'VALIDATION_FAILED',
        message: 'This course is not ready to publish yet.',
        details: { blockers },
      })
    }
  }

  course.status = published ? 'published' : 'draft'
  course.updatedAt = new Date().toISOString()
  logActivity(
    actor,
    published ? 'course.published' : 'course.unpublished',
    'course',
    course.slug,
    `${published ? 'published' : 'moved to draft'} ${course.title}`,
  )
  persist()

  return { status: course.status, blockers: publishBlockersFor(course) }
}

export function adminPaths(): {
  paths: AdminPathRow[]
  courses: Array<{ slug: string; title: string }>
} {
  requirePermission('path.manage')

  const paths: AdminPathRow[] = db().paths.map((path) => {
    const titles = path.courseSlugs.map(
      (slug) => db().courses.find((course) => course.slug === slug)?.title ?? slug,
    )
    return {
      slug: path.slug,
      title: path.title,
      courseSlugs: path.courseSlugs,
      courseTitles: titles,
      enrolledCount: db().users.filter((user) => user.selectedPathSlug === path.slug).length,
      // A path pointing at a draft leads a learner to a locked door.
      missingCourses: path.courseSlugs.filter(
        (slug) => !publishedCourses().some((course) => course.slug === slug),
      ),
    }
  })

  return {
    paths,
    courses: db()
      .courses.map((course) => ({ slug: course.slug, title: course.title }))
      .sort((a, b) => a.title.localeCompare(b.title)),
  }
}

export function setPathCourses(pathSlug: string, courseSlugs: string[]): { slug: string } {
  const actor = requirePermission('path.manage')
  const path = db().paths.find((candidate) => candidate.slug === pathSlug)
  if (!path) notFound('learning path')

  const unknown = (courseSlugs ?? []).filter(
    (slug) => !db().courses.some((course) => course.slug === slug),
  )
  if (unknown.length > 0) invalid(`Unknown course: ${unknown.join(', ')}.`)
  if ((courseSlugs ?? []).length === 0) invalid('A path needs at least one course.')

  path.courseSlugs = courseSlugs
  logActivity(actor, 'path.changed', 'path', path.slug, `changed the courses in ${path.title}`)
  persist()

  return { slug: path.slug }
}

// --- Announcements --------------------------------------------------------------------

export function adminAnnouncements(): AdminAnnouncement[] {
  requirePermission('announcement.global')

  return db()
    .announcements.map((announcement) => ({
      id: announcement.id,
      title: announcement.title,
      body: announcement.body,
      scope: announcement.scope,
      ...(announcement.courseSlug ? { courseSlug: announcement.courseSlug } : {}),
      ...(announcement.courseSlug
        ? {
            courseTitle:
              db().courses.find((course) => course.slug === announcement.courseSlug)?.title ??
              announcement.courseSlug,
          }
        : {}),
      authorName: announcement.authorName,
      publishedAt: announcement.publishedAt,
      reach:
        announcement.scope === 'global'
          ? db().users.filter((user) => user.membershipStatus === 'active').length
          : db().enrolments.filter((entry) => entry.courseSlug === announcement.courseSlug).length,
    }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
}

export function publishGlobalAnnouncement(payload: { title: string; body: string }): {
  id: string
} {
  const actor = requirePermission('announcement.global')

  if (!payload.title?.trim()) invalid('Give the announcement a title.', { title: 'Required.' })
  if (!payload.body?.trim()) invalid('Write the announcement.', { body: 'Required.' })

  const id = nextId('an')
  db().announcements.push({
    id,
    title: payload.title.trim(),
    body: payload.body.trim(),
    scope: 'global',
    authorName: actor.fullName,
    publishedAt: new Date().toISOString(),
  })

  for (const member of db().users) {
    if (member.membershipStatus !== 'active') continue
    notify(
      member.id,
      'announcement',
      payload.title.trim(),
      payload.body.trim().slice(0, 140),
      '/app/notifications',
    )
  }

  logActivity(
    actor,
    'announcement.published',
    'announcement',
    id,
    `published "${payload.title.trim()}" to the whole club`,
  )
  persist()

  return { id }
}

export function deleteAnnouncement(id: string): { deleted: true } {
  requirePermission('announcement.global')
  db().announcements = db().announcements.filter((announcement) => announcement.id !== id)
  persist()
  return { deleted: true }
}

// --- Reports and analytics ---------------------------------------------------------------

export function report(kind: ReportKind): ReportTable {
  requirePermission('report.view')
  const generatedAt = new Date().toISOString()

  switch (kind) {
    case 'membership': {
      const rows = db().users.map((user) => [
        user.fullName,
        user.email,
        user.registrationNumber,
        user.programme,
        user.yearOfStudy,
        user.roles.join(' / '),
        user.membershipStatus,
        new Date(user.joinedAt).toISOString().slice(0, 10),
      ])
      const pending = db().users.filter((user) => user.membershipStatus === 'pending').length
      return {
        kind,
        title: reportLabel[kind],
        description: 'Every account, its roles and its membership state.',
        generatedAt,
        columns: [
          'Name',
          'Email',
          'Registration number',
          'Programme',
          'Year',
          'Roles',
          'Status',
          'Joined',
        ],
        rows,
        summary: `${rows.length} accounts, ${pending} awaiting a decision.`,
      }
    }

    case 'completion': {
      const rows = db().courses.map((course) => {
        const enrolled = db().enrolments.filter((entry) => entry.courseSlug === course.slug)
        const average =
          enrolled.length === 0
            ? 0
            : Math.round(
                enrolled.reduce((sum, entry) => sum + progressOf(entry.userId, course.slug), 0) /
                  enrolled.length,
              )
        const finished = enrolled.filter(
          (entry) => progressOf(entry.userId, course.slug) >= 100,
        ).length

        return [
          course.title,
          course.status,
          course.instructorName,
          enrolled.length,
          `${average}%`,
          finished,
        ]
      })
      return {
        kind,
        title: reportLabel[kind],
        description: 'Progress per course, computed from completion records.',
        generatedAt,
        columns: ['Course', 'Status', 'Instructor', 'Enrolled', 'Average progress', 'Completed'],
        rows,
        summary: `${rows.length} courses, ${db().enrolments.length} enrolments in total.`,
      }
    }

    case 'submissions': {
      const rows = db().assignmentSubmissions.map((submission) => {
        const assignment = db().assignments.find(
          (candidate) => candidate.id === submission.assignmentId,
        )
        const lab = assignment
          ? undefined
          : db().labs.find((candidate) => candidate.id === submission.assignmentId)
        const source = assignment ?? lab
        const student = findUserById(submission.userId)

        return [
          student?.fullName ?? 'Former member',
          source?.title ?? 'Submission',
          `v${submission.version}`,
          submission.late ? 'Late' : 'On time',
          submission.status,
          submission.score ?? '—',
          submission.reviewerName ?? '—',
        ]
      })
      const waiting = db().assignmentSubmissions.filter((entry) =>
        ['submitted', 'under_review'].includes(entry.status),
      ).length
      return {
        kind,
        title: reportLabel[kind],
        description: 'Every submission, its version and what happened to it.',
        generatedAt,
        columns: ['Student', 'Work', 'Version', 'Timing', 'Status', 'Score', 'Marked by'],
        rows,
        summary: `${rows.length} submissions, ${waiting} still waiting on a reviewer.`,
      }
    }

    case 'engagement': {
      const rows = db()
        .users.filter((user) => user.roles.includes('student'))
        .map((user) => {
          const last = lastActiveOf(user)
          return [
            user.fullName,
            user.programme,
            db().enrolments.filter((entry) => entry.userId === user.id).length,
            db().completions.filter((entry) => entry.userId === user.id).length,
            averageScoreOf(user.id) ?? '—',
            last ? `${daysSince(last)} days ago` : 'Never',
          ]
        })
      return {
        kind,
        title: reportLabel[kind],
        description: 'Who is active, who has gone quiet, and how they are scoring.',
        generatedAt,
        columns: [
          'Student',
          'Programme',
          'Enrolments',
          'Items completed',
          'Average score',
          'Last active',
        ],
        rows,
        summary: `${rows.length} students, ${inactiveMembers().length} with no recent activity.`,
      }
    }
  }
}

export function analytics(): PlatformAnalytics {
  requirePermission('analytics.platform')

  const users = db().users
  const byStatus = (status: MembershipStatus) =>
    users.filter((user) => user.membershipStatus === status).length

  const enrolments = db().enrolments
  const averageCourseProgress =
    enrolments.length === 0
      ? 0
      : Math.round(
          enrolments.reduce((sum, entry) => sum + progressOf(entry.userId, entry.courseSlug), 0) /
            enrolments.length,
        )

  const finished = db().attempts.filter((entry) => entry.status !== 'in_progress')
  const passed = finished.filter((entry) => entry.passed === true).length

  const reviewed = db().assignmentSubmissions.filter((entry) => entry.reviewedAt)
  const turnaround =
    reviewed.length === 0
      ? null
      : Math.round(
          (reviewed.reduce(
            (sum, entry) =>
              sum +
              (new Date(entry.reviewedAt ?? entry.submittedAt).getTime() -
                new Date(entry.submittedAt).getTime()),
            0,
          ) /
            reviewed.length /
            DAY) *
            10,
        ) / 10

  const programmes = [...new Set(users.map((user) => user.programme))]

  return {
    members: {
      total: users.length,
      active: byStatus('active'),
      pending: byStatus('pending'),
      suspended: byStatus('suspended'),
      rejected: byStatus('rejected'),
    },
    learning: {
      enrolments: enrolments.length,
      completions: db().completions.length,
      averageCourseProgress,
      coursesPublished: publishedCourses().length,
    },
    assessment: {
      attempts: finished.length,
      passRate: finished.length === 0 ? 0 : Math.round((passed / finished.length) * 100),
      submissions: db().assignmentSubmissions.length,
      awaitingReview: openSubmissionCount(),
      averageTurnaroundDays: turnaround,
    },
    byProgramme: programmes
      .map((programme) => {
        const cohort = users.filter((user) => user.programme === programme)
        const cohortEnrolments = enrolments.filter((entry) =>
          cohort.some((user) => user.id === entry.userId),
        )
        return {
          programme,
          members: cohort.length,
          averageProgress:
            cohortEnrolments.length === 0
              ? 0
              : Math.round(
                  cohortEnrolments.reduce(
                    (sum, entry) => sum + progressOf(entry.userId, entry.courseSlug),
                    0,
                  ) / cohortEnrolments.length,
                ),
        }
      })
      .sort((a, b) => b.members - a.members),
    completionTrend: completionTrend(),
  }
}

// --- Activity log ---------------------------------------------------------------------

export function activity(query: ActivityQuery = {}): {
  entries: ActivityEntry[]
  actors: Array<{ id: string; name: string }>
} {
  requirePermission('activity-log.view')

  let entries = db().activityLog.slice()
  if (query.action) entries = entries.filter((entry) => entry.action === query.action)
  if (query.actorId) entries = entries.filter((entry) => entry.actorId === query.actorId)
  if (query.q) {
    const needle = query.q.trim().toLowerCase()
    entries = entries.filter((entry) => entry.summary.toLowerCase().includes(needle))
  }

  const actors = [
    ...new Map(db().activityLog.map((entry) => [entry.actorId, entry.actorName])).entries(),
  ]
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name))

  return {
    entries: entries.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 200),
    actors,
  }
}

// --- Settings -----------------------------------------------------------------------------

export function settings(): PlatformSettings {
  requirePermission('settings.platform')
  return db().settings
}

export function saveSettings(payload: PlatformSettings): PlatformSettings {
  const actor = requirePermission('settings.platform')

  if (!payload.platformName?.trim()) {
    invalid('The platform needs a name.', { platformName: 'Required.' })
  }
  if (!payload.supportEmail?.includes('@')) {
    invalid('Give a support address people can write to.', {
      supportEmail: 'Enter an email address.',
    })
  }
  if (payload.inactivityDays < 7 || payload.inactivityDays > 120) {
    invalid('Choose between 7 and 120 days.', { inactivityDays: 'Between 7 and 120.' })
  }

  const before = db().settings
  db().settings = {
    platformName: payload.platformName.trim(),
    institution: payload.institution?.trim() ?? before.institution,
    tagline: payload.tagline?.trim() ?? '',
    supportEmail: payload.supportEmail.trim(),
    registrationOpen: payload.registrationOpen,
    requireApproval: payload.requireApproval,
    inactivityDays: Math.round(payload.inactivityDays),
  }

  logActivity(actor, 'settings.changed', 'platform', 'settings', 'changed the platform settings')
  persist()

  return db().settings
}

/** Administrators, for the super administrator's screen (FR-1116). */
export function administrators(): Array<{
  userId: string
  fullName: string
  email: string
  roles: Role[]
  membershipStatus: MembershipStatus
  permissions: number
  lastActiveAt: string | null
}> {
  requirePermission('admin.manage')

  return db()
    .users.filter((user) => user.roles.includes('admin') || user.roles.includes('superadmin'))
    .map((user) => ({
      userId: user.id,
      fullName: user.fullName,
      email: user.email,
      roles: user.roles,
      membershipStatus: user.membershipStatus,
      permissions: permissionsForRoles(user.roles).length,
      lastActiveAt: lastActiveOf(user),
    }))
}
