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

  instructor: {
    all: ['instructor'] as const,
    dashboard: ['instructor', 'dashboard'] as const,
    courses: ['instructor', 'courses'] as const,
    builder: (slug: string) => ['instructor', 'builder', slug] as const,
    lesson: (slug: string, itemId: string) => ['instructor', 'lesson', slug, itemId] as const,
    quiz: (slug: string, itemId: string) => ['instructor', 'quiz', slug, itemId] as const,
    assignment: (slug: string, itemId: string) =>
      ['instructor', 'assignment', slug, itemId] as const,
    lab: (slug: string, itemId: string) => ['instructor', 'lab', slug, itemId] as const,
    questionBank: (query: unknown) => ['instructor', 'question-bank', query] as const,
    challenges: ['instructor', 'challenges'] as const,
    review: (query: unknown) => ['instructor', 'review', query] as const,
    submission: (id: string) => ['instructor', 'submission', id] as const,
    attempt: (id: string) => ['instructor', 'attempt', id] as const,
    students: (courseSlug: string | undefined) => ['instructor', 'students', courseSlug] as const,
    announcements: ['instructor', 'announcements'] as const,
  },

  administration: {
    all: ['administration'] as const,
    dashboard: ['administration', 'dashboard'] as const,
    requests: ['administration', 'requests'] as const,
    members: (query: unknown) => ['administration', 'members', query] as const,
    member: (userId: string) => ['administration', 'member', userId] as const,
    courses: ['administration', 'courses'] as const,
    paths: ['administration', 'paths'] as const,
    announcements: ['administration', 'announcements'] as const,
    report: (kind: string) => ['administration', 'report', kind] as const,
    analytics: ['administration', 'analytics'] as const,
    activity: (query: unknown) => ['administration', 'activity', query] as const,
    settings: ['administration', 'settings'] as const,
    administrators: ['administration', 'administrators'] as const,
  },

  projects: {
    all: ['projects'] as const,
    list: ['projects', 'list'] as const,
    detail: (slug: string) => ['projects', 'detail', slug] as const,
  },
} as const
