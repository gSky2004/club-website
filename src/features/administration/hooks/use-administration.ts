/**
 * Hooks for the administration workspace.
 *
 * A membership or role decision changes what the member can reach, so it invalidates the
 * session alongside the administration views: the person it was done to must not keep a
 * stale idea of their own access.
 */

import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'

import { administrationService } from '@/services/administration.service'
import { queryKeys } from '@/services/query-keys'
import type {
  ActivityQuery,
  MemberQuery,
  PlatformSettings,
  ReportKind,
} from '@/types/administration'
import type { Role } from '@/types/user'

function invalidateAdministration(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.administration.all })
}

/** A decision about a person reaches their own screens as well as this one. */
function invalidateMemberFacing(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.session })
  void queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
  void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.all })
}

export function useAdminDashboard() {
  return useQuery({
    queryKey: queryKeys.administration.dashboard,
    queryFn: () => administrationService.dashboard(),
  })
}

// --- Membership -------------------------------------------------------------------

export function useMembershipRequests() {
  return useQuery({
    queryKey: queryKeys.administration.requests,
    queryFn: () => administrationService.requests(),
  })
}

export function useApproveMembership() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (userId: string) => administrationService.approve(userId),
    onSuccess: () => {
      invalidateAdministration(queryClient)
      invalidateMemberFacing(queryClient)
    },
  })
}

export function useRejectMembership() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (args: { userId: string; reason: string }) =>
      administrationService.reject(args.userId, args.reason),
    onSuccess: () => {
      invalidateAdministration(queryClient)
      invalidateMemberFacing(queryClient)
    },
  })
}

export function useApproveBulk() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (userIds: string[]) => administrationService.approveBulk(userIds),
    onSuccess: () => {
      invalidateAdministration(queryClient)
      invalidateMemberFacing(queryClient)
    },
  })
}

// --- People -----------------------------------------------------------------------

export function useMembers(query: MemberQuery) {
  return useQuery({
    queryKey: queryKeys.administration.members(query),
    queryFn: () => administrationService.members(query),
  })
}

export function useMember(userId: string) {
  return useQuery({
    queryKey: queryKeys.administration.member(userId),
    queryFn: () => administrationService.member(userId),
    enabled: Boolean(userId),
  })
}

export function useSuspendMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (args: { userId: string; reason: string }) =>
      administrationService.suspend(args.userId, args.reason),
    onSuccess: () => {
      invalidateAdministration(queryClient)
      invalidateMemberFacing(queryClient)
    },
  })
}

export function useReactivateMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (userId: string) => administrationService.reactivate(userId),
    onSuccess: () => {
      invalidateAdministration(queryClient)
      invalidateMemberFacing(queryClient)
    },
  })
}

export function useSetRoles() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (args: { userId: string; roles: Role[] }) =>
      administrationService.setRoles(args.userId, args.roles),
    onSuccess: () => {
      invalidateAdministration(queryClient)
      invalidateMemberFacing(queryClient)
    },
  })
}

// --- Catalogue --------------------------------------------------------------------

export function useAdminCourses() {
  return useQuery({
    queryKey: queryKeys.administration.courses,
    queryFn: () => administrationService.courses(),
  })
}

export function useAssignInstructor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (args: { slug: string; instructorId: string }) =>
      administrationService.assignInstructor(args.slug, args.instructorId),
    onSuccess: () => {
      invalidateAdministration(queryClient)
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.all })
    },
  })
}

export function useSetCoursePublication() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (args: { slug: string; published: boolean }) =>
      administrationService.setCoursePublication(args.slug, args.published),
    onSuccess: () => {
      invalidateAdministration(queryClient)
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.learning.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.all })
    },
  })
}

export function useAdminPaths() {
  return useQuery({
    queryKey: queryKeys.administration.paths,
    queryFn: () => administrationService.paths(),
  })
}

export function useSetPathCourses() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (args: { slug: string; courseSlugs: string[] }) =>
      administrationService.setPathCourses(args.slug, args.courseSlugs),
    onSuccess: () => {
      invalidateAdministration(queryClient)
      void queryClient.invalidateQueries({ queryKey: queryKeys.paths.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.learning.all })
    },
  })
}

// --- Announcements, reporting and settings ----------------------------------------------

export function useAdminAnnouncements() {
  return useQuery({
    queryKey: queryKeys.administration.announcements,
    queryFn: () => administrationService.announcements(),
  })
}

export function usePublishGlobalAnnouncement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: { title: string; body: string }) =>
      administrationService.publishAnnouncement(payload),
    onSuccess: () => {
      invalidateAdministration(queryClient)
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
    },
  })
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => administrationService.deleteAnnouncement(id),
    onSuccess: () => {
      invalidateAdministration(queryClient)
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
    },
  })
}

export function useReport(kind: ReportKind) {
  return useQuery({
    queryKey: queryKeys.administration.report(kind),
    queryFn: () => administrationService.report(kind),
  })
}

export function usePlatformAnalytics() {
  return useQuery({
    queryKey: queryKeys.administration.analytics,
    queryFn: () => administrationService.analytics(),
  })
}

export function useActivityLog(query: ActivityQuery) {
  return useQuery({
    queryKey: queryKeys.administration.activity(query),
    queryFn: () => administrationService.activity(query),
  })
}

export function usePlatformSettings() {
  return useQuery({
    queryKey: queryKeys.administration.settings,
    queryFn: () => administrationService.settings(),
  })
}

export function useSaveSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: PlatformSettings) => administrationService.saveSettings(payload),
    onSuccess: (settings) => {
      queryClient.setQueryData(queryKeys.administration.settings, settings)
      invalidateAdministration(queryClient)
    },
  })
}

export function useAdministrators() {
  return useQuery({
    queryKey: queryKeys.administration.administrators,
    queryFn: () => administrationService.administrators(),
  })
}
