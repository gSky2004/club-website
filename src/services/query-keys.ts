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

  projects: {
    all: ['projects'] as const,
    list: ['projects', 'list'] as const,
    detail: (slug: string) => ['projects', 'detail', slug] as const,
  },
} as const
