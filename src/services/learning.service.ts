/** Enrolment, curriculum, lessons and progress (docs/api-contracts.md §3). */

import { api } from '@/services/api/client'
import type {
  CourseProgress,
  DashboardPayload,
  EnrolledCourse,
  Enrolment,
  LearnerModule,
  LearningPathProgress,
} from '@/types/learning'
import type { LearnerCourseView, LessonView, ProgressAnalytics } from '@/mocks/handlers/learning'

export const learningService = {
  dashboard: () => api.get<DashboardPayload>('/me/dashboard'),
  myCourses: () => api.get<EnrolledCourse[]>('/me/courses'),

  enrol: (courseSlug: string) =>
    api.post<{ enrolment: Enrolment; firstItemId?: string }>(
      `/courses/${courseSlug}/enrolments`,
      {},
    ),

  course: (slug: string) => api.get<LearnerCourseView>(`/me/courses/${slug}`),

  item: (courseSlug: string, itemId: string) =>
    api.get<LessonView>(`/me/courses/${courseSlug}/items/${itemId}`),

  setCompletion: (courseSlug: string, itemId: string, complete: boolean) =>
    api.put<{ progress: CourseProgress; modules: LearnerModule[] }>(
      `/me/courses/${courseSlug}/items/${itemId}/completion`,
      { complete },
    ),

  toggleBookmark: (courseSlug: string, itemId: string) =>
    api.put<{ bookmarked: boolean }>(`/me/courses/${courseSlug}/items/${itemId}/bookmark`, {}),

  saveNote: (itemId: string, body: string) =>
    api.put<{ saved: true }>(`/me/items/${itemId}/note`, { body }),

  saveResumePoint: (courseSlug: string, itemId: string, scrollRatio?: number) =>
    api.put<{ saved: true }>(`/me/courses/${courseSlug}/resume`, { itemId, scrollRatio }),

  reportContentIssue: (courseSlug: string, itemId: string, description: string) =>
    api.post<{ reported: true }>(`/me/courses/${courseSlug}/items/${itemId}/issues`, {
      description,
    }),

  progressAnalytics: () => api.get<ProgressAnalytics>('/me/progress'),

  pathProgress: (slug: string) => api.get<LearningPathProgress>(`/me/paths/${slug}`),
}
