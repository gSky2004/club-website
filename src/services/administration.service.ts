/** Administration: membership, people, catalogue, reporting and settings (api-contracts §5.2). */

import { api } from '@/services/api/client'
import type {
  ActivityEntry,
  ActivityQuery,
  AdminAnnouncement,
  AdminCourseRow,
  AdminDashboardView,
  AdminPathRow,
  BulkDecision,
  InstructorOption,
  MemberDetail,
  MemberPage,
  MemberQuery,
  MembershipRequest,
  PlatformAnalytics,
  PlatformSettings,
  ReportKind,
  ReportTable,
} from '@/types/administration'
import type { MembershipStatus, Role } from '@/types/user'

export const administrationService = {
  dashboard: () => api.get<AdminDashboardView>('/admin/dashboard'),

  requests: () => api.get<MembershipRequest[]>('/admin/membership-requests'),
  approve: (userId: string) =>
    api.post<{ userId: string }>(`/admin/membership-requests/${userId}/approve`, {}),
  reject: (userId: string, reason: string) =>
    api.post<{ userId: string }>(`/admin/membership-requests/${userId}/reject`, { reason }),
  approveBulk: (userIds: string[]) =>
    api.post<BulkDecision>('/admin/membership-requests/approve-bulk', { userIds }),

  members: (query: MemberQuery = {}) =>
    api.get<MemberPage>('/admin/members', {
      ...(query.q ? { q: query.q } : {}),
      ...(query.status ? { status: query.status as MembershipStatus } : {}),
      ...(query.role ? { role: query.role as Role } : {}),
      ...(query.programme ? { programme: query.programme } : {}),
      ...(query.year ? { year: query.year } : {}),
      ...(query.page ? { page: query.page } : {}),
    }),
  member: (userId: string) => api.get<MemberDetail>(`/admin/members/${userId}`),
  suspend: (userId: string, reason: string) =>
    api.post<{ userId: string }>(`/admin/members/${userId}/suspend`, { reason }),
  reactivate: (userId: string) =>
    api.post<{ userId: string }>(`/admin/members/${userId}/reactivate`, {}),
  setRoles: (userId: string, roles: Role[]) =>
    api.put<{ roles: Role[] }>(`/admin/members/${userId}/roles`, { roles }),

  courses: () =>
    api.get<{ courses: AdminCourseRow[]; instructors: InstructorOption[] }>('/admin/courses'),
  assignInstructor: (slug: string, instructorId: string) =>
    api.put<{ slug: string }>(`/admin/courses/${slug}/instructor`, { instructorId }),
  setCoursePublication: (slug: string, published: boolean) =>
    api.put<{ status: string; blockers: string[] }>(`/admin/courses/${slug}/publication`, {
      published,
    }),

  paths: () =>
    api.get<{ paths: AdminPathRow[]; courses: Array<{ slug: string; title: string }> }>(
      '/admin/paths',
    ),
  setPathCourses: (slug: string, courseSlugs: string[]) =>
    api.put<{ slug: string }>(`/admin/paths/${slug}/courses`, { courseSlugs }),

  announcements: () => api.get<AdminAnnouncement[]>('/admin/announcements'),
  publishAnnouncement: (payload: { title: string; body: string }) =>
    api.post<{ id: string }>('/admin/announcements', payload),
  deleteAnnouncement: (id: string) => api.delete<{ deleted: true }>(`/admin/announcements/${id}`),

  report: (kind: ReportKind) => api.get<ReportTable>(`/admin/reports/${kind}`),
  analytics: () => api.get<PlatformAnalytics>('/admin/analytics'),
  activity: (query: ActivityQuery = {}) =>
    api.get<{ entries: ActivityEntry[]; actors: Array<{ id: string; name: string }> }>(
      '/admin/activity',
      { ...query },
    ),

  settings: () => api.get<PlatformSettings>('/admin/settings'),
  saveSettings: (payload: PlatformSettings) =>
    api.put<PlatformSettings>('/admin/settings', payload),
  administrators: () =>
    api.get<
      Array<{
        userId: string
        fullName: string
        email: string
        roles: Role[]
        membershipStatus: MembershipStatus
        permissions: number
        lastActiveAt: string | null
      }>
    >('/admin/system/admins'),
}
