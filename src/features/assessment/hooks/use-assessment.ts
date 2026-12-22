/** Hooks for quizzes, assignments, labs, challenges and notifications. */

import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'

import { assessmentService, type ChallengeQuery } from '@/services/assessment.service'
import { queryKeys } from '@/services/query-keys'
import type { AnswerValue, SubmissionContent } from '@/types/assessment'

/** A completion changes progress everywhere it is shown (journey J7). */
function invalidateProgress(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.learning.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
  void queryClient.invalidateQueries({ queryKey: queryKeys.assessment.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
}

// --- Quizzes -----------------------------------------------------------------

export function useQuizMeta(courseSlug: string, itemId: string) {
  return useQuery({
    queryKey: queryKeys.assessment.quiz(courseSlug, itemId),
    queryFn: () => assessmentService.quizMeta(courseSlug, itemId),
    enabled: Boolean(courseSlug && itemId),
  })
}

export function useStartAttempt(courseSlug: string, itemId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => assessmentService.startAttempt(courseSlug, itemId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.assessment.quiz(courseSlug, itemId),
      })
    },
  })
}

export function useAttempt(attemptId: string) {
  return useQuery({
    queryKey: queryKeys.assessment.attempt(attemptId),
    queryFn: () => assessmentService.attempt(attemptId),
    enabled: Boolean(attemptId),
    // The attempt is the learner's own working copy; refetching would fight their typing.
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 0,
  })
}

export function useSaveAnswer(attemptId: string) {
  return useMutation({
    mutationFn: (payload: { questionId: string; value?: AnswerValue; flagged?: boolean }) =>
      assessmentService.saveAnswer(attemptId, payload),
  })
}

export function useSubmitAttempt(attemptId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: { answers: Record<string, AnswerValue>; flagged: string[] }) =>
      assessmentService.submitAttempt(attemptId, payload),
    onSuccess: () => invalidateProgress(queryClient),
  })
}

export function useAttemptResult(attemptId: string) {
  return useQuery({
    queryKey: queryKeys.assessment.attemptResult(attemptId),
    queryFn: () => assessmentService.attemptResult(attemptId),
    enabled: Boolean(attemptId),
  })
}

// --- Assignments -------------------------------------------------------------

export function useMyAssignments() {
  return useQuery({
    queryKey: queryKeys.assessment.assignments,
    queryFn: () => assessmentService.myAssignments(),
  })
}

export function useAssignment(courseSlug: string, itemId: string) {
  return useQuery({
    queryKey: queryKeys.assessment.assignment(courseSlug, itemId),
    queryFn: () => assessmentService.assignment(courseSlug, itemId),
    enabled: Boolean(courseSlug && itemId),
  })
}

export function useSubmitAssignment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ assignmentId, content }: { assignmentId: string; content: SubmissionContent }) =>
      assessmentService.submitAssignment(assignmentId, content),
    onSuccess: () => invalidateProgress(queryClient),
  })
}

// --- Labs --------------------------------------------------------------------

export function useLab(courseSlug: string, itemId: string) {
  return useQuery({
    queryKey: queryKeys.assessment.lab(courseSlug, itemId),
    queryFn: () => assessmentService.lab(courseSlug, itemId),
    enabled: Boolean(courseSlug && itemId),
  })
}

export function useSetChecklistItem(courseSlug: string, itemId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      labId,
      checklistItemId,
      checked,
    }: {
      labId: string
      checklistItemId: string
      checked: boolean
    }) => assessmentService.setChecklistItem(labId, checklistItemId, checked),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.assessment.lab(courseSlug, itemId) })
    },
  })
}

export function useRevealHint(courseSlug: string, itemId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ labId, stepId }: { labId: string; stepId: string }) =>
      assessmentService.revealHint(labId, stepId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.assessment.lab(courseSlug, itemId) })
    },
  })
}

export function useSubmitLab() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ labId, content }: { labId: string; content: SubmissionContent }) =>
      assessmentService.submitLab(labId, content),
    onSuccess: () => invalidateProgress(queryClient),
  })
}

// --- Challenges --------------------------------------------------------------

export function useChallenges(query: ChallengeQuery) {
  return useQuery({
    queryKey: queryKeys.assessment.challenges(query),
    queryFn: () => assessmentService.challenges(query),
    placeholderData: (previous) => previous,
  })
}

export function useChallengeTechnologies() {
  return useQuery({
    queryKey: queryKeys.assessment.challengeTechnologies,
    queryFn: () => assessmentService.challengeTechnologies(),
    staleTime: 5 * 60_000,
  })
}

export function useFeaturedChallenges() {
  return useQuery({
    queryKey: queryKeys.assessment.featuredChallenges,
    queryFn: () => assessmentService.featuredChallenges(),
  })
}

export function useChallenge(slug: string) {
  return useQuery({
    queryKey: queryKeys.assessment.challenge(slug),
    queryFn: () => assessmentService.challenge(slug),
    enabled: Boolean(slug),
  })
}

export function useSubmitChallenge(slug: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ challengeId, content }: { challengeId: string; content: SubmissionContent }) =>
      assessmentService.submitChallenge(challengeId, content),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.assessment.challenge(slug) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
    },
  })
}

// --- Notifications -----------------------------------------------------------

export function useNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications,
    queryFn: () => assessmentService.notifications(),
    refetchInterval: 60_000,
  })
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, read }: { id: string; read: boolean }) =>
      assessmentService.markNotificationRead(id, read),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
    },
  })
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => assessmentService.markAllNotificationsRead(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
    },
  })
}
