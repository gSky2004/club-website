/** Learning paths, courses, events, projects and certificates (docs/api-contracts.md §3). */

import { api } from '@/services/api/client'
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
  difficulty?: Difficulty | undefined
  pathSlug?: string
  sort?: 'title' | 'newest' | 'shortest' | 'popular'
  page?: number
  pageSize?: number
}

export const catalogueService = {
  listCourses: (query: CourseQuery = {}) => api.get<Paginated<Course>>('/courses', { ...query }),
  categories: () => api.get<string[]>('/courses/categories'),
  getCourse: (slug: string) => api.get<CourseDetail>(`/courses/${slug}`),

  listPaths: () => api.get<LearningPath[]>('/paths'),
  getPath: (slug: string) => api.get<LearningPathDetail>(`/paths/${slug}`),

  listEvents: () => api.get<ClubEvent[]>('/events'),
  getEvent: (slug: string) => api.get<ClubEvent>(`/events/${slug}`),
  registerForEvent: (eventId: string) =>
    api.post<ClubEvent>(`/events/${eventId}/registrations`, {}),

  listProjects: () => api.get<ShowcaseProject[]>('/projects'),
  getProject: (slug: string) => api.get<ShowcaseProject>(`/projects/${slug}`),

  verifyCertificate: (code: string) =>
    api.get<{ found: boolean; certificate?: CertificateRecord }>('/certificates/verify', { code }),

  sendContactMessage: (payload: {
    name: string
    email: string
    subject: string
    message: string
  }) => api.post<{ received: true }>('/contact', payload),
}
