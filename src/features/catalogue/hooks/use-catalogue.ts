/**
 * The hook layer between components and services (docs/frontend-architecture.md §3).
 * Components never call a service directly, and never import mock data.
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { catalogueService, type CourseQuery } from '@/services/catalogue.service'
import { queryKeys } from '@/services/query-keys'

export function useCourses(query: CourseQuery) {
  return useQuery({
    queryKey: queryKeys.courses.list(query),
    queryFn: () => catalogueService.listCourses(query),
    // Keeps the previous page on screen while the next one loads, instead of flashing empty.
    placeholderData: (previous) => previous,
  })
}

export function useCourse(slug: string) {
  return useQuery({
    queryKey: queryKeys.courses.detail(slug),
    queryFn: () => catalogueService.getCourse(slug),
    enabled: Boolean(slug),
  })
}

export function useCourseCategories() {
  return useQuery({
    queryKey: queryKeys.courses.categories,
    queryFn: () => catalogueService.categories(),
    staleTime: 5 * 60_000,
  })
}

export function usePaths() {
  return useQuery({
    queryKey: queryKeys.paths.list,
    queryFn: () => catalogueService.listPaths(),
  })
}

export function usePath(slug: string) {
  return useQuery({
    queryKey: queryKeys.paths.detail(slug),
    queryFn: () => catalogueService.getPath(slug),
    enabled: Boolean(slug),
  })
}

export function useEvents() {
  return useQuery({
    queryKey: queryKeys.events.list,
    queryFn: () => catalogueService.listEvents(),
  })
}

export function useProjects() {
  return useQuery({
    queryKey: queryKeys.projects.list,
    queryFn: () => catalogueService.listProjects(),
  })
}

export function useEventRegistration() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (eventId: string) => catalogueService.registerForEvent(eventId),
    onSuccess: () => {
      // Invalidate precisely what changed, by key, rather than clearing the cache.
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.all })
    },
  })
}
