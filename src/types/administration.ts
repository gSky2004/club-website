/**
 * Administration: membership, people, catalogue oversight, reporting and settings (Phase 6).
 *
 * Administration is mostly about other people's records, so almost every type here carries
 * who did what and when. The activity log is not decoration: a membership or role change
 * that cannot be traced to a person is not accountable (FR-1113, BR-002).
 */

import type { PublicationStatus } from '@/types/catalogue'
import type { MembershipStatus, Role, User } from '@/types/user'

// --- Dashboard ----------------------------------------------------------------

export interface AdminSignal {
  label: string
  value: number
  hint: string
  tone: 'neutral' | 'warning' | 'danger'
  to: string
}

export interface InstructorWorkload {
  userId: string
  fullName: string
  courses: number
  students: number
  pendingReviews: number
  /** Pending reviews relative to the busiest instructor, 0–100. */
  load: number
}

export interface CompletionPoint {
  month: string
  enrolled: number
  completed: number
}

export interface AdminDashboardView {
  pendingRequests: number
  unreviewedSubmissions: number
  inactiveMembers: number
  activeMembers: number
  instructorCount: number
  publishedCourses: number
  draftCourses: number
  /** The five longest-waiting applications, for the queue preview. */
  requests: MembershipRequest[]
  completionTrend: CompletionPoint[]
  workload: InstructorWorkload[]
  needsHelp: Array<{
    userId: string
    fullName: string
    courseTitle: string
    progressPercent: number
    reason: string
  }>
  recentActivity: ActivityEntry[]
}

// --- Membership ----------------------------------------------------------------

export interface MembershipRequest {
  userId: string
  fullName: string
  email: string
  registrationNumber: string
  programme: string
  yearOfStudy: number
  interests: string[]
  skillLevel: User['skillLevel']
  requestedAt: string
  /** Whole days the applicant has been waiting. */
  waitingDays: number
  /** Set when this account was rejected before and is applying again (BR-004). */
  previouslyRejected: boolean
}

export interface BulkDecision {
  approved: string[]
  failed: Array<{ userId: string; reason: string }>
}

// --- People ---------------------------------------------------------------------

export interface MemberRow {
  userId: string
  fullName: string
  email: string
  registrationNumber: string
  programme: string
  yearOfStudy: number
  roles: Role[]
  membershipStatus: MembershipStatus
  joinedAt: string
  lastActiveAt: string | null
  enrolments: number
  /** Null when the member has completed nothing that carries a score. */
  averageScore: number | null
}

export interface MemberQuery {
  q?: string
  status?: MembershipStatus | undefined
  role?: Role | undefined
  programme?: string | undefined
  year?: number | undefined
  page?: number
  pageSize?: number
}

export interface MemberPage {
  rows: MemberRow[]
  total: number
  page: number
  pageSize: number
  /** Every programme present in the member list, for the filter. */
  programmes: string[]
}

export interface MemberDetail {
  member: User
  /** Why the account is in its current state, when a reason was recorded. */
  statusReason?: string
  enrolments: Array<{
    courseSlug: string
    courseTitle: string
    progressPercent: number
    enrolledAt: string
    lastActiveAt: string | null
  }>
  submissions: Array<{
    id: string
    title: string
    courseTitle: string
    submittedAt: string
    status: string
    score?: number
  }>
  averageScore: number | null
  activity: ActivityEntry[]
  /** Roles this administrator is allowed to grant or revoke (BR-011, BR-012). */
  assignableRoles: Role[]
}

// --- Catalogue oversight ----------------------------------------------------------

export interface AdminCourseRow {
  slug: string
  title: string
  category: string
  status: PublicationStatus
  instructorId: string
  instructorName: string
  enrolledCount: number
  moduleCount: number
  itemCount: number
  updatedAt: string
  /** Empty when the course could be published as it stands (BR-073). */
  publishBlockers: string[]
}

export interface AdminPathRow {
  slug: string
  title: string
  courseSlugs: string[]
  courseTitles: string[]
  enrolledCount: number
  missingCourses: string[]
}

export interface InstructorOption {
  userId: string
  fullName: string
  courses: number
}

// --- Announcements ------------------------------------------------------------------

export interface AdminAnnouncement {
  id: string
  title: string
  body: string
  scope: 'global' | 'course'
  courseSlug?: string
  courseTitle?: string
  authorName: string
  publishedAt: string
  /** How many members were notified when it was posted. */
  reach: number
}

// --- Reporting and analytics ----------------------------------------------------------

export type ReportKind = 'membership' | 'completion' | 'submissions' | 'engagement'

export const reportLabel: Record<ReportKind, string> = {
  membership: 'Membership',
  completion: 'Course completion',
  submissions: 'Submissions and marking',
  engagement: 'Engagement',
}

export interface ReportTable {
  kind: ReportKind
  title: string
  description: string
  generatedAt: string
  columns: string[]
  rows: Array<Array<string | number>>
  /** One line of what the table says, so a reader is not left to infer it. */
  summary: string
}

export interface PlatformAnalytics {
  members: { total: number; active: number; pending: number; suspended: number; rejected: number }
  learning: {
    enrolments: number
    completions: number
    averageCourseProgress: number
    coursesPublished: number
  }
  assessment: {
    attempts: number
    passRate: number
    submissions: number
    awaitingReview: number
    averageTurnaroundDays: number | null
  }
  byProgramme: Array<{ programme: string; members: number; averageProgress: number }>
  completionTrend: CompletionPoint[]
}

// --- Activity log -------------------------------------------------------------------

export type ActivityAction =
  | 'membership.approved'
  | 'membership.rejected'
  | 'member.suspended'
  | 'member.reactivated'
  | 'roles.changed'
  | 'instructor.assigned'
  | 'course.published'
  | 'course.unpublished'
  | 'submission.graded'
  | 'attempt.marked'
  | 'announcement.published'
  | 'settings.changed'
  | 'path.changed'

export const activityActionLabel: Record<ActivityAction, string> = {
  'membership.approved': 'Membership approved',
  'membership.rejected': 'Membership rejected',
  'member.suspended': 'Member suspended',
  'member.reactivated': 'Member reactivated',
  'roles.changed': 'Roles changed',
  'instructor.assigned': 'Instructor assigned',
  'course.published': 'Course published',
  'course.unpublished': 'Course moved to draft',
  'submission.graded': 'Submission marked',
  'attempt.marked': 'Quiz marked',
  'announcement.published': 'Announcement published',
  'settings.changed': 'Settings changed',
  'path.changed': 'Learning path changed',
}

export interface ActivityEntry {
  id: string
  at: string
  actorId: string
  actorName: string
  action: ActivityAction
  targetType: 'member' | 'course' | 'path' | 'submission' | 'attempt' | 'announcement' | 'platform'
  targetId: string
  /** Written for a reader, not assembled from the fields at display time. */
  summary: string
}

export interface ActivityQuery {
  action?: ActivityAction | undefined
  actorId?: string | undefined
  q?: string
}

// --- Platform settings ------------------------------------------------------------

export interface PlatformSettings {
  /** The platform name is configurable (FR-1114, §8.2 of the brief). */
  platformName: string
  institution: string
  tagline: string
  supportEmail: string
  /** Closing registration leaves sign-in working but refuses new applications. */
  registrationOpen: boolean
  /** Off means a new member is active immediately; on is the club's default (BR-001). */
  requireApproval: boolean
  /** Days of silence before the monitoring rules flag a member (FR-1017). */
  inactivityDays: number
}
