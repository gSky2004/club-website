/**
 * Mock enrolment, curriculum, lesson and progress handlers.
 *
 * Every rule referenced here (BR-0xx) is also a backend obligation; the frontend copy
 * exists so the interface can be built and reviewed (docs/api-contracts.md §6).
 */

import {
  computeCourseProgress,
  computeCurriculumState,
  flattenItems,
  nextItemOf,
} from '@/features/progress/lib/progress'
import { currentUser, db, nextId, persist } from '@/mocks/db'
import { ApiError } from '@/services/api/error'
import type { Course, CourseModule, CurriculumItemType } from '@/types/catalogue'
import type {
  CourseProgress,
  FeedbackItem,
  DashboardPayload,
  EnrolledCourse,
  Enrolment,
  ItemCompletion,
  LearnerModule,
  LearningPathProgress,
  Lesson,
  PathStage,
} from '@/types/learning'
import type { User } from '@/types/user'

function requireMember(): User {
  const user = currentUser()
  if (!user) {
    throw new ApiError({
      status: 401,
      code: 'UNAUTHENTICATED',
      message: 'Sign in to continue.',
    })
  }
  // BR-020: only approved members reach learning content.
  if (user.membershipStatus !== 'active') {
    throw new ApiError({
      status: 403,
      code: 'MEMBERSHIP_INACTIVE',
      message: 'Your membership is not active.',
    })
  }
  return user
}

function courseBySlug(slug: string): Course {
  const course = db().courses.find((item) => item.slug === slug)
  if (!course) {
    throw new ApiError({
      status: 404,
      code: 'NOT_FOUND',
      message: 'We could not find that course.',
    })
  }
  return course
}

function modulesOf(slug: string): CourseModule[] {
  return db().modules[slug] ?? []
}

function completionsOf(userId: string, slug: string): ItemCompletion[] {
  return db().completions.filter(
    (completion) => completion.userId === userId && completion.courseSlug === slug,
  )
}

function enrolmentOf(userId: string, slug: string): Enrolment | undefined {
  return db().enrolments.find(
    (enrolment) => enrolment.userId === userId && enrolment.courseSlug === slug,
  )
}

function progressOf(userId: string, slug: string): CourseProgress {
  return computeCourseProgress(slug, {
    modules: modulesOf(slug),
    completions: completionsOf(userId, slug),
  })
}

function curriculumOf(userId: string, slug: string): LearnerModule[] {
  const enrolment = enrolmentOf(userId, slug)
  return computeCurriculumState({
    modules: modulesOf(slug),
    completions: completionsOf(userId, slug),
    bookmarkedItemIds: db()
      .bookmarks.filter((bookmark) => bookmark.userId === userId && bookmark.courseSlug === slug)
      .map((bookmark) => bookmark.itemId),
    dueDates: db().dueDates,
    ...(enrolment?.lastItemId ? { currentItemId: enrolment.lastItemId } : {}),
  })
}

// --- Enrolment ---------------------------------------------------------------

export function enrol(courseSlug: string): { enrolment: Enrolment; firstItemId?: string } {
  const user = requireMember()
  const course = courseBySlug(courseSlug)

  // BR-023: a draft is not enrollable, and its existence is not public.
  if (course.status !== 'published') {
    throw new ApiError({
      status: 404,
      code: 'NOT_FOUND',
      message: 'We could not find that course.',
    })
  }

  // BR-027: an instructor cannot enrol in a course they teach.
  if (course.instructorId === user.id) {
    throw new ApiError({
      status: 409,
      code: 'CONFLICT',
      message: 'You teach this course, so you cannot enrol in it as a learner.',
    })
  }

  // BR-024: enrolling twice is not possible.
  if (enrolmentOf(user.id, courseSlug)) {
    throw new ApiError({
      status: 409,
      code: 'CONFLICT',
      message: 'You are already enrolled in this course.',
    })
  }

  // BR-021, BR-022: every prerequisite must be complete, and the unmet ones are named.
  const missing = course.prerequisiteSlugs.filter((slug) => !progressOf(user.id, slug).complete)
  if (missing.length > 0) {
    const titles = missing.map((slug) => courseBySlug(slug).title)
    throw new ApiError({
      status: 409,
      code: 'PREREQUISITE_NOT_MET',
      message: `Finish ${titles.join(' and ')} before enrolling in ${course.title}.`,
      details: { missing: titles, slugs: missing },
    })
  }

  const enrolment: Enrolment = {
    id: nextId('e'),
    userId: user.id,
    courseSlug,
    enrolledAt: new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
  }

  db().enrolments.push(enrolment)
  course.enrolledCount += 1
  persist()

  const first = flattenItems(curriculumOf(user.id, courseSlug))[0]
  return { enrolment, ...(first ? { firstItemId: first.id } : {}) }
}

export function myCourses(): EnrolledCourse[] {
  const user = requireMember()

  return db()
    .enrolments.filter((enrolment) => enrolment.userId === user.id)
    .map((enrolment) => {
      const course = courseBySlug(enrolment.courseSlug)
      const progress = progressOf(user.id, enrolment.courseSlug)
      const next = nextItemOf(curriculumOf(user.id, enrolment.courseSlug))

      return {
        slug: course.slug,
        title: course.title,
        summary: course.summary,
        category: course.category,
        instructorName: course.instructorName,
        status: course.status,
        hours: course.hours,
        progress,
        ...(next ? { nextItem: { id: next.id, title: next.title, type: next.type } } : {}),
        enrolledAt: enrolment.enrolledAt,
        ...(enrolment.lastActiveAt ? { lastActiveAt: enrolment.lastActiveAt } : {}),
      }
    })
    .sort((a, b) => (b.lastActiveAt ?? '').localeCompare(a.lastActiveAt ?? ''))
}

// --- Course workspace --------------------------------------------------------

export interface LearnerCourseView {
  course: Course
  modules: LearnerModule[]
  progress: CourseProgress
  enrolled: boolean
  nextItem?: { id: string; title: string; type: CurriculumItemType }
  prerequisitesMissing: string[]
}

export function learnerCourse(slug: string): LearnerCourseView {
  const user = requireMember()
  const course = courseBySlug(slug)
  const enrolled = Boolean(enrolmentOf(user.id, slug))

  const modules = curriculumOf(user.id, slug)
  const progress = progressOf(user.id, slug)
  const next = nextItemOf(modules)

  const prerequisitesMissing = course.prerequisiteSlugs
    .filter((prerequisite) => !progressOf(user.id, prerequisite).complete)
    .map((prerequisite) => courseBySlug(prerequisite).title)

  return {
    course,
    modules,
    progress,
    enrolled,
    ...(next ? { nextItem: { id: next.id, title: next.title, type: next.type } } : {}),
    prerequisitesMissing,
  }
}

export interface LessonView {
  lesson: Lesson | null
  item: { id: string; title: string; type: CurriculumItemType; minutes: number }
  courseTitle: string
  courseSlug: string
  moduleTitle: string
  previousItemId?: string
  nextItemId?: string
  complete: boolean
  bookmarked: boolean
  note: string
  locked: boolean
  lockedReason?: string
}

export function lessonView(courseSlug: string, itemId: string): LessonView {
  const user = requireMember()
  const course = courseBySlug(courseSlug)

  if (!enrolmentOf(user.id, courseSlug)) {
    throw new ApiError({
      status: 403,
      code: 'FORBIDDEN',
      message: 'Enrol in this course to open its lessons.',
    })
  }

  const modules = curriculumOf(user.id, courseSlug)
  const flat = flattenItems(modules)
  const index = flat.findIndex((item) => item.id === itemId)
  const item = flat[index]

  if (!item) {
    throw new ApiError({
      status: 404,
      code: 'NOT_FOUND',
      message: 'We could not find that lesson.',
    })
  }

  const owningModule = modules.find((module) =>
    module.items.some((moduleItem) => moduleItem.id === itemId),
  )

  const lesson = db().lessons.find((candidate) => candidate.id === itemId) ?? null
  const note = db().notes.find(
    (candidate) => candidate.userId === user.id && candidate.itemId === itemId,
  )

  const previous = index > 0 ? flat[index - 1] : undefined
  const next = index < flat.length - 1 ? flat[index + 1] : undefined

  return {
    lesson,
    item: { id: item.id, title: item.title, type: item.type, minutes: item.minutes },
    courseTitle: course.title,
    courseSlug,
    moduleTitle: owningModule?.title ?? '',
    ...(previous ? { previousItemId: previous.id } : {}),
    ...(next ? { nextItemId: next.id } : {}),
    complete: item.state === 'complete',
    bookmarked: item.bookmarked,
    note: note?.body ?? '',
    locked: item.state === 'locked',
    ...(item.lockedReason ? { lockedReason: item.lockedReason } : {}),
  }
}

// --- Recording activity ------------------------------------------------------

export function setCompletion(
  courseSlug: string,
  itemId: string,
  complete: boolean,
): { progress: CourseProgress; modules: LearnerModule[] } {
  const user = requireMember()
  courseBySlug(courseSlug)

  const item = modulesOf(courseSlug)
    .flatMap((module) => module.items)
    .find((candidate) => candidate.id === itemId)

  if (!item) {
    throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'No such item in this course.' })
  }

  const existingIndex = db().completions.findIndex(
    (completion) => completion.userId === user.id && completion.itemId === itemId,
  )

  if (complete && existingIndex === -1) {
    db().completions.push({
      id: nextId('done'),
      userId: user.id,
      courseSlug,
      itemId,
      type: item.type,
      completedAt: new Date().toISOString(),
    })
  } else if (!complete && existingIndex !== -1) {
    db().completions.splice(existingIndex, 1)
  }

  const enrolment = enrolmentOf(user.id, courseSlug)
  if (enrolment) {
    enrolment.lastActiveAt = new Date().toISOString()
    enrolment.lastItemId = itemId
  }

  const progress = progressOf(user.id, courseSlug)

  // BR-037: the enrolment is marked complete only when every mandatory item is done.
  if (enrolment) {
    if (progress.complete) enrolment.completedAt = new Date().toISOString()
    else delete enrolment.completedAt
  }

  persist()
  return { progress, modules: curriculumOf(user.id, courseSlug) }
}

export function toggleBookmark(courseSlug: string, itemId: string): { bookmarked: boolean } {
  const user = requireMember()

  const index = db().bookmarks.findIndex(
    (bookmark) => bookmark.userId === user.id && bookmark.itemId === itemId,
  )

  if (index === -1) {
    db().bookmarks.push({
      userId: user.id,
      courseSlug,
      itemId,
      createdAt: new Date().toISOString(),
    })
    persist()
    return { bookmarked: true }
  }

  db().bookmarks.splice(index, 1)
  persist()
  return { bookmarked: false }
}

export function saveNote(itemId: string, body: string): { saved: true } {
  const user = requireMember()

  const existing = db().notes.find((note) => note.userId === user.id && note.itemId === itemId)

  if (existing) {
    existing.body = body
    existing.updatedAt = new Date().toISOString()
  } else {
    db().notes.push({
      userId: user.id,
      itemId,
      body,
      updatedAt: new Date().toISOString(),
    })
  }

  persist()
  return { saved: true }
}

export function saveResumePoint(
  courseSlug: string,
  itemId: string,
  scrollRatio?: number,
): { saved: true } {
  const user = requireMember()
  const enrolment = enrolmentOf(user.id, courseSlug)
  if (!enrolment) return { saved: true }

  enrolment.lastItemId = itemId
  enrolment.lastActiveAt = new Date().toISOString()
  if (scrollRatio !== undefined) enrolment.lastScrollRatio = scrollRatio

  persist()
  return { saved: true }
}

export function reportContentIssue(
  courseSlug: string,
  itemId: string,
  description: string,
): { reported: true } {
  const user = requireMember()

  if (description.trim().length < 5) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_FAILED',
      message: 'Tell us briefly what is wrong, so the instructor knows what to look at.',
      fieldErrors: { description: 'Describe the problem in a few words.' },
    })
  }

  db().contentIssues.push({
    id: nextId('issue'),
    userId: user.id,
    courseSlug,
    itemId,
    description: description.trim(),
    reportedAt: new Date().toISOString(),
  })
  persist()

  return { reported: true }
}

// --- Paths -------------------------------------------------------------------

export function pathProgress(pathSlug: string): LearningPathProgress {
  const user = requireMember()
  const path = db().paths.find((candidate) => candidate.slug === pathSlug)

  if (!path) {
    throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'We could not find that path.' })
  }

  let previousIncomplete: string | null = null
  let currentAssigned = false

  const stages: PathStage[] = path.courseSlugs.map((slug) => {
    const course = courseBySlug(slug)
    const progress = progressOf(user.id, slug)
    const enrolled = Boolean(enrolmentOf(user.id, slug))

    const missing = course.prerequisiteSlugs.filter(
      (prerequisite) => !progressOf(user.id, prerequisite).complete,
    )

    let state: PathStage['state']
    if (progress.complete) {
      state = 'complete'
    } else if (missing.length > 0) {
      state = 'locked'
    } else if (!currentAssigned && (enrolled || previousIncomplete === null)) {
      state = 'current'
      currentAssigned = true
    } else {
      state = 'available'
    }

    const lockedReason =
      missing.length > 0
        ? `Complete ${missing.map((item) => courseBySlug(item).title).join(' and ')} first.`
        : undefined

    if (!progress.complete && previousIncomplete === null) previousIncomplete = slug

    return {
      courseSlug: slug,
      title: course.title,
      summary: course.summary,
      hours: course.hours,
      state,
      ...(lockedReason ? { lockedReason } : {}),
      enrolled,
      ...(enrolled ? { progress } : {}),
    }
  })

  const coursesComplete = stages.filter((stage) => stage.state === 'complete').length

  return {
    pathSlug,
    title: path.title,
    stages,
    coursesComplete,
    coursesTotal: stages.length,
    overall:
      stages.length === 0
        ? 0
        : Math.round(
            (stages.reduce((sum, stage) => sum + (stage.progress?.overall ?? 0), 0) /
              (stages.length * 100)) *
              1000,
          ) / 10,
    finalProject: path.finalProject,
    finalProjectUnlocked: coursesComplete === stages.length && stages.length > 0,
  }
}

// --- Dashboard ---------------------------------------------------------------

const DAY = 86_400_000

export function dashboard(): DashboardPayload {
  const user = requireMember()
  const courses = myCourses()

  const resumeEnrolment = db()
    .enrolments.filter((enrolment) => enrolment.userId === user.id && enrolment.lastActiveAt)
    .sort((a, b) => (b.lastActiveAt ?? '').localeCompare(a.lastActiveAt ?? ''))[0]

  let resume: DashboardPayload['resume'] = null
  if (resumeEnrolment) {
    const modules = curriculumOf(user.id, resumeEnrolment.courseSlug)
    const next = nextItemOf(modules)
    if (next) {
      resume = {
        courseSlug: resumeEnrolment.courseSlug,
        courseTitle: courseBySlug(resumeEnrolment.courseSlug).title,
        itemId: next.id,
        itemTitle: next.title,
        itemType: next.type,
        progress: progressOf(user.id, resumeEnrolment.courseSlug),
      }
    }
  }

  // Deadlines come from the curriculum items that have one, for courses the member is in.
  const now = Date.now()
  const deadlines = courses
    .flatMap((course) =>
      modulesOf(course.slug)
        .flatMap((module) => module.items)
        .filter((item) => db().dueDates[item.id])
        .filter(
          (item) =>
            !db().completions.some(
              (completion) => completion.userId === user.id && completion.itemId === item.id,
            ),
        )
        .map((item) => {
          const dueAt = db().dueDates[item.id] as string
          const delta = new Date(dueAt).getTime() - now
          const state: 'overdue' | 'due-soon' | 'upcoming' =
            delta < 0 ? 'overdue' : delta < 2 * DAY ? 'due-soon' : 'upcoming'

          return {
            id: item.id,
            courseSlug: course.slug,
            itemId: item.id,
            title: item.title,
            courseTitle: course.title,
            type: item.type,
            dueAt,
            state,
          }
        }),
    )
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt))

  // Feedback is projected from the submissions themselves, so there is one source of truth.
  const feedback: FeedbackItem[] = db()
    .assignmentSubmissions.filter(
      (submission) => submission.userId === user.id && submission.reviewedAt,
    )
    .sort((a, b) => (b.reviewedAt ?? '').localeCompare(a.reviewedAt ?? ''))
    .slice(0, 3)
    .map((submission) => {
      const assignment = db().assignments.find((item) => item.id === submission.assignmentId)
      const lab = db().labs.find((item) => item.id === submission.assignmentId)
      const source = assignment ?? lab

      return {
        id: submission.id,
        courseSlug: source?.courseSlug ?? '',
        itemId: source?.itemId ?? '',
        itemTitle: source?.title ?? 'Submitted work',
        status: submission.status as FeedbackItem['status'],
        ...(submission.score === undefined ? {} : { score: submission.score }),
        ...(assignment ? { maxScore: assignment.maxScore } : { maxScore: 100 }),
        ...(submission.feedback ? { feedback: submission.feedback } : {}),
        ...(submission.reviewerName ? { reviewerName: submission.reviewerName } : {}),
        ...(submission.reviewedAt ? { reviewedAt: submission.reviewedAt } : {}),
      }
    })

  const enrolledSlugs = new Set(courses.map((course) => course.slug))
  const announcements = db()
    .announcements.filter(
      (announcement) =>
        announcement.scope === 'global' ||
        (announcement.courseSlug && enrolledSlugs.has(announcement.courseSlug)),
    )
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 3)

  // Weekly activity derived from completion records and the time each item is worth.
  const activity = buildWeeklyActivity(user.id)

  const allCompletions = db().completions.filter((completion) => completion.userId === user.id)
  const itemsCompleted = courses.reduce((sum, course) => sum + course.progress.itemsCompleted, 0)
  const itemsTotal = courses.reduce((sum, course) => sum + course.progress.itemsTotal, 0)

  return {
    resume,
    courses,
    deadlines,
    feedback,
    announcements,
    activity,
    totals: {
      itemsCompleted,
      itemsTotal,
      overall: itemsTotal === 0 ? 0 : Math.round((itemsCompleted / itemsTotal) * 1000) / 10,
      coursesComplete: courses.filter((course) => course.progress.complete).length,
      quizzesPassed: allCompletions.filter(
        (completion) => completion.type === 'quiz' && completion.passed !== false,
      ).length,
      labsComplete: allCompletions.filter((completion) => completion.type === 'lab').length,
      awaitingReview: db().assignmentSubmissions.filter(
        (submission) =>
          submission.userId === user.id &&
          (submission.status === 'submitted' || submission.status === 'under_review'),
      ).length,
    },
  }
}

function buildWeeklyActivity(userId: string): Array<{ day: string; minutes: number }> {
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const minutesByDay = new Map<string, number>()

  const start = new Date()
  start.setHours(0, 0, 0, 0)
  // Monday of the current week.
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7))

  const itemMinutes = new Map<string, number>()
  for (const modules of Object.values(db().modules)) {
    for (const module of modules) {
      for (const item of module.items) itemMinutes.set(item.id, item.minutes)
    }
  }

  for (const completion of db().completions) {
    if (completion.userId !== userId) continue
    const at = new Date(completion.completedAt)
    if (at < start) continue
    const index = (at.getDay() + 6) % 7
    const label = labels[index] as string
    minutesByDay.set(
      label,
      (minutesByDay.get(label) ?? 0) + (itemMinutes.get(completion.itemId) ?? 0),
    )
  }

  return labels.map((day) => ({ day, minutes: minutesByDay.get(day) ?? 0 }))
}

// --- Progress analytics (FR-901 to FR-909) -----------------------------------

export interface ProgressAnalytics {
  overall: number
  itemsCompleted: number
  itemsTotal: number
  courses: Array<{
    slug: string
    title: string
    overall: number
    complete: boolean
    components: CourseProgress['components']
    mandatoryOutstanding: number
  }>
  bySkill: Array<{ skill: string; completed: number; total: number; percent: number }>
  assessments: {
    quizzesPassed: number
    quizzesAttempted: number
    averageQuizScore: number | null
    labsComplete: number
    assignmentsSubmitted: number
    assignmentsGraded: number
    averageAssignmentScore: number | null
    awaitingReview: number
  }
  weeklyActivity: Array<{ day: string; minutes: number }>
  calendar: Array<{ date: string; items: number }>
  streak: { current: number; longest: number }
}

export function progressAnalytics(): ProgressAnalytics {
  const user = requireMember()
  const courses = myCourses()
  const completions = db().completions.filter((completion) => completion.userId === user.id)

  const itemsCompleted = courses.reduce((sum, course) => sum + course.progress.itemsCompleted, 0)
  const itemsTotal = courses.reduce((sum, course) => sum + course.progress.itemsTotal, 0)

  // Skill performance groups courses by their category (FR-904).
  const skillTotals = new Map<string, { completed: number; total: number }>()
  for (const course of courses) {
    const bucket = skillTotals.get(course.category) ?? { completed: 0, total: 0 }
    bucket.completed += course.progress.itemsCompleted
    bucket.total += course.progress.itemsTotal
    skillTotals.set(course.category, bucket)
  }

  const attempts = db().attempts.filter(
    (attempt) => attempt.userId === user.id && attempt.status !== 'in_progress',
  )
  const quizScores = attempts
    .map((attempt) =>
      attempt.totalMarks && attempt.provisionalScore !== undefined
        ? (attempt.provisionalScore / attempt.totalMarks) * 100
        : null,
    )
    .filter((score): score is number => score !== null)

  const submissions = db().assignmentSubmissions.filter(
    (submission) => submission.userId === user.id,
  )
  const graded = submissions.filter((submission) => submission.score !== undefined)

  // Streak: consecutive days, counting back from today, with at least one completion.
  const days = new Set(
    completions.map((completion) => new Date(completion.completedAt).toDateString()),
  )
  let current = 0
  const cursor = new Date()
  while (days.has(cursor.toDateString())) {
    current += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  const sortedDays = [...days].map((day) => new Date(day).getTime()).sort((a, b) => a - b)
  let longest = sortedDays.length > 0 ? 1 : 0
  let run = longest
  for (let index = 1; index < sortedDays.length; index += 1) {
    const gap = (sortedDays[index] as number) - (sortedDays[index - 1] as number)
    run = gap <= 86_400_000 * 1.5 ? run + 1 : 1
    longest = Math.max(longest, run)
  }

  // Last 28 days of activity, for the calendar (FR-905).
  const calendar: Array<{ date: string; items: number }> = []
  for (let offset = 27; offset >= 0; offset -= 1) {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - offset)
    const key = date.toDateString()
    calendar.push({
      date: date.toISOString(),
      items: completions.filter(
        (completion) => new Date(completion.completedAt).toDateString() === key,
      ).length,
    })
  }

  return {
    overall: itemsTotal === 0 ? 0 : Math.round((itemsCompleted / itemsTotal) * 1000) / 10,
    itemsCompleted,
    itemsTotal,
    courses: courses.map((course) => ({
      slug: course.slug,
      title: course.title,
      overall: course.progress.overall,
      complete: course.progress.complete,
      components: course.progress.components,
      mandatoryOutstanding: course.progress.mandatoryOutstanding.length,
    })),
    bySkill: [...skillTotals.entries()].map(([skill, bucket]) => ({
      skill,
      completed: bucket.completed,
      total: bucket.total,
      percent: bucket.total === 0 ? 0 : Math.round((bucket.completed / bucket.total) * 1000) / 10,
    })),
    assessments: {
      quizzesPassed: attempts.filter((attempt) => attempt.passed).length,
      quizzesAttempted: attempts.length,
      averageQuizScore:
        quizScores.length === 0
          ? null
          : Math.round((quizScores.reduce((a, b) => a + b, 0) / quizScores.length) * 10) / 10,
      labsComplete: completions.filter((completion) => completion.type === 'lab').length,
      assignmentsSubmitted: submissions.length,
      assignmentsGraded: graded.length,
      averageAssignmentScore:
        graded.length === 0
          ? null
          : Math.round(
              (graded.reduce((sum, submission) => sum + (submission.score ?? 0), 0) /
                graded.length) *
                10,
            ) / 10,
      awaitingReview: submissions.filter(
        (submission) => submission.status === 'submitted' || submission.status === 'under_review',
      ).length,
    },
    weeklyActivity: buildWeeklyActivity(user.id),
    calendar,
    streak: { current, longest },
  }
}
