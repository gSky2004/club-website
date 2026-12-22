/**
 * Hooks for the learning experience.
 *
 * Every mutation invalidates by key rather than clearing the cache, which is what keeps
 * the dashboard, My Courses, the curriculum and the path roadmap agreeing after a lesson
 * is completed (journey J7).
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { learningService } from '@/services/learning.service'
import { queryKeys } from '@/services/query-keys'

export function useDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: () => learningService.dashboard(),
  })
}

export function useMyCourses() {
  return useQuery({
    queryKey: queryKeys.learning.myCourses,
    queryFn: () => learningService.myCourses(),
  })
}

export function useLearnerCourse(slug: string) {
  return useQuery({
    queryKey: queryKeys.learning.course(slug),
    queryFn: () => learningService.course(slug),
    enabled: Boolean(slug),
  })
}

export function useCourseItem(courseSlug: string, itemId: string) {
  return useQuery({
    queryKey: queryKeys.learning.item(courseSlug, itemId),
    queryFn: () => learningService.item(courseSlug, itemId),
    enabled: Boolean(courseSlug && itemId),
  })
}

export function usePathProgress(slug: string) {
  return useQuery({
    queryKey: queryKeys.learning.path(slug),
    queryFn: () => learningService.pathProgress(slug),
    enabled: Boolean(slug),
  })
}

/** Everything a completion changes: progress appears in all four of these places. */
function invalidateProgress(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.learning.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
  void queryClient.invalidateQueries({ queryKey: queryKeys.courses.all })
}

export function useProgressAnalytics() {
  return useQuery({
    queryKey: queryKeys.learning.analytics,
    queryFn: () => learningService.progressAnalytics(),
  })
}

export function useEnrol() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (courseSlug: string) => learningService.enrol(courseSlug),
    onSuccess: () => invalidateProgress(queryClient),
  })
}

export function useSetCompletion(courseSlug: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ itemId, complete }: { itemId: string; complete: boolean }) =>
      learningService.setCompletion(courseSlug, itemId, complete),
    onSuccess: () => invalidateProgress(queryClient),
  })
}

export function useToggleBookmark(courseSlug: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (itemId: string) => learningService.toggleBookmark(courseSlug, itemId),
    onSuccess: (_data, itemId) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.learning.item(courseSlug, itemId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.learning.course(courseSlug) })
    },
  })
}

export function useSaveNote() {
  return useMutation({
    mutationFn: ({ itemId, body }: { itemId: string; body: string }) =>
      learningService.saveNote(itemId, body),
  })
}

export function useReportContentIssue(courseSlug: string) {
  return useMutation({
    mutationFn: ({ itemId, description }: { itemId: string; description: string }) =>
      learningService.reportContentIssue(courseSlug, itemId, description),
  })
}

export function useSaveResumePoint(courseSlug: string) {
  return useMutation({
    mutationFn: ({ itemId, scrollRatio }: { itemId: string; scrollRatio?: number }) =>
      learningService.saveResumePoint(courseSlug, itemId, scrollRatio),
  })
}
