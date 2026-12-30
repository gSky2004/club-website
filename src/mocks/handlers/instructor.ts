/**
 * Mock instructor handlers: authoring, review and monitoring (Phase 5).
 *
 * Every write here is also a backend obligation in docs/api-contracts.md §7. Two rules
 * matter most and are enforced in this file rather than on the page:
 *
 *   - a course may only be touched by the instructor it is assigned to, or an administrator
 *     (BR-070), and
 *   - a draft cannot be published until its curriculum is complete (BR-073).
 *
 * Grading recomputes the learner's progress through the same functions the learner's own
 * pages use, so a mark moves the student dashboard immediately (journey J7).
 */

import { gradeAttempt } from '@/features/assessment/lib/grading'
import {
  allManuallyMarked,
  finalPercentage,
  rubricWeight,
  rubricWeightsValid,
  scoreFromRubric,
} from '@/features/instructor/lib/marking'
import { computeCourseProgress } from '@/features/progress/lib/progress'
import { db, findUserById, nextId, persist } from '@/mocks/db'
import {
  logActivity,
  notFound,
  notify,
  recordCompletion,
  requireCourseOwner,
  requireMember,
  requirePermission,
} from '@/mocks/handlers/shared'
import { ApiError } from '@/services/api/error'
import type {
  Assignment,
  AssignmentSubmission,
  Challenge,
  Lab,
  Question,
  Quiz,
  QuizAttempt,
} from '@/types/assessment'
import { objectiveTypes, questionTypeLabel } from '@/types/assessment'
import type { Course, CourseModule, CurriculumItem } from '@/types/catalogue'
import type { ContentBlock, Lesson } from '@/types/learning'
import type {
  AttemptMarkPayload,
  AttemptQuestionReview,
  AttemptReviewView,
  AssignmentEditorView,
  BuilderModule,
  CourseAnnouncementPayload,
  CourseBuilderView,
  CourseMetaPayload,
  GradePayload,
  InstructorCourseSummary,
  InstructorDashboardView,
  ItemPayload,
  LabEditorView,
  LessonEditorView,
  QuestionBankEntry,
  QuestionBankQuery,
  QuizEditorView,
  QuizSettingsPayload,
  ReviewKind,
  ReviewQueueItem,
  ReviewQueueQuery,
  StudentMonitorRow,
  SubmissionReviewView,
} from '@/types/instructor'
import type { User } from '@/types/user'

const DAY = 86_400_000

function invalid(message: string, fieldErrors?: Record<string, string>): never {
  throw new ApiError({
    status: 422,
    code: 'VALIDATION_FAILED',
    message,
    ...(fieldErrors ? { fieldErrors } : {}),
  })
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z\d]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
}

function touch(course: Course): void {
  course.updatedAt = new Date().toISOString()
}

function daysWaiting(since: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(since).getTime()) / DAY))
}

/** Courses this user teaches. Administrators see every course (BR-070). */
function taughtCourses(user: User): Course[] {
  const isAdmin = user.roles.some((role) => role === 'admin' || role === 'superadmin')
  return db().courses.filter((course) => isAdmin || course.instructorId === user.id)
}

function modulesOf(courseSlug: string): CourseModule[] {
  return db().modules[courseSlug] ?? []
}

function itemsOf(courseSlug: string): CurriculumItem[] {
  return modulesOf(courseSlug).flatMap((module) => module.items)
}

function findItem(courseSlug: string, itemId: string) {
  for (const module of modulesOf(courseSlug)) {
    const item = module.items.find((candidate) => candidate.id === itemId)
    if (item) return { module, item }
  }
  return undefined
}

function courseTitle(slug: string | null | undefined): string {
  if (!slug) return 'Coding challenge'
  return db().courses.find((course) => course.slug === slug)?.title ?? ''
}

// --- Content presence --------------------------------------------------------

/** Whether the record behind a curriculum item exists and has something in it. */
function contentState(
  courseSlug: string,
  item: CurriculumItem,
): {
  hasContent: boolean
  warning?: string
} {
  switch (item.type) {
    case 'lesson': {
      const lesson = db().lessons.find(
        (candidate) => candidate.id === item.id && candidate.courseSlug === courseSlug,
      )
      if (!lesson) return { hasContent: false, warning: 'No lesson content written yet.' }
      if (lesson.blocks.length === 0) return { hasContent: false, warning: 'The lesson is empty.' }
      return { hasContent: true }
    }
    case 'quiz': {
      const quiz = db().quizzes.find(
        (candidate) => candidate.itemId === item.id && candidate.courseSlug === courseSlug,
      )
      if (!quiz) return { hasContent: false, warning: 'No quiz has been built yet.' }
      if (quiz.questions.length === 0)
        return { hasContent: false, warning: 'The quiz has no questions.' }
      return { hasContent: true }
    }
    case 'assignment': {
      const assignment = db().assignments.find(
        (candidate) => candidate.itemId === item.id && candidate.courseSlug === courseSlug,
      )
      if (!assignment) return { hasContent: false, warning: 'No assignment brief yet.' }
      if (assignment.rubric.length === 0) {
        return { hasContent: false, warning: 'The assignment has no marking rubric.' }
      }
      return { hasContent: true }
    }
    case 'lab': {
      const lab = db().labs.find(
        (candidate) => candidate.itemId === item.id && candidate.courseSlug === courseSlug,
      )
      if (!lab) return { hasContent: false, warning: 'No lab instructions yet.' }
      if (lab.steps.length === 0) return { hasContent: false, warning: 'The lab has no steps.' }
      return { hasContent: true }
    }
    default:
      return { hasContent: true }
  }
}

/** The publish checklist (BR-073). An empty list means the course is ready. */
export function publishBlockersFor(course: Course): string[] {
  const blockers: string[] = []
  const modules = modulesOf(course.slug)

  if (!course.summary.trim()) blockers.push('Add a course summary.')
  if (course.objectives.length === 0) blockers.push('Add at least one learning objective.')
  if (modules.length === 0) blockers.push('Add at least one module.')

  for (const module of modules) {
    if (module.items.length === 0) {
      blockers.push(`Module ${module.position}, ${module.title}, has no items.`)
      continue
    }
    for (const item of module.items) {
      const state = contentState(course.slug, item)
      if (!state.hasContent) {
        blockers.push(`${item.title}: ${state.warning ?? 'has no content.'}`)
      }
    }
  }

  if (!modules.some((module) => module.items.some((item) => item.mandatory))) {
    blockers.push('Mark at least one item mandatory, so progress can be measured.')
  }

  return blockers
}

function builderModules(courseSlug: string): BuilderModule[] {
  return modulesOf(courseSlug)
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((module) => ({
      id: module.id,
      title: module.title,
      summary: module.summary,
      position: module.position,
      items: module.items.map((item) => {
        const state = contentState(courseSlug, item)
        return {
          id: item.id,
          title: item.title,
          type: item.type,
          minutes: item.minutes,
          mandatory: item.mandatory,
          hasContent: state.hasContent,
          ...(state.warning ? { contentWarning: state.warning } : {}),
        }
      }),
    }))
}

// --- Review queue ------------------------------------------------------------

/** Submissions whose status means a human still has to look at them. */
const openSubmissionStatuses = new Set(['submitted', 'under_review'])

function assignmentQueue(courses: Set<string>): ReviewQueueItem[] {
  return db()
    .assignmentSubmissions.filter((submission) => openSubmissionStatuses.has(submission.status))
    .flatMap((submission) => {
      const assignment = db().assignments.find(
        (candidate) => candidate.id === submission.assignmentId,
      )
      const lab = assignment
        ? undefined
        : db().labs.find((candidate) => candidate.id === submission.assignmentId)
      const source = assignment ?? lab
      if (!source || !courses.has(source.courseSlug)) return []

      const student = findUserById(submission.userId)
      return [
        {
          id: submission.id,
          kind: (assignment ? 'assignment' : 'lab') as ReviewKind,
          title: source.title,
          courseSlug: source.courseSlug,
          courseTitle: courseTitle(source.courseSlug),
          studentId: submission.userId,
          studentName: student?.fullName ?? 'Former member',
          submittedAt: submission.submittedAt,
          waitingDays: daysWaiting(submission.submittedAt),
          late: submission.late,
          version: submission.version,
          resubmission: submission.version > 1,
        },
      ]
    })
}

function challengeQueue(): ReviewQueueItem[] {
  return db()
    .challengeSubmissions.filter((submission) => openSubmissionStatuses.has(submission.status))
    .flatMap((submission) => {
      const challenge = db().challenges.find((candidate) => candidate.id === submission.challengeId)
      if (!challenge) return []
      const student = findUserById(submission.userId)
      const earlier = db().challengeSubmissions.filter(
        (candidate) =>
          candidate.challengeId === submission.challengeId &&
          candidate.userId === submission.userId &&
          candidate.submittedAt < submission.submittedAt,
      ).length

      return [
        {
          id: submission.id,
          kind: 'challenge' as ReviewKind,
          title: challenge.title,
          courseSlug: null,
          courseTitle: 'Coding challenge',
          studentId: submission.userId,
          studentName: student?.fullName ?? 'Former member',
          submittedAt: submission.submittedAt,
          waitingDays: daysWaiting(submission.submittedAt),
          late: false,
          version: earlier + 1,
          resubmission: earlier > 0,
        },
      ]
    })
}

/** Attempts holding a written or code answer that no one has marked (BR-044). */
function attemptQueue(courses: Set<string>): ReviewQueueItem[] {
  return db()
    .attempts.filter(
      (attempt) =>
        attempt.status !== 'in_progress' &&
        (attempt.pendingReviewCount ?? 0) > 0 &&
        courses.has(attempt.courseSlug),
    )
    .flatMap((attempt) => {
      const quiz = db().quizzes.find((candidate) => candidate.id === attempt.quizId)
      if (!quiz) return []
      const student = findUserById(attempt.userId)
      const submittedAt = attempt.submittedAt ?? attempt.startedAt

      return [
        {
          id: attempt.id,
          kind: 'quiz' as ReviewKind,
          title: quiz.title,
          courseSlug: attempt.courseSlug,
          courseTitle: courseTitle(attempt.courseSlug),
          studentId: attempt.userId,
          studentName: student?.fullName ?? 'Former member',
          submittedAt,
          waitingDays: daysWaiting(submittedAt),
          late: false,
          version: 1,
          resubmission: false,
        },
      ]
    })
}

function buildQueue(user: User, query: ReviewQueueQuery = {}): ReviewQueueItem[] {
  const slugs = new Set(taughtCourses(user).map((course) => course.slug))
  const isAdmin = user.roles.some((role) => role === 'admin' || role === 'superadmin')

  let items = [
    ...assignmentQueue(slugs),
    ...attemptQueue(slugs),
    // Challenges are club-wide, not course-bound: any mentor may accept one (BR-064).
    ...(isAdmin || user.roles.includes('instructor') ? challengeQueue() : []),
  ]

  if (query.kind) items = items.filter((item) => item.kind === query.kind)
  if (query.courseSlug) items = items.filter((item) => item.courseSlug === query.courseSlug)
  if (query.q) {
    const needle = query.q.trim().toLowerCase()
    items = items.filter(
      (item) =>
        item.studentName.toLowerCase().includes(needle) ||
        item.title.toLowerCase().includes(needle),
    )
  }

  // Longest wait first: the queue is a promise to students, not a stack.
  return items.sort((a, b) => a.submittedAt.localeCompare(b.submittedAt))
}

// --- Student monitoring -------------------------------------------------------

function monitorRow(student: User, courseSlug: string): StudentMonitorRow {
  const completions = db().completions.filter(
    (completion) => completion.userId === student.id && completion.courseSlug === courseSlug,
  )
  const progress = computeCourseProgress(courseSlug, {
    modules: modulesOf(courseSlug),
    completions,
  })

  const scored = completions.filter((completion) => completion.score !== undefined)
  const averageScore =
    scored.length === 0
      ? null
      : Math.round(
          scored.reduce((sum, completion) => sum + (completion.score ?? 0), 0) / scored.length,
        )

  const enrolment = db().enrolments.find(
    (candidate) => candidate.userId === student.id && candidate.courseSlug === courseSlug,
  )
  const lastActiveAt = enrolment?.lastActiveAt ?? student.lastActiveAt ?? null

  const assignmentIds = new Set(
    db()
      .assignments.filter((assignment) => assignment.courseSlug === courseSlug)
      .map((assignment) => assignment.id),
  )
  const pendingSubmissions = db().assignmentSubmissions.filter(
    (submission) =>
      submission.userId === student.id &&
      assignmentIds.has(submission.assignmentId) &&
      openSubmissionStatuses.has(submission.status),
  ).length

  const quiet = lastActiveAt ? Date.now() - new Date(lastActiveAt).getTime() > 21 * DAY : true
  const failed = completions.some((completion) => completion.passed === false)

  // FR-1017: flag, with the reason, rather than colouring a row and hoping it is noticed.
  const attentionReason = failed
    ? 'Has not yet passed a mandatory assessment'
    : quiet
      ? 'No recorded activity in three weeks'
      : undefined

  return {
    userId: student.id,
    fullName: student.fullName,
    email: student.email,
    programme: student.programme,
    yearOfStudy: student.yearOfStudy,
    courseSlug,
    courseTitle: courseTitle(courseSlug),
    completedItems: progress.itemsCompleted,
    totalItems: itemsOf(courseSlug).length,
    progressPercent: progress.overall,
    averageScore,
    pendingSubmissions,
    lastActiveAt,
    needsAttention: Boolean(attentionReason),
    ...(attentionReason ? { attentionReason } : {}),
  }
}

function monitorRows(user: User, courseSlug?: string): StudentMonitorRow[] {
  const slugs = taughtCourses(user)
    .map((course) => course.slug)
    .filter((slug) => !courseSlug || slug === courseSlug)

  const rows: StudentMonitorRow[] = []
  for (const slug of slugs) {
    for (const enrolment of db().enrolments.filter((candidate) => candidate.courseSlug === slug)) {
      const student = findUserById(enrolment.userId)
      if (!student) continue
      rows.push(monitorRow(student, slug))
    }
  }

  return rows.sort((a, b) => a.progressPercent - b.progressPercent)
}

// --- Dashboard ----------------------------------------------------------------

export function dashboard(): InstructorDashboardView {
  const user = requirePermission('submission.review')
  const courses = taughtCourses(user)
  const queue = buildQueue(user)

  const summaries: InstructorCourseSummary[] = courses.map((course) => ({
    slug: course.slug,
    title: course.title,
    status: course.status,
    category: course.category,
    difficulty: course.difficulty,
    enrolledCount: db().enrolments.filter((enrolment) => enrolment.courseSlug === course.slug)
      .length,
    moduleCount: modulesOf(course.slug).length,
    itemCount: itemsOf(course.slug).length,
    pendingReviews: queue.filter((item) => item.courseSlug === course.slug).length,
    updatedAt: course.updatedAt,
  }))

  const students = new Set(
    db()
      .enrolments.filter((enrolment) =>
        courses.some((course) => course.slug === enrolment.courseSlug),
      )
      .map((enrolment) => enrolment.userId),
  )

  const weekAgo = Date.now() - 7 * DAY
  const gradedLast7Days = db().assignmentSubmissions.filter(
    (submission) =>
      submission.reviewedAt !== undefined && new Date(submission.reviewedAt).getTime() > weekAgo,
  ).length

  return {
    instructorName: user.fullName,
    courses: summaries,
    queue: queue.slice(0, 6),
    queueCount: queue.length,
    oldestWaitingDays: queue[0] ? queue[0].waitingDays : 0,
    studentCount: students.size,
    publishedCount: courses.filter((course) => course.status === 'published').length,
    draftCount: courses.filter((course) => course.status === 'draft').length,
    needsAttention: monitorRows(user)
      .filter((row) => row.needsAttention)
      .slice(0, 5),
    gradedLast7Days,
  }
}

export function myCourses(): InstructorCourseSummary[] {
  const user = requirePermission('course.edit')
  const queue = buildQueue(user)

  return taughtCourses(user)
    .map((course) => ({
      slug: course.slug,
      title: course.title,
      status: course.status,
      category: course.category,
      difficulty: course.difficulty,
      enrolledCount: db().enrolments.filter((enrolment) => enrolment.courseSlug === course.slug)
        .length,
      moduleCount: modulesOf(course.slug).length,
      itemCount: itemsOf(course.slug).length,
      pendingReviews: queue.filter((item) => item.courseSlug === course.slug).length,
      updatedAt: course.updatedAt,
    }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

// --- Course authoring -----------------------------------------------------------

export function createCourse(payload: { title: string; category: string }): { slug: string } {
  const user = requirePermission('course.create')
  const title = payload.title?.trim() ?? ''
  if (title.length < 4) invalid('Give the course a title.', { title: 'At least 4 characters.' })

  const base = slugify(title)
  let slug = base
  let suffix = 2
  while (db().courses.some((course) => course.slug === slug)) {
    slug = `${base}-${suffix++}`
  }

  const course: Course = {
    id: nextId('c'),
    slug,
    title,
    summary: '',
    category: payload.category?.trim() || 'General',
    difficulty: 'beginner',
    hours: 0,
    instructorId: user.id,
    instructorName: user.fullName,
    // A new course is always a draft: nothing reaches students until it is published.
    status: 'draft',
    prerequisiteSlugs: [],
    objectives: [],
    enrolledCount: 0,
    updatedAt: new Date().toISOString(),
  }

  db().courses.push(course)
  db().modules[slug] = []
  persist()

  return { slug }
}

export function courseBuilder(slug: string): CourseBuilderView {
  const course = requireCourseOwner('course.edit', slug)

  return {
    slug: course.slug,
    title: course.title,
    summary: course.summary,
    category: course.category,
    difficulty: course.difficulty,
    hours: course.hours,
    status: course.status,
    objectives: course.objectives,
    prerequisiteSlugs: course.prerequisiteSlugs,
    instructorName: course.instructorName,
    enrolledCount: db().enrolments.filter((enrolment) => enrolment.courseSlug === slug).length,
    updatedAt: course.updatedAt,
    modules: builderModules(slug),
    prerequisiteOptions: db()
      .courses.filter((candidate) => candidate.slug !== slug && candidate.status === 'published')
      .map((candidate) => ({ slug: candidate.slug, title: candidate.title })),
    publishBlockers: publishBlockersFor(course),
  }
}

export function updateCourseMeta(slug: string, payload: CourseMetaPayload): CourseBuilderView {
  const course = requireCourseOwner('course.edit', slug)

  if (!payload.title?.trim()) invalid('A course needs a title.', { title: 'Required.' })
  if (payload.prerequisiteSlugs?.includes(slug)) {
    invalid('A course cannot require itself.', { prerequisiteSlugs: 'Choose another course.' })
  }

  course.title = payload.title.trim()
  course.summary = payload.summary?.trim() ?? ''
  course.category = payload.category?.trim() || 'General'
  course.difficulty = payload.difficulty
  course.hours = Math.max(0, Math.round(payload.hours ?? 0))
  course.objectives = (payload.objectives ?? []).map((line) => line.trim()).filter(Boolean)
  course.prerequisiteSlugs = payload.prerequisiteSlugs ?? []
  touch(course)
  persist()

  return courseBuilder(slug)
}

export function setPublication(
  slug: string,
  published: boolean,
): { status: Course['status']; blockers: string[] } {
  const course = requireCourseOwner('course.publish', slug)
  const user = requireMember()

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
    course.status = 'published'
    touch(course)
    logActivity(user, 'course.published', 'course', course.slug, `published ${course.title}`)
    persist()

    // Everyone on a path that contains this course hears about it (FR-1205).
    for (const student of db().users) {
      if (!student.roles.includes('student') || student.membershipStatus !== 'active') continue
      notify(
        student.id,
        'course_published',
        `New course published: ${course.title}`,
        `${course.summary || 'A new course is available in the catalogue.'}`,
        `/app/catalogue/${course.slug}`,
      )
    }
    persist()
    return { status: course.status, blockers: [] }
  }

  course.status = 'draft'
  touch(course)
  logActivity(user, 'course.unpublished', 'course', course.slug, `moved ${course.title} to draft`)
  persist()
  return { status: course.status, blockers: publishBlockersFor(course) }
}

// --- Modules and items ------------------------------------------------------------

export function createModule(
  slug: string,
  payload: { title: string; summary: string },
): CourseBuilderView {
  const course = requireCourseOwner('course.edit', slug)
  if (!payload.title?.trim()) invalid('Give the module a title.', { title: 'Required.' })

  const modules = modulesOf(slug)
  modules.push({
    id: nextId('m'),
    title: payload.title.trim(),
    summary: payload.summary?.trim() ?? '',
    position: modules.length + 1,
    items: [],
  })
  db().modules[slug] = modules
  touch(course)
  persist()

  return courseBuilder(slug)
}

export function updateModule(
  slug: string,
  moduleId: string,
  payload: { title: string; summary: string },
): CourseBuilderView {
  const course = requireCourseOwner('course.edit', slug)
  const module = modulesOf(slug).find((candidate) => candidate.id === moduleId)
  if (!module) notFound('module')
  if (!payload.title?.trim()) invalid('Give the module a title.', { title: 'Required.' })

  module.title = payload.title.trim()
  module.summary = payload.summary?.trim() ?? ''
  touch(course)
  persist()

  return courseBuilder(slug)
}

export function deleteModule(slug: string, moduleId: string): CourseBuilderView {
  const course = requireCourseOwner('course.edit', slug)
  const modules = modulesOf(slug)
  const module = modules.find((candidate) => candidate.id === moduleId)
  if (!module) notFound('module')

  // Deleting content students have already worked through would erase their records.
  const touched = module.items.some((item) =>
    db().completions.some((completion) => completion.itemId === item.id),
  )
  if (touched) {
    invalid('Students have already completed items in this module, so it cannot be deleted.')
  }

  db().modules[slug] = modules
    .filter((candidate) => candidate.id !== moduleId)
    .map((candidate, index) => ({ ...candidate, position: index + 1 }))
  touch(course)
  persist()

  return courseBuilder(slug)
}

export function moveModule(
  slug: string,
  moduleId: string,
  direction: 'up' | 'down',
): CourseBuilderView {
  const course = requireCourseOwner('course.edit', slug)
  const modules = modulesOf(slug)
    .slice()
    .sort((a, b) => a.position - b.position)
  const index = modules.findIndex((candidate) => candidate.id === moduleId)
  if (index === -1) notFound('module')

  const target = direction === 'up' ? index - 1 : index + 1
  if (target < 0 || target >= modules.length) return courseBuilder(slug)

  const moving = modules[index]
  const displaced = modules[target]
  if (!moving || !displaced) return courseBuilder(slug)
  modules[index] = displaced
  modules[target] = moving

  db().modules[slug] = modules.map((module, position) => ({ ...module, position: position + 1 }))
  touch(course)
  persist()

  return courseBuilder(slug)
}

/** Creates the curriculum item and the empty record behind it, so the two never drift. */
export function createItem(
  slug: string,
  moduleId: string,
  payload: ItemPayload,
): CourseBuilderView {
  const course = requireCourseOwner('course.edit', slug)
  const module = modulesOf(slug).find((candidate) => candidate.id === moduleId)
  if (!module) notFound('module')
  if (!payload.title?.trim()) invalid('Give the item a title.', { title: 'Required.' })

  const id = nextId('i')
  const item: CurriculumItem = {
    id,
    title: payload.title.trim(),
    type: payload.type,
    minutes: Math.max(1, Math.round(payload.minutes || 10)),
    mandatory: payload.mandatory ?? true,
  }
  module.items.push(item)

  switch (payload.type) {
    case 'lesson':
      db().lessons.push({
        id,
        courseSlug: slug,
        moduleId,
        title: item.title,
        minutes: item.minutes,
        summary: '',
        blocks: [],
        resources: [],
      })
      break
    case 'quiz':
      db().quizzes.push({
        id: nextId('qz'),
        courseSlug: slug,
        itemId: id,
        title: item.title,
        instructions: '',
        timeLimitMinutes: null,
        attemptLimit: 2,
        passingScore: 70,
        questions: [],
      })
      break
    case 'assignment':
      db().assignments.push({
        id: nextId('as'),
        courseSlug: slug,
        itemId: id,
        title: item.title,
        brief: '',
        requirements: [],
        rubric: [],
        dueAt: null,
        lateAllowed: true,
        acceptedSubmissionTypes: ['repository'],
        resources: [],
        maxScore: 100,
      })
      break
    case 'lab':
      db().labs.push({
        id: nextId('lab'),
        courseSlug: slug,
        itemId: id,
        title: item.title,
        objectives: [],
        difficulty: 'beginner',
        minutes: item.minutes,
        tools: [],
        prerequisites: [],
        starterResources: [],
        steps: [],
        checklist: [],
        deliverables: [],
        acceptedSubmissionTypes: ['repository'],
      })
      break
  }

  touch(course)
  persist()
  return courseBuilder(slug)
}

export function updateItem(
  slug: string,
  itemId: string,
  payload: Partial<ItemPayload>,
): CourseBuilderView {
  const course = requireCourseOwner('course.edit', slug)
  const found = findItem(slug, itemId)
  if (!found) notFound('item')

  if (payload.title !== undefined) {
    if (!payload.title.trim()) invalid('Give the item a title.', { title: 'Required.' })
    found.item.title = payload.title.trim()

    // Keep the record behind the item in step with its name.
    const lesson = db().lessons.find((candidate) => candidate.id === itemId)
    if (lesson) lesson.title = found.item.title
    const quiz = db().quizzes.find((candidate) => candidate.itemId === itemId)
    if (quiz) quiz.title = found.item.title
    const assignment = db().assignments.find((candidate) => candidate.itemId === itemId)
    if (assignment) assignment.title = found.item.title
    const lab = db().labs.find((candidate) => candidate.itemId === itemId)
    if (lab) lab.title = found.item.title
  }
  if (payload.minutes !== undefined) {
    found.item.minutes = Math.max(1, Math.round(payload.minutes))
  }
  if (payload.mandatory !== undefined) found.item.mandatory = payload.mandatory

  touch(course)
  persist()
  return courseBuilder(slug)
}

export function deleteItem(slug: string, itemId: string): CourseBuilderView {
  const course = requireCourseOwner('course.edit', slug)
  const found = findItem(slug, itemId)
  if (!found) notFound('item')

  if (db().completions.some((completion) => completion.itemId === itemId)) {
    invalid('A student has already completed this item, so it cannot be deleted.')
  }

  found.module.items = found.module.items.filter((candidate) => candidate.id !== itemId)
  db().lessons = db().lessons.filter((lesson) => lesson.id !== itemId)
  db().quizzes = db().quizzes.filter((quiz) => quiz.itemId !== itemId)
  db().assignments = db().assignments.filter((assignment) => assignment.itemId !== itemId)
  db().labs = db().labs.filter((lab) => lab.itemId !== itemId)

  touch(course)
  persist()
  return courseBuilder(slug)
}

export function moveItem(
  slug: string,
  itemId: string,
  direction: 'up' | 'down',
): CourseBuilderView {
  const course = requireCourseOwner('course.edit', slug)
  const found = findItem(slug, itemId)
  if (!found) notFound('item')

  const items = found.module.items
  const index = items.findIndex((candidate) => candidate.id === itemId)
  const target = direction === 'up' ? index - 1 : index + 1
  if (target < 0 || target >= items.length) return courseBuilder(slug)

  const moving = items[index]
  const displaced = items[target]
  if (!moving || !displaced) return courseBuilder(slug)
  items[index] = displaced
  items[target] = moving

  touch(course)
  persist()
  return courseBuilder(slug)
}

// --- Lesson content ---------------------------------------------------------------

export function lessonEditor(slug: string, itemId: string): LessonEditorView {
  const course = requireCourseOwner('lesson.manage', slug)
  const lesson = db().lessons.find(
    (candidate) => candidate.id === itemId && candidate.courseSlug === slug,
  )
  if (!lesson) notFound('lesson')

  return { courseSlug: slug, courseTitle: course.title, itemId, lesson }
}

export function saveLesson(
  slug: string,
  itemId: string,
  payload: { summary: string; blocks: ContentBlock[]; resources: Lesson['resources'] },
): LessonEditorView {
  const course = requireCourseOwner('lesson.manage', slug)
  const lesson = db().lessons.find(
    (candidate) => candidate.id === itemId && candidate.courseSlug === slug,
  )
  if (!lesson) notFound('lesson')

  lesson.summary = payload.summary?.trim() ?? ''
  lesson.blocks = payload.blocks ?? []
  lesson.resources = payload.resources ?? []
  touch(course)
  persist()

  // Students enrolled in a published course hear about new material (FR-1205).
  if (course.status === 'published') {
    for (const enrolment of db().enrolments.filter((candidate) => candidate.courseSlug === slug)) {
      notify(
        enrolment.userId,
        'material',
        `Updated lesson: ${lesson.title}`,
        `${course.title} has new material.`,
        `/learn/${slug}/lesson/${itemId}`,
      )
    }
    persist()
  }

  return { courseSlug: slug, courseTitle: course.title, itemId, lesson }
}

// --- Quiz authoring -----------------------------------------------------------------

function quizOf(slug: string, itemId: string): Quiz {
  const quiz = db().quizzes.find(
    (candidate) => candidate.itemId === itemId && candidate.courseSlug === slug,
  )
  if (!quiz) notFound('quiz')
  return quiz
}

function lessonOptions(slug: string) {
  return itemsOf(slug)
    .filter((item) => item.type === 'lesson')
    .map((item) => ({ itemId: item.id, title: item.title }))
}

export function quizEditor(slug: string, itemId: string): QuizEditorView {
  const course = requireCourseOwner('quiz.manage', slug)
  return {
    courseSlug: slug,
    courseTitle: course.title,
    itemId,
    quiz: quizOf(slug, itemId),
    lessonOptions: lessonOptions(slug),
  }
}

export function saveQuizSettings(
  slug: string,
  itemId: string,
  payload: QuizSettingsPayload,
): QuizEditorView {
  const course = requireCourseOwner('quiz.manage', slug)
  const quiz = quizOf(slug, itemId)

  if (payload.passingScore < 0 || payload.passingScore > 100) {
    invalid('The pass mark is a percentage.', { passingScore: 'Between 0 and 100.' })
  }
  if (payload.attemptLimit < 1) {
    invalid('Allow at least one attempt.', { attemptLimit: 'At least 1.' })
  }

  quiz.title = payload.title?.trim() || quiz.title
  quiz.instructions = payload.instructions?.trim() ?? ''
  quiz.timeLimitMinutes =
    payload.timeLimitMinutes && payload.timeLimitMinutes > 0 ? payload.timeLimitMinutes : null
  quiz.attemptLimit = payload.attemptLimit
  quiz.passingScore = payload.passingScore
  touch(course)
  persist()

  return quizEditor(slug, itemId)
}

/** Rejects a question the grader could not mark or a learner could not answer (BR-048). */
function validateQuestion(question: Question): void {
  if (!question.prompt?.trim()) invalid('A question needs a prompt.', { prompt: 'Required.' })
  if (!question.marks || question.marks < 1)
    invalid('Marks must be at least 1.', { marks: 'At least 1.' })

  switch (question.type) {
    case 'multiple_choice':
      if (question.options.length < 2) invalid('Offer at least two options.')
      if (!question.options.some((option) => option.id === question.correctOptionId)) {
        invalid('Choose which option is correct.')
      }
      break
    case 'multiple_select':
      if (question.options.length < 2) invalid('Offer at least two options.')
      if (question.correctOptionIds.length === 0) invalid('Choose at least one correct option.')
      break
    case 'fill_blank':
      if (question.acceptedAnswers.filter(Boolean).length === 0) {
        invalid('Give at least one accepted answer.')
      }
      break
    case 'short_answer':
    case 'code':
      if (!question.modelAnswer?.trim()) {
        invalid('Write a model answer, so whoever marks this has something to mark against.')
      }
      break
    case 'matching':
      if (question.pairs.length < 2) invalid('A matching question needs at least two pairs.')
      break
  }
}

export function saveQuestion(slug: string, itemId: string, question: Question): QuizEditorView {
  const course = requireCourseOwner('quiz.manage', slug)
  const quiz = quizOf(slug, itemId)
  validateQuestion(question)

  const index = quiz.questions.findIndex((candidate) => candidate.id === question.id)
  if (index === -1) quiz.questions.push({ ...question, id: question.id || nextId('q') })
  else quiz.questions[index] = question

  touch(course)
  persist()
  return quizEditor(slug, itemId)
}

export function deleteQuestion(slug: string, itemId: string, questionId: string): QuizEditorView {
  const course = requireCourseOwner('quiz.manage', slug)
  const quiz = quizOf(slug, itemId)
  quiz.questions = quiz.questions.filter((question) => question.id !== questionId)
  touch(course)
  persist()
  return quizEditor(slug, itemId)
}

export function moveQuestion(
  slug: string,
  itemId: string,
  questionId: string,
  direction: 'up' | 'down',
): QuizEditorView {
  requireCourseOwner('quiz.manage', slug)
  const quiz = quizOf(slug, itemId)
  const index = quiz.questions.findIndex((question) => question.id === questionId)
  const target = direction === 'up' ? index - 1 : index + 1
  if (index === -1 || target < 0 || target >= quiz.questions.length) {
    return quizEditor(slug, itemId)
  }

  const moving = quiz.questions[index]
  const displaced = quiz.questions[target]
  if (!moving || !displaced) return quizEditor(slug, itemId)
  quiz.questions[index] = displaced
  quiz.questions[target] = moving
  persist()

  return quizEditor(slug, itemId)
}

// --- Question bank ----------------------------------------------------------------

export function listQuestionBank(query: QuestionBankQuery = {}): QuestionBankEntry[] {
  requirePermission('question-bank.manage')
  let entries = db().questionBank.slice()

  if (query.type) entries = entries.filter((entry) => entry.question.type === query.type)
  if (query.courseSlug) entries = entries.filter((entry) => entry.courseSlug === query.courseSlug)
  if (query.q) {
    const needle = query.q.trim().toLowerCase()
    entries = entries.filter(
      (entry) =>
        entry.question.prompt.toLowerCase().includes(needle) ||
        entry.tags.some((tag) => tag.toLowerCase().includes(needle)),
    )
  }

  return entries
    .map((entry) => ({ ...entry, courseTitle: courseTitle(entry.courseSlug) }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Saves a copy into the bank. Later edits to the quiz do not change the banked copy. */
export function addToQuestionBank(payload: {
  courseSlug: string
  question: Question
  tags: string[]
}): QuestionBankEntry {
  const user = requirePermission('question-bank.manage')
  validateQuestion(payload.question)

  const entry: QuestionBankEntry = {
    id: nextId('qb'),
    courseSlug: payload.courseSlug,
    courseTitle: courseTitle(payload.courseSlug),
    authorId: user.id,
    authorName: user.fullName,
    tags: (payload.tags ?? []).map((tag) => tag.trim()).filter(Boolean),
    createdAt: new Date().toISOString(),
    question: structuredClone(payload.question),
    usedInQuizIds: [],
  }

  db().questionBank.push(entry)
  persist()
  return entry
}

export function deleteBankEntry(entryId: string): { deleted: true } {
  requirePermission('question-bank.manage')
  db().questionBank = db().questionBank.filter((entry) => entry.id !== entryId)
  persist()
  return { deleted: true }
}

/**
 * Copies a banked question into a quiz (ADR-024). A copy, not a reference: editing the
 * quiz later must never rewrite an attempt a student has already sat.
 */
export function importFromBank(slug: string, itemId: string, entryId: string): QuizEditorView {
  const course = requireCourseOwner('quiz.manage', slug)
  const quiz = quizOf(slug, itemId)
  const entry = db().questionBank.find((candidate) => candidate.id === entryId)
  if (!entry) notFound('question')

  const copy = structuredClone(entry.question)
  copy.id = nextId('q')
  quiz.questions.push(copy)
  entry.usedInQuizIds = [...new Set([...entry.usedInQuizIds, quiz.id])]

  touch(course)
  persist()
  return quizEditor(slug, itemId)
}

// --- Assignment and lab authoring ------------------------------------------------

export function assignmentEditor(slug: string, itemId: string): AssignmentEditorView {
  const course = requireCourseOwner('assignment.manage', slug)
  const assignment = db().assignments.find(
    (candidate) => candidate.itemId === itemId && candidate.courseSlug === slug,
  )
  if (!assignment) notFound('assignment')
  return { courseSlug: slug, courseTitle: course.title, itemId, assignment }
}

export function saveAssignment(
  slug: string,
  itemId: string,
  payload: Omit<Assignment, 'id' | 'courseSlug' | 'itemId'>,
): AssignmentEditorView {
  const course = requireCourseOwner('assignment.manage', slug)
  const assignment = db().assignments.find(
    (candidate) => candidate.itemId === itemId && candidate.courseSlug === slug,
  )
  if (!assignment) notFound('assignment')

  if (!payload.brief?.trim()) invalid('Write the brief.', { brief: 'Required.' })
  if (payload.acceptedSubmissionTypes.length === 0) {
    invalid('Choose at least one way to submit.', { acceptedSubmissionTypes: 'Required.' })
  }

  const rubric = (payload.rubric ?? []).filter((criterion) => criterion.title.trim())
  const weight = rubricWeight(rubric)
  // BR-055: the rubric is the mark scheme; weights that do not total 100 cannot be applied.
  if (!rubricWeightsValid(rubric)) {
    invalid(`Rubric weights total ${weight}%. They must total 100%.`, {
      rubric: 'Weights must total 100%.',
    })
  }

  assignment.title = payload.title?.trim() || assignment.title
  assignment.brief = payload.brief.trim()
  assignment.requirements = (payload.requirements ?? []).map((line) => line.trim()).filter(Boolean)
  assignment.rubric = rubric
  assignment.dueAt = payload.dueAt
  assignment.lateAllowed = payload.lateAllowed
  assignment.acceptedSubmissionTypes = payload.acceptedSubmissionTypes
  assignment.resources = payload.resources ?? []
  assignment.maxScore = Math.max(1, Math.round(payload.maxScore || 100))

  if (payload.dueAt) db().dueDates[itemId] = payload.dueAt
  else delete db().dueDates[itemId]

  touch(course)
  persist()

  if (course.status === 'published') {
    for (const enrolment of db().enrolments.filter((candidate) => candidate.courseSlug === slug)) {
      notify(
        enrolment.userId,
        'assignment',
        `Assignment updated: ${assignment.title}`,
        payload.dueAt ? 'Check the new brief and deadline.' : 'Check the new brief.',
        `/learn/${slug}/assignment/${itemId}`,
      )
    }
    persist()
  }

  return { courseSlug: slug, courseTitle: course.title, itemId, assignment }
}

export function labEditor(slug: string, itemId: string): LabEditorView {
  const course = requireCourseOwner('lab.manage', slug)
  const lab = db().labs.find(
    (candidate) => candidate.itemId === itemId && candidate.courseSlug === slug,
  )
  if (!lab) notFound('lab')
  return { courseSlug: slug, courseTitle: course.title, itemId, lab }
}

export function saveLab(
  slug: string,
  itemId: string,
  payload: Omit<Lab, 'id' | 'courseSlug' | 'itemId'>,
): LabEditorView {
  const course = requireCourseOwner('lab.manage', slug)
  const lab = db().labs.find(
    (candidate) => candidate.itemId === itemId && candidate.courseSlug === slug,
  )
  if (!lab) notFound('lab')

  const steps = (payload.steps ?? []).filter((step) => step.title.trim())
  if (steps.length === 0) invalid('A lab needs at least one step.', { steps: 'Add a step.' })
  if (steps.some((step) => !step.expected.trim())) {
    invalid('Every step needs an expected result, so a learner can tell it worked.')
  }

  lab.title = payload.title?.trim() || lab.title
  lab.objectives = (payload.objectives ?? []).map((line) => line.trim()).filter(Boolean)
  lab.difficulty = payload.difficulty
  lab.minutes = Math.max(5, Math.round(payload.minutes || 30))
  lab.tools = (payload.tools ?? []).map((tool) => tool.trim()).filter(Boolean)
  lab.prerequisites = (payload.prerequisites ?? []).map((line) => line.trim()).filter(Boolean)
  lab.starterResources = payload.starterResources ?? []
  lab.steps = steps
  lab.checklist = (payload.checklist ?? []).filter((entry) => entry.text.trim())
  lab.deliverables = (payload.deliverables ?? []).map((line) => line.trim()).filter(Boolean)
  lab.acceptedSubmissionTypes = payload.acceptedSubmissionTypes

  touch(course)
  persist()
  return { courseSlug: slug, courseTitle: course.title, itemId, lab }
}

// --- Challenge authoring ------------------------------------------------------------

export function authoredChallenges(): Challenge[] {
  requirePermission('challenge.manage')
  return db().challenges.slice()
}

export function saveChallenge(payload: Challenge): { slug: string } {
  requirePermission('challenge.manage')

  if (!payload.title?.trim()) invalid('Give the challenge a title.', { title: 'Required.' })
  if (!payload.description?.trim()) invalid('Describe the challenge.', { description: 'Required.' })
  if (payload.acceptedSubmissionTypes.length === 0) {
    invalid('Choose at least one way to submit.', { acceptedSubmissionTypes: 'Required.' })
  }

  const existing = db().challenges.find((candidate) => candidate.id === payload.id)

  if (existing) {
    Object.assign(existing, {
      ...payload,
      slug: existing.slug,
      title: payload.title.trim(),
      description: payload.description.trim(),
    })
    persist()
    return { slug: existing.slug }
  }

  const base = slugify(payload.title)
  let slug = base
  let suffix = 2
  while (db().challenges.some((candidate) => candidate.slug === slug)) slug = `${base}-${suffix++}`

  const challenge: Challenge = {
    ...payload,
    id: nextId('ch'),
    slug,
    title: payload.title.trim(),
    description: payload.description.trim(),
  }
  db().challenges.push(challenge)
  persist()

  for (const student of db().users) {
    if (!student.roles.includes('student') || student.membershipStatus !== 'active') continue
    notify(
      student.id,
      'challenge',
      `New challenge: ${challenge.title}`,
      `${challenge.summary || 'A new coding challenge is open.'}`,
      `/app/challenges/${challenge.slug}`,
    )
  }
  persist()

  return { slug }
}

// --- Review and grading -----------------------------------------------------------

export function reviewQueue(query: ReviewQueueQuery = {}): {
  items: ReviewQueueItem[]
  courses: Array<{ slug: string; title: string }>
} {
  const user = requirePermission('submission.review')
  return {
    items: buildQueue(user, query),
    courses: taughtCourses(user).map((course) => ({ slug: course.slug, title: course.title })),
  }
}

function assignmentSubmissionSource(submission: AssignmentSubmission): {
  kind: ReviewKind
  source: Assignment | Lab
} {
  const assignment = db().assignments.find((candidate) => candidate.id === submission.assignmentId)
  if (assignment) return { kind: 'assignment', source: assignment }

  const lab = db().labs.find((candidate) => candidate.id === submission.assignmentId)
  if (lab) return { kind: 'lab', source: lab }

  return notFound('assignment')
}

export function submissionReview(submissionId: string): SubmissionReviewView {
  const user = requirePermission('submission.review')

  const assignmentSubmission = db().assignmentSubmissions.find(
    (candidate) => candidate.id === submissionId,
  )

  if (assignmentSubmission) {
    const { kind, source } = assignmentSubmissionSource(assignmentSubmission)
    requireCourseOwner('submission.review', source.courseSlug)

    const student = findUserById(assignmentSubmission.userId)
    if (!student) notFound('student')

    const history = db()
      .assignmentSubmissions.filter(
        (candidate) =>
          candidate.assignmentId === assignmentSubmission.assignmentId &&
          candidate.userId === assignmentSubmission.userId,
      )
      .sort((a, b) => b.version - a.version)

    const isAssignment = kind === 'assignment'
    const assignment = isAssignment ? (source as Assignment) : undefined
    const lab = isAssignment ? undefined : (source as Lab)

    return {
      kind,
      submissionId,
      title: source.title,
      courseSlug: source.courseSlug,
      courseTitle: courseTitle(source.courseSlug),
      brief: assignment?.brief ?? lab?.objectives.join(' ') ?? '',
      requirements: assignment?.requirements ?? lab?.deliverables ?? [],
      rubric: assignment?.rubric ?? [],
      maxScore: assignment?.maxScore ?? 100,
      acceptedSubmissionTypes: source.acceptedSubmissionTypes,
      student: {
        id: student.id,
        fullName: student.fullName,
        programme: student.programme,
        yearOfStudy: student.yearOfStudy,
        email: student.email,
      },
      submission: assignmentSubmission,
      history,
    }
  }

  const challengeSubmission = db().challengeSubmissions.find(
    (candidate) => candidate.id === submissionId,
  )
  if (!challengeSubmission) notFound('submission')

  const challenge = db().challenges.find(
    (candidate) => candidate.id === challengeSubmission.challengeId,
  )
  if (!challenge) notFound('challenge')

  const student = findUserById(challengeSubmission.userId)
  if (!student) notFound('student')
  void user

  return {
    kind: 'challenge',
    submissionId,
    title: challenge.title,
    courseSlug: null,
    courseTitle: 'Coding challenge',
    brief: challenge.description,
    requirements: challenge.requirements,
    rubric: [],
    maxScore: challenge.experiencePoints,
    acceptedSubmissionTypes: challenge.acceptedSubmissionTypes,
    student: {
      id: student.id,
      fullName: student.fullName,
      programme: student.programme,
      yearOfStudy: student.yearOfStudy,
      email: student.email,
    },
    submission: challengeSubmission,
    history: db()
      .challengeSubmissions.filter(
        (candidate) =>
          candidate.challengeId === challengeSubmission.challengeId &&
          candidate.userId === challengeSubmission.userId,
      )
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
  }
}

/** Bounds a direct score, or derives one from the rubric (BR-055). */
function scoreFor(
  payload: GradePayload,
  rubric: Assignment['rubric'],
  maxScore: number,
): number | undefined {
  if (payload.score !== undefined) return Math.max(0, Math.min(maxScore, payload.score))
  if (!payload.rubricScores || rubric.length === 0) return undefined
  return scoreFromRubric(rubric, payload.rubricScores, maxScore)
}

export function gradeSubmission(submissionId: string, payload: GradePayload): SubmissionReviewView {
  const reviewer = requirePermission('submission.grade')
  if (!payload.feedback?.trim()) {
    // BR-057: a mark without feedback tells a student nothing they can use.
    invalid('Write feedback for the student.', { feedback: 'Required.' })
  }

  const now = new Date().toISOString()
  const assignmentSubmission = db().assignmentSubmissions.find(
    (candidate) => candidate.id === submissionId,
  )

  if (assignmentSubmission) {
    const { kind, source } = assignmentSubmissionSource(assignmentSubmission)
    requireCourseOwner('submission.grade', source.courseSlug)

    if (assignmentSubmission.status === 'graded' || assignmentSubmission.status === 'approved') {
      invalid('This version has already been marked.')
    }

    const assignment = kind === 'assignment' ? (source as Assignment) : undefined
    const score = scoreFor(payload, assignment?.rubric ?? [], assignment?.maxScore ?? 100)

    assignmentSubmission.status = payload.decision
    assignmentSubmission.feedback = payload.feedback.trim()
    assignmentSubmission.reviewerName = reviewer.fullName
    assignmentSubmission.reviewedAt = now
    if (payload.rubricScores) assignmentSubmission.rubricScores = payload.rubricScores
    if (score !== undefined && payload.decision !== 'changes_requested') {
      assignmentSubmission.score = score
    }

    // An accepted piece of work counts towards progress; changes requested do not (BR-056).
    if (payload.decision !== 'changes_requested') {
      recordCompletion(
        assignmentSubmission.userId,
        source.courseSlug,
        source.itemId,
        kind === 'assignment' ? 'assignment' : 'lab',
        score === undefined ? {} : { score, passed: true },
      )
    }

    notify(
      assignmentSubmission.userId,
      payload.decision === 'changes_requested' ? 'feedback' : 'graded',
      payload.decision === 'changes_requested'
        ? `Changes requested: ${source.title}`
        : `Marked: ${source.title}`,
      payload.decision === 'changes_requested'
        ? 'Your instructor has asked for changes. Your earlier version is still available.'
        : score === undefined
          ? 'Your instructor has reviewed your work.'
          : `You scored ${score} out of ${assignment?.maxScore ?? 100}.`,
      kind === 'assignment'
        ? `/learn/${source.courseSlug}/assignment/${source.itemId}`
        : `/learn/${source.courseSlug}/lab/${source.itemId}`,
    )

    logActivity(
      reviewer,
      'submission.graded',
      'submission',
      submissionId,
      payload.decision === 'changes_requested'
        ? `requested changes on ${source.title} for ${findUserById(assignmentSubmission.userId)?.fullName ?? 'a member'}`
        : `marked ${source.title} for ${findUserById(assignmentSubmission.userId)?.fullName ?? 'a member'}`,
    )
    persist()
    return submissionReview(submissionId)
  }

  const challengeSubmission = db().challengeSubmissions.find(
    (candidate) => candidate.id === submissionId,
  )
  if (!challengeSubmission) notFound('submission')

  const challenge = db().challenges.find(
    (candidate) => candidate.id === challengeSubmission.challengeId,
  )
  if (!challenge) notFound('challenge')

  challengeSubmission.status =
    payload.decision === 'changes_requested' ? 'changes_requested' : 'accepted'
  challengeSubmission.feedback = payload.feedback.trim()
  challengeSubmission.reviewerName = reviewer.fullName
  challengeSubmission.reviewedAt = now

  if (challengeSubmission.status === 'accepted') {
    // BR-064: experience points are awarded once per challenge, however many submissions.
    const alreadyAwarded = db().challengeSubmissions.some(
      (candidate) =>
        candidate.challengeId === challengeSubmission.challengeId &&
        candidate.userId === challengeSubmission.userId &&
        candidate.id !== challengeSubmission.id &&
        (candidate.experienceAwarded ?? 0) > 0,
    )
    challengeSubmission.experienceAwarded = alreadyAwarded ? 0 : challenge.experiencePoints
  }

  notify(
    challengeSubmission.userId,
    challengeSubmission.status === 'accepted' ? 'graded' : 'feedback',
    challengeSubmission.status === 'accepted'
      ? `Challenge accepted: ${challenge.title}`
      : `Changes requested: ${challenge.title}`,
    challengeSubmission.status === 'accepted'
      ? `${challengeSubmission.experienceAwarded ?? 0} experience points awarded.`
      : 'Your mentor has asked for changes.',
    `/app/challenges/${challenge.slug}`,
  )

  persist()
  return submissionReview(submissionId)
}

// --- Marking written and code answers -------------------------------------------

function attemptOf(attemptId: string): QuizAttempt {
  const attempt = db().attempts.find((candidate) => candidate.id === attemptId)
  if (!attempt) notFound('attempt')
  return attempt
}

export function attemptReview(attemptId: string): AttemptReviewView {
  requirePermission('submission.review')
  const attempt = attemptOf(attemptId)
  requireCourseOwner('submission.review', attempt.courseSlug)

  const quiz = db().quizzes.find((candidate) => candidate.id === attempt.quizId)
  if (!quiz) notFound('quiz')
  const student = findUserById(attempt.userId)
  if (!student) notFound('student')

  const grade = gradeAttempt(quiz, attempt.answers, attempt.status)
  const manual = quiz.questions.filter((question) => !objectiveTypes.includes(question.type))

  const questions: AttemptQuestionReview[] = manual.map((question) => {
    const answer = attempt.answers[question.id]
    const result = grade.results.find((entry) => entry.questionId === question.id)
    const awarded = attempt.manualMarks?.[question.id]?.awarded

    return {
      questionId: question.id,
      type: question.type,
      prompt: question.prompt,
      marks: question.marks,
      awarded: awarded ?? 0,
      answer: answer?.kind === 'text' ? answer.value : (result?.yourAnswer ?? 'Not answered'),
      modelAnswer:
        question.type === 'short_answer' || question.type === 'code' ? question.modelAnswer : '',
      ...(question.type === 'short_answer' ? { guidance: question.guidance } : {}),
      ...(question.type === 'code' ? { language: question.language } : {}),
      marked: awarded !== undefined,
    }
  })

  const objectiveMarks = quiz.questions
    .filter((question) => objectiveTypes.includes(question.type))
    .reduce((sum, question) => sum + question.marks, 0)

  const allMarked = questions.every((question) => question.marked)
  const manualAwarded = questions.reduce((sum, question) => sum + question.awarded, 0)

  return {
    attemptId,
    quizTitle: quiz.title,
    courseSlug: attempt.courseSlug,
    courseTitle: courseTitle(attempt.courseSlug),
    itemId: attempt.itemId,
    student: { id: student.id, fullName: student.fullName, programme: student.programme },
    submittedAt: attempt.submittedAt ?? attempt.startedAt,
    objectiveAwarded: grade.provisionalScore,
    objectiveMarks,
    totalMarks: grade.totalMarks,
    passingScore: quiz.passingScore,
    finalPercentage:
      allMarked && questions.length > 0
        ? finalPercentage(grade.provisionalScore, manualAwarded, grade.totalMarks)
        : null,
    questions,
  }
}

/**
 * Records a human's marks and settles the attempt (ADR-025). The final score is the
 * machine's marks plus these, over the whole paper — not the provisional percentage the
 * student saw, which deliberately excluded what no one had marked.
 */
export function markAttempt(attemptId: string, payload: AttemptMarkPayload): AttemptReviewView {
  const reviewer = requirePermission('submission.grade')
  const attempt = attemptOf(attemptId)
  requireCourseOwner('submission.grade', attempt.courseSlug)

  if (!payload.feedback?.trim()) {
    invalid('Write feedback for the student.', { feedback: 'Required.' })
  }

  const quiz = db().quizzes.find((candidate) => candidate.id === attempt.quizId)
  if (!quiz) notFound('quiz')

  const marks = attempt.manualMarks ?? {}
  for (const entry of payload.marks ?? []) {
    const question = quiz.questions.find((candidate) => candidate.id === entry.questionId)
    if (!question) continue
    if (entry.awarded < 0 || entry.awarded > question.marks) {
      invalid(`A mark must be between 0 and ${question.marks}.`, {
        [entry.questionId]: `0 to ${question.marks}.`,
      })
    }
    marks[entry.questionId] = {
      awarded: entry.awarded,
      ...(entry.comment?.trim() ? { comment: entry.comment.trim() } : {}),
    }
  }
  attempt.manualMarks = marks

  const grade = gradeAttempt(quiz, attempt.answers, attempt.status)
  const manualQuestions = quiz.questions.filter(
    (question) => !objectiveTypes.includes(question.type),
  )
  const allMarked = allManuallyMarked(
    manualQuestions.map((question) => question.id),
    marks,
  )

  if (allMarked) {
    const manualAwarded = manualQuestions.reduce(
      (sum, question) => sum + (marks[question.id]?.awarded ?? 0),
      0,
    )
    const finalScore = grade.provisionalScore + manualAwarded
    const percentage = finalPercentage(grade.provisionalScore, manualAwarded, grade.totalMarks)

    attempt.provisionalScore = Math.round(finalScore * 100) / 100
    attempt.pendingReviewCount = 0
    attempt.passed = percentage >= quiz.passingScore
    attempt.reviewerName = reviewer.fullName
    attempt.reviewedAt = new Date().toISOString()
    attempt.reviewFeedback = payload.feedback.trim()

    if (attempt.passed) {
      recordCompletion(attempt.userId, attempt.courseSlug, attempt.itemId, 'quiz', {
        score: percentage,
        passed: true,
      })
    }

    logActivity(
      reviewer,
      'attempt.marked',
      'attempt',
      attempt.id,
      `marked ${quiz.title} for ${findUserById(attempt.userId)?.fullName ?? 'a member'}`,
    )
    notify(
      attempt.userId,
      'graded',
      `Marking complete: ${quiz.title}`,
      `${percentage}% against a pass mark of ${quiz.passingScore}%.`,
      `/learn/${attempt.courseSlug}/quiz/${attempt.itemId}/result/${attempt.id}`,
    )
  }

  persist()
  return attemptReview(attemptId)
}

// --- Students and announcements ---------------------------------------------------

export function students(courseSlug?: string): {
  rows: StudentMonitorRow[]
  courses: Array<{ slug: string; title: string }>
} {
  const user = requirePermission('student.monitor')
  return {
    rows: monitorRows(user, courseSlug),
    courses: taughtCourses(user).map((course) => ({ slug: course.slug, title: course.title })),
  }
}

export function courseAnnouncements(): {
  announcements: Array<{
    id: string
    title: string
    body: string
    courseSlug?: string
    publishedAt: string
    authorName: string
  }>
  courses: Array<{ slug: string; title: string }>
} {
  const user = requirePermission('announcement.course')
  const slugs = new Set(taughtCourses(user).map((course) => course.slug))

  return {
    announcements: db()
      .announcements.filter(
        (announcement) =>
          announcement.scope === 'course' &&
          announcement.courseSlug !== undefined &&
          slugs.has(announcement.courseSlug),
      )
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    courses: taughtCourses(user).map((course) => ({ slug: course.slug, title: course.title })),
  }
}

export function publishAnnouncement(
  slug: string,
  payload: CourseAnnouncementPayload,
): { id: string } {
  const user = requireMember()
  const course = requireCourseOwner('announcement.course', slug)

  if (!payload.title?.trim()) invalid('Give the announcement a title.', { title: 'Required.' })
  if (!payload.body?.trim()) invalid('Write the announcement.', { body: 'Required.' })

  const id = nextId('an')
  db().announcements.push({
    id,
    title: payload.title.trim(),
    body: payload.body.trim(),
    scope: 'course',
    courseSlug: slug,
    authorName: user.fullName,
    publishedAt: new Date().toISOString(),
  })

  for (const enrolment of db().enrolments.filter((candidate) => candidate.courseSlug === slug)) {
    notify(
      enrolment.userId,
      'announcement',
      payload.title.trim(),
      `${course.title}: ${payload.body.trim().slice(0, 120)}`,
      `/app/courses/${slug}`,
    )
  }

  persist()
  return { id }
}

/** Labels used by the question editor, re-exported so the page does not re-derive them. */
export const questionTypeOptions = Object.entries(questionTypeLabel).map(([value, label]) => ({
  value,
  label,
}))
