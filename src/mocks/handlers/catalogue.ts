/** Mock catalogue: learning paths, courses, events, projects and certificate lookup. */

import { currentUser, db, publishedCourses } from '@/mocks/db'
import { ApiError } from '@/services/api/error'
import type {
  CertificateRecord,
  ClubEvent,
  Course,
  CourseDetail,
  LearningPath,
  LearningPathDetail,
  ShowcaseProject,
} from '@/types/catalogue'
import type { Difficulty, Paginated } from '@/types/common'

export interface CourseQuery {
  q?: string
  category?: string
  difficulty?: Difficulty
  pathSlug?: string
  sort?: 'title' | 'newest' | 'shortest' | 'popular'
  page?: number
  pageSize?: number
}

export function listCourses(query: CourseQuery = {}): Paginated<Course> {
  // BR-023: drafts never reach the student catalogue.
  let results = publishedCourses()

  if (query.q) {
    const needle = query.q.trim().toLowerCase()
    results = results.filter(
      (course) =>
        course.title.toLowerCase().includes(needle) ||
        course.summary.toLowerCase().includes(needle) ||
        course.category.toLowerCase().includes(needle) ||
        course.instructorName.toLowerCase().includes(needle),
    )
  }

  if (query.category && query.category !== 'all') {
    results = results.filter((course) => course.category === query.category)
  }

  if (query.difficulty) {
    results = results.filter((course) => course.difficulty === query.difficulty)
  }

  if (query.pathSlug) {
    const path = db().paths.find((item) => item.slug === query.pathSlug)
    const slugs = new Set(path?.courseSlugs ?? [])
    results = results.filter((course) => slugs.has(course.slug))
  }

  switch (query.sort) {
    case 'newest':
      results = [...results].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      break
    case 'shortest':
      results = [...results].sort((a, b) => a.hours - b.hours)
      break
    case 'popular':
      results = [...results].sort((a, b) => b.enrolledCount - a.enrolledCount)
      break
    default:
      results = [...results].sort((a, b) => a.title.localeCompare(b.title))
  }

  const page = Math.max(1, query.page ?? 1)
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 12))
  const total = results.length
  const start = (page - 1) * pageSize

  return {
    data: results.slice(start, start + pageSize),
    meta: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
  }
}

export function courseCategories(): string[] {
  return [...new Set(publishedCourses().map((course) => course.category))].sort()
}

/**
 * The author of a draft, and an administrator, may read it (FR-1015). Everyone else is
 * told it does not exist — a draft's existence is not public either.
 */
function mayPreview(course: { instructorId: string }): boolean {
  const user = currentUser()
  if (!user) return false
  if (user.roles.some((role) => role === 'admin' || role === 'superadmin')) return true
  return course.instructorId === user.id
}

export function getCourse(slug: string): CourseDetail {
  const course = db().courses.find((item) => item.slug === slug)

  // A draft is reported as missing rather than as forbidden: its existence is not public.
  if (!course || (course.status !== 'published' && !mayPreview(course))) {
    throw new ApiError({
      status: 404,
      code: 'NOT_FOUND',
      message: 'We could not find that course.',
    })
  }

  const modules = db().modules[slug] ?? []
  return {
    ...course,
    modules,
    itemCount: modules.reduce((sum, module) => sum + module.items.length, 0),
  }
}

export function listPaths(): LearningPath[] {
  return db().paths
}

export function getPath(slug: string): LearningPathDetail {
  const path = db().paths.find((item) => item.slug === slug)
  if (!path) {
    throw new ApiError({
      status: 404,
      code: 'NOT_FOUND',
      message: 'We could not find that learning path.',
    })
  }

  const courses = path.courseSlugs
    .map((courseSlug) => db().courses.find((course) => course.slug === courseSlug))
    .filter((course): course is Course => Boolean(course) && course!.status === 'published')

  return { ...path, courses }
}

export function listEvents(): ClubEvent[] {
  return [...db().events].sort((a, b) => a.startsAt.localeCompare(b.startsAt))
}

export function getEvent(slug: string): ClubEvent {
  const event = db().events.find((item) => item.slug === slug)
  if (!event) {
    throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'We could not find that event.' })
  }
  return event
}

export function listProjects(): ShowcaseProject[] {
  return [...db().projects].sort((a, b) => b.completedAt.localeCompare(a.completedAt))
}

export function getProject(slug: string): ShowcaseProject {
  const project = db().projects.find((item) => item.slug === slug)
  if (!project) {
    throw new ApiError({
      status: 404,
      code: 'NOT_FOUND',
      message: 'We could not find that project.',
    })
  }
  return project
}

export interface CertificateLookup {
  found: boolean
  certificate?: CertificateRecord
}

/**
 * Looks a code up in demonstration records. This proves nothing about a real
 * qualification and the interface says so (C-7).
 */
export function verifyCertificate(code: string): CertificateLookup {
  const needle = code.trim().toUpperCase()
  const certificate = db().certificates.find((item) => item.code.toUpperCase() === needle)
  return certificate ? { found: true, certificate } : { found: false }
}

export function submitContactMessage(payload: {
  name: string
  email: string
  subject: string
  message: string
}): { received: true } {
  db().contactMessages.push({ ...payload, at: new Date().toISOString() })
  return { received: true }
}

export function registerForEvent(eventId: string): ClubEvent {
  const event = db().events.find((item) => item.id === eventId)
  if (!event) {
    throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'We could not find that event.' })
  }
  if (db().eventRegistrations.includes(eventId)) {
    throw new ApiError({
      status: 409,
      code: 'CONFLICT',
      message: 'You are already registered for this event.',
    })
  }
  if (event.registered >= event.capacity) {
    throw new ApiError({
      status: 409,
      code: 'CONFLICT',
      message: 'This event is full. Ask the organisers to add you to the waiting list.',
    })
  }
  event.registered += 1
  db().eventRegistrations.push(eventId)
  return event
}
