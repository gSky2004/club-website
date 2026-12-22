/**
 * Every query key in one place, so a mutation can invalidate precisely what it changed
 * (docs/frontend-architecture.md §3.2). Guessing keys at call sites is how dashboards
 * end up disagreeing with each other.
 */

import type { CourseQuery } from '@/services/catalogue.service'

export const queryKeys = {
  session: ['session'] as const,

  courses: {
    all: ['courses'] as const,
    list: (query: CourseQuery) => ['courses', 'list', query] as const,
    detail: (slug: string) => ['courses', 'detail', slug] as const,
    categories: ['courses', 'categories'] as const,
  },

  paths: {
    all: ['paths'] as const,
    list: ['paths', 'list'] as const,
    detail: (slug: string) => ['paths', 'detail', slug] as const,
  },

  events: {
    all: ['events'] as const,
    list: ['events', 'list'] as const,
    detail: (slug: string) => ['events', 'detail', slug] as const,
  },

  dashboard: ['dashboard'] as const,

  learning: {
    all: ['learning'] as const,
    myCourses: ['learning', 'my-courses'] as const,
    course: (slug: string) => ['learning', 'course', slug] as const,
    item: (slug: string, itemId: string) => ['learning', 'item', slug, itemId] as const,
    path: (slug: string) => ['learning', 'path', slug] as const,
    analytics: ['learning', 'analytics'] as const,
  },

  assessment: {
    all: ['assessment'] as const,
    quiz: (courseSlug: string, itemId: string) =>
      ['assessment', 'quiz', courseSlug, itemId] as const,
    attempt: (attemptId: string) => ['assessment', 'attempt', attemptId] as const,
    attemptResult: (attemptId: string) => ['assessment', 'attempt-result', attemptId] as const,
    assignments: ['assessment', 'assignments'] as const,
    assignment: (courseSlug: string, itemId: string) =>
      ['assessment', 'assignment', courseSlug, itemId] as const,
    lab: (courseSlug: string, itemId: string) => ['assessment', 'lab', courseSlug, itemId] as const,
    challenges: (query: unknown) => ['assessment', 'challenges', query] as const,
    challengeTechnologies: ['assessment', 'challenge-technologies'] as const,
    featuredChallenges: ['assessment', 'featured-challenges'] as const,
    challenge: (slug: string) => ['assessment', 'challenge', slug] as const,
  },

  notifications: ['notifications'] as const,

  projects: {
    all: ['projects'] as const,
    list: ['projects', 'list'] as const,
    detail: (slug: string) => ['projects', 'detail', slug] as const,
  },
} as const
