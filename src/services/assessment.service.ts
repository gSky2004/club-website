/** Quizzes, assignments, labs, challenges and notifications (docs/api-contracts.md §4). */

import { api } from '@/services/api/client'
import type {
  ActiveAttempt,
  AnswerValue,
  AssignmentSubmission,
  AssignmentSummary,
  AssignmentView,
  AttemptResult,
  ChallengeDifficulty,
  ChallengeSubmission,
  ChallengeSummary,
  LabProgress,
  LabView,
  QuizMeta,
  SubmissionContent,
} from '@/types/assessment'
import type { AppNotification } from '@/types/notification'

export interface ChallengeQuery {
  q?: string
  technology?: string
  difficulty?: ChallengeDifficulty | undefined
  completion?: 'all' | 'completed' | 'not-attempted'
}

export const assessmentService = {
  // Quizzes
  quizMeta: (courseSlug: string, itemId: string) =>
    api.get<QuizMeta>(`/me/courses/${courseSlug}/quizzes/${itemId}`),
  startAttempt: (courseSlug: string, itemId: string) =>
    api.post<ActiveAttempt>(`/me/courses/${courseSlug}/quizzes/${itemId}/attempts`, {}),
  attempt: (attemptId: string) => api.get<ActiveAttempt>(`/me/attempts/${attemptId}`),
  saveAnswer: (
    attemptId: string,
    payload: { questionId: string; value?: AnswerValue; flagged?: boolean },
  ) => api.patch<{ saved: true; expired: boolean }>(`/me/attempts/${attemptId}/answers`, payload),
  submitAttempt: (
    attemptId: string,
    payload: { answers: Record<string, AnswerValue>; flagged: string[] },
  ) => api.post<{ attemptId: string }>(`/me/attempts/${attemptId}/submit`, payload),
  attemptResult: (attemptId: string) => api.get<AttemptResult>(`/me/attempts/${attemptId}/result`),

  // Assignments
  myAssignments: () => api.get<AssignmentSummary[]>('/me/assignments'),
  assignment: (courseSlug: string, itemId: string) =>
    api.get<AssignmentView>(`/me/courses/${courseSlug}/assignments/${itemId}`),
  submitAssignment: (assignmentId: string, content: SubmissionContent) =>
    api.post<{ submission: AssignmentSubmission }>(
      `/me/assignments/${assignmentId}/submissions`,
      content,
    ),

  // Labs
  lab: (courseSlug: string, itemId: string) =>
    api.get<LabView>(`/me/courses/${courseSlug}/labs/${itemId}`),
  setChecklistItem: (labId: string, checklistItemId: string, checked: boolean) =>
    api.put<LabProgress>(`/me/labs/${labId}/checklist`, { checklistItemId, checked }),
  revealHint: (labId: string, stepId: string) =>
    api.post<LabProgress>(`/me/labs/${labId}/hints`, { stepId }),
  submitLab: (labId: string, content: SubmissionContent) =>
    api.post<{ submission: AssignmentSubmission }>(`/me/labs/${labId}/submissions`, content),

  // Challenges
  challenges: (query: ChallengeQuery = {}) =>
    api.get<ChallengeSummary[]>('/challenges', { ...query }),
  challengeTechnologies: () => api.get<string[]>('/challenges/technologies'),
  featuredChallenges: () =>
    api.get<{ daily: ChallengeSummary; weekly: ChallengeSummary }>('/challenges/featured'),
  challenge: (slug: string) =>
    api.get<{ challenge: ChallengeSummary; submissions: ChallengeSubmission[] }>(
      `/challenges/${slug}`,
    ),
  submitChallenge: (challengeId: string, content: SubmissionContent) =>
    api.post<{ submission: ChallengeSubmission }>(
      `/challenges/${challengeId}/submissions`,
      content,
    ),

  // Notifications
  notifications: () =>
    api.get<{ notifications: AppNotification[]; unread: number }>('/me/notifications'),
  markNotificationRead: (id: string, read: boolean) =>
    api.patch<{ read: boolean }>(`/me/notifications/${id}`, { read }),
  markAllNotificationsRead: () => api.post<{ unread: 0 }>('/me/notifications/read-all', {}),
}
