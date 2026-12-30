/** The instructor workspace: authoring, review and monitoring (docs/api-contracts.md §7). */

import { api } from '@/services/api/client'
import type { Assignment, Challenge, Lab, Question } from '@/types/assessment'
import type { ContentBlock, Resource } from '@/types/learning'
import type {
  AssignmentEditorView,
  AttemptMarkPayload,
  AttemptReviewView,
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
  ReviewQueueItem,
  ReviewQueueQuery,
  StudentMonitorRow,
  SubmissionReviewView,
} from '@/types/instructor'
import type { PublicationStatus } from '@/types/catalogue'

type CourseList = Array<{ slug: string; title: string }>

export const instructorService = {
  dashboard: () => api.get<InstructorDashboardView>('/teach/dashboard'),
  courses: () => api.get<InstructorCourseSummary[]>('/teach/courses'),
  createCourse: (payload: { title: string; category: string }) =>
    api.post<{ slug: string }>('/teach/courses', payload),

  builder: (slug: string) => api.get<CourseBuilderView>(`/teach/courses/${slug}`),
  updateMeta: (slug: string, payload: CourseMetaPayload) =>
    api.patch<CourseBuilderView>(`/teach/courses/${slug}`, payload),
  setPublication: (slug: string, published: boolean) =>
    api.put<{ status: PublicationStatus; blockers: string[] }>(
      `/teach/courses/${slug}/publication`,
      { published },
    ),

  createModule: (slug: string, payload: { title: string; summary: string }) =>
    api.post<CourseBuilderView>(`/teach/courses/${slug}/modules`, payload),
  updateModule: (slug: string, moduleId: string, payload: { title: string; summary: string }) =>
    api.patch<CourseBuilderView>(`/teach/courses/${slug}/modules/${moduleId}`, payload),
  deleteModule: (slug: string, moduleId: string) =>
    api.delete<CourseBuilderView>(`/teach/courses/${slug}/modules/${moduleId}`),
  moveModule: (slug: string, moduleId: string, direction: 'up' | 'down') =>
    api.post<CourseBuilderView>(`/teach/courses/${slug}/modules/${moduleId}/move`, { direction }),

  createItem: (slug: string, moduleId: string, payload: ItemPayload) =>
    api.post<CourseBuilderView>(`/teach/courses/${slug}/modules/${moduleId}/items`, payload),
  updateItem: (slug: string, itemId: string, payload: Partial<ItemPayload>) =>
    api.patch<CourseBuilderView>(`/teach/courses/${slug}/items/${itemId}`, payload),
  deleteItem: (slug: string, itemId: string) =>
    api.delete<CourseBuilderView>(`/teach/courses/${slug}/items/${itemId}`),
  moveItem: (slug: string, itemId: string, direction: 'up' | 'down') =>
    api.post<CourseBuilderView>(`/teach/courses/${slug}/items/${itemId}/move`, { direction }),

  lesson: (slug: string, itemId: string) =>
    api.get<LessonEditorView>(`/teach/courses/${slug}/lessons/${itemId}`),
  saveLesson: (
    slug: string,
    itemId: string,
    payload: { summary: string; blocks: ContentBlock[]; resources: Resource[] },
  ) => api.put<LessonEditorView>(`/teach/courses/${slug}/lessons/${itemId}`, payload),

  quiz: (slug: string, itemId: string) =>
    api.get<QuizEditorView>(`/teach/courses/${slug}/quizzes/${itemId}`),
  saveQuizSettings: (slug: string, itemId: string, payload: QuizSettingsPayload) =>
    api.put<QuizEditorView>(`/teach/courses/${slug}/quizzes/${itemId}`, payload),
  saveQuestion: (slug: string, itemId: string, question: Question) =>
    api.put<QuizEditorView>(`/teach/courses/${slug}/quizzes/${itemId}/questions`, question),
  deleteQuestion: (slug: string, itemId: string, questionId: string) =>
    api.delete<QuizEditorView>(`/teach/courses/${slug}/quizzes/${itemId}/questions/${questionId}`),
  moveQuestion: (slug: string, itemId: string, questionId: string, direction: 'up' | 'down') =>
    api.post<QuizEditorView>(
      `/teach/courses/${slug}/quizzes/${itemId}/questions/${questionId}/move`,
      { direction },
    ),
  importQuestion: (slug: string, itemId: string, entryId: string) =>
    api.post<QuizEditorView>(`/teach/courses/${slug}/quizzes/${itemId}/questions/import`, {
      entryId,
    }),

  questionBank: (query: QuestionBankQuery = {}) =>
    api.get<QuestionBankEntry[]>('/teach/questions', { ...query }),
  addToBank: (payload: { courseSlug: string; question: Question; tags: string[] }) =>
    api.post<QuestionBankEntry>('/teach/questions', payload),
  deleteBankEntry: (entryId: string) =>
    api.delete<{ deleted: true }>(`/teach/questions/${entryId}`),

  assignment: (slug: string, itemId: string) =>
    api.get<AssignmentEditorView>(`/teach/courses/${slug}/assignments/${itemId}`),
  saveAssignment: (
    slug: string,
    itemId: string,
    payload: Omit<Assignment, 'id' | 'courseSlug' | 'itemId'>,
  ) => api.put<AssignmentEditorView>(`/teach/courses/${slug}/assignments/${itemId}`, payload),

  lab: (slug: string, itemId: string) =>
    api.get<LabEditorView>(`/teach/courses/${slug}/labs/${itemId}`),
  saveLab: (slug: string, itemId: string, payload: Omit<Lab, 'id' | 'courseSlug' | 'itemId'>) =>
    api.put<LabEditorView>(`/teach/courses/${slug}/labs/${itemId}`, payload),

  challenges: () => api.get<Challenge[]>('/teach/challenges'),
  saveChallenge: (payload: Challenge) => api.put<{ slug: string }>('/teach/challenges', payload),

  review: (query: ReviewQueueQuery = {}) =>
    api.get<{ items: ReviewQueueItem[]; courses: CourseList }>('/teach/review', { ...query }),
  submission: (submissionId: string) =>
    api.get<SubmissionReviewView>(`/teach/review/submissions/${submissionId}`),
  grade: (submissionId: string, payload: GradePayload) =>
    api.post<SubmissionReviewView>(`/teach/review/submissions/${submissionId}`, payload),
  attempt: (attemptId: string) => api.get<AttemptReviewView>(`/teach/review/attempts/${attemptId}`),
  markAttempt: (attemptId: string, payload: AttemptMarkPayload) =>
    api.post<AttemptReviewView>(`/teach/review/attempts/${attemptId}`, payload),

  students: (courseSlug?: string) =>
    api.get<{ rows: StudentMonitorRow[]; courses: CourseList }>(
      '/teach/students',
      courseSlug ? { courseSlug } : undefined,
    ),

  announcements: () =>
    api.get<{
      announcements: Array<{
        id: string
        title: string
        body: string
        courseSlug?: string
        publishedAt: string
        authorName: string
      }>
      courses: CourseList
    }>('/teach/announcements'),
  publishAnnouncement: (slug: string, payload: CourseAnnouncementPayload) =>
    api.post<{ id: string }>(`/teach/courses/${slug}/announcements`, payload),
}
