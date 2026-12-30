import { Suspense, lazy, type ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router'

import { AppLayout } from '@/app/layouts/app-layout'
import { PublicLayout } from '@/app/layouts/public-layout'
import {
  adminNav,
  instructorNav,
  studentNav,
  withMembershipBadge,
  withReviewBadge,
  type NavSection,
  type Workspace,
} from '@/app/router/navigation'
import { RouteFallback } from '@/components/feedback/route-fallback'
import { useAdminDashboard } from '@/features/administration/hooks/use-administration'
import { useInstructorDashboard } from '@/features/instructor/hooks/use-instructor'
import type { Crumb } from '@/components/navigation/top-bar'
import {
  RedirectIfAuthenticated,
  RequireActive,
  RequireAuth,
  RequireOnboarded,
  RequirePermission,
} from '@/features/auth/components/guards'
import { useAuth } from '@/features/auth/auth-context'
import { roleLabel, type Role } from '@/types/user'

/*
 * Route-level code splitting (ADR-004, ADR-012): a student never downloads the instructor
 * or administration bundles, and Recharts loads only with the screens that chart data.
 */
const HomePage = lazy(async () => ({
  default: (await import('@/features/public-site/pages/home-page')).HomePage,
}))
const AboutPage = lazy(async () => ({
  default: (await import('@/features/public-site/pages/about-page')).AboutPage,
}))
const CourseCataloguePage = lazy(async () => ({
  default: (await import('@/features/public-site/pages/courses-page')).CourseCataloguePage,
}))
const CourseDetailPage = lazy(async () => ({
  default: (await import('@/features/public-site/pages/courses-page')).CourseDetailPage,
}))
const LearningPathsPage = lazy(async () => ({
  default: (await import('@/features/public-site/pages/paths-page')).LearningPathsPage,
}))
const LearningPathDetailPage = lazy(async () => ({
  default: (await import('@/features/public-site/pages/paths-page')).LearningPathDetailPage,
}))
const EventsPage = lazy(async () => ({
  default: (await import('@/features/public-site/pages/community-pages')).EventsPage,
}))
const ProjectsPage = lazy(async () => ({
  default: (await import('@/features/public-site/pages/community-pages')).ProjectsPage,
}))
const VerifyCertificatePage = lazy(async () => ({
  default: (await import('@/features/public-site/pages/community-pages')).VerifyCertificatePage,
}))
const ContactPage = lazy(async () => ({
  default: (await import('@/features/public-site/pages/community-pages')).ContactPage,
}))
const PrototypeIndex = lazy(async () => ({
  default: (await import('@/features/public-site/pages/prototype-index')).PrototypeIndex,
}))
const NotFoundPage = lazy(async () => ({
  default: (await import('@/features/public-site/pages/placeholder-pages')).NotFoundPage,
}))
const NotBuiltYetPage = lazy(async () => ({
  default: (await import('@/features/public-site/pages/placeholder-pages')).NotBuiltYetPage,
}))

const LoginPage = lazy(async () => ({
  default: (await import('@/features/auth/pages/login-page')).LoginPage,
}))
const RegisterPage = lazy(async () => ({
  default: (await import('@/features/auth/pages/register-page')).RegisterPage,
}))
const ForgotPasswordPage = lazy(async () => ({
  default: (await import('@/features/auth/pages/account-recovery-pages')).ForgotPasswordPage,
}))
const ResetPasswordPage = lazy(async () => ({
  default: (await import('@/features/auth/pages/account-recovery-pages')).ResetPasswordPage,
}))
const VerifyEmailPage = lazy(async () => ({
  default: (await import('@/features/auth/pages/account-recovery-pages')).VerifyEmailPage,
}))

const MembershipPendingPage = lazy(async () => ({
  default: (await import('@/features/membership/pages/membership-pages')).MembershipPendingPage,
}))
const MembershipRejectedPage = lazy(async () => ({
  default: (await import('@/features/membership/pages/membership-pages')).MembershipRejectedPage,
}))
const MembershipSuspendedPage = lazy(async () => ({
  default: (await import('@/features/membership/pages/membership-pages')).MembershipSuspendedPage,
}))
const UnauthorisedPage = lazy(async () => ({
  default: (await import('@/features/membership/pages/membership-pages')).UnauthorisedPage,
}))
const OnboardingPage = lazy(async () => ({
  default: (await import('@/features/onboarding/pages/onboarding-page')).OnboardingPage,
}))

const AssignmentsListPage = lazy(async () => ({
  default: (await import('@/features/assessment/pages/assignment-pages')).AssignmentsListPage,
}))
const AssignmentDetailPage = lazy(async () => ({
  default: (await import('@/features/assessment/pages/assignment-pages')).AssignmentDetailPage,
}))
const LabPage = lazy(async () => ({
  default: (await import('@/features/assessment/pages/lab-page')).LabPage,
}))
const QuizInstructionsPage = lazy(async () => ({
  default: (await import('@/features/assessment/pages/quiz-pages')).QuizInstructionsPage,
}))
const QuizAttemptPage = lazy(async () => ({
  default: (await import('@/features/assessment/pages/quiz-pages')).QuizAttemptPage,
}))
const QuizResultPage = lazy(async () => ({
  default: (await import('@/features/assessment/pages/quiz-pages')).QuizResultPage,
}))
const ChallengesPage = lazy(async () => ({
  default: (await import('@/features/assessment/pages/challenge-pages')).ChallengesPage,
}))
const ChallengeDetailPage = lazy(async () => ({
  default: (await import('@/features/assessment/pages/challenge-pages')).ChallengeDetailPage,
}))
const ProgressPage = lazy(async () => ({
  default: (await import('@/features/progress/pages/progress-page')).ProgressPage,
}))
const NotificationsPage = lazy(async () => ({
  default: (await import('@/features/notifications/pages/notifications-page')).NotificationsPage,
}))
const MyCoursesPage = lazy(async () => ({
  default: (await import('@/features/learning/pages/my-courses-page')).MyCoursesPage,
}))
const CourseOverviewPage = lazy(async () => ({
  default: (await import('@/features/learning/pages/course-overview-page')).CourseOverviewPage,
}))
const AppCataloguePage = lazy(async () => ({
  default: (await import('@/features/learning/pages/app-catalogue-page')).AppCataloguePage,
}))
const MyPathsPage = lazy(async () => ({
  default: (await import('@/features/learning/pages/path-pages')).MyPathsPage,
}))
const PathRoadmapPage = lazy(async () => ({
  default: (await import('@/features/learning/pages/path-pages')).PathRoadmapPage,
}))
const StudentDashboard = lazy(async () => ({
  default: (await import('@/features/dashboard/pages/student-dashboard')).StudentDashboard,
}))
const InstructorDashboard = lazy(async () => ({
  default: (await import('@/features/instructor/pages/instructor-dashboard')).InstructorDashboard,
}))
const InstructorCoursesPage = lazy(async () => ({
  default: (await import('@/features/instructor/pages/courses-pages')).InstructorCoursesPage,
}))
const CourseBuilderPage = lazy(async () => ({
  default: (await import('@/features/instructor/pages/courses-pages')).CourseBuilderPage,
}))
const LessonEditorPage = lazy(async () => ({
  default: (await import('@/features/instructor/pages/content-editors')).LessonEditorPage,
}))
const AssignmentBuilderPage = lazy(async () => ({
  default: (await import('@/features/instructor/pages/content-editors')).AssignmentBuilderPage,
}))
const LabBuilderPage = lazy(async () => ({
  default: (await import('@/features/instructor/pages/content-editors')).LabBuilderPage,
}))
const QuizBuilderPage = lazy(async () => ({
  default: (await import('@/features/instructor/pages/quiz-builder-page')).QuizBuilderPage,
}))
const ReviewQueuePage = lazy(async () => ({
  default: (await import('@/features/instructor/pages/review-pages')).ReviewQueuePage,
}))
const GradeSubmissionPage = lazy(async () => ({
  default: (await import('@/features/instructor/pages/review-pages')).GradeSubmissionPage,
}))
const MarkAttemptPage = lazy(async () => ({
  default: (await import('@/features/instructor/pages/review-pages')).MarkAttemptPage,
}))
const QuestionBankPage = lazy(async () => ({
  default: (await import('@/features/instructor/pages/workspace-pages')).QuestionBankPage,
}))
const ChallengeBuilderPage = lazy(async () => ({
  default: (await import('@/features/instructor/pages/workspace-pages')).ChallengeBuilderPage,
}))
const StudentsPage = lazy(async () => ({
  default: (await import('@/features/instructor/pages/workspace-pages')).StudentsPage,
}))
const CourseAnnouncementsPage = lazy(async () => ({
  default: (await import('@/features/instructor/pages/workspace-pages')).CourseAnnouncementsPage,
}))
const AdminDashboard = lazy(async () => ({
  default: (await import('@/features/administration/pages/admin-dashboard')).AdminDashboard,
}))
const MembershipQueuePage = lazy(async () => ({
  default: (await import('@/features/administration/pages/people-pages')).MembershipQueuePage,
}))
const MembersPage = lazy(async () => ({
  default: (await import('@/features/administration/pages/people-pages')).MembersPage,
}))
const MemberDetailPage = lazy(async () => ({
  default: (await import('@/features/administration/pages/people-pages')).MemberDetailPage,
}))
const AdminCoursesPage = lazy(async () => ({
  default: (await import('@/features/administration/pages/platform-pages')).AdminCoursesPage,
}))
const AdminPathsPage = lazy(async () => ({
  default: (await import('@/features/administration/pages/platform-pages')).AdminPathsPage,
}))
const AdminInstructorsPage = lazy(async () => ({
  default: (await import('@/features/administration/pages/platform-pages')).AdminInstructorsPage,
}))
const AdminAnnouncementsPage = lazy(async () => ({
  default: (await import('@/features/administration/pages/platform-pages')).AdminAnnouncementsPage,
}))
const AdminReportsPage = lazy(async () => ({
  default: (await import('@/features/administration/pages/platform-pages')).AdminReportsPage,
}))
const AdminAnalyticsPage = lazy(async () => ({
  default: (await import('@/features/administration/pages/platform-pages')).AdminAnalyticsPage,
}))
const AdminActivityPage = lazy(async () => ({
  default: (await import('@/features/administration/pages/platform-pages')).AdminActivityPage,
}))
const AdminSettingsPage = lazy(async () => ({
  default: (await import('@/features/administration/pages/platform-pages')).AdminSettingsPage,
}))
const LessonWorkspace = lazy(async () => ({
  default: (await import('@/features/lessons/pages/lesson-workspace')).LessonWorkspace,
}))

function Loading({ children }: { children: ReactNode }) {
  return <Suspense fallback={<RouteFallback />}>{children}</Suspense>
}

function Public({ children }: { children: ReactNode }) {
  return (
    <PublicLayout>
      <Loading>{children}</Loading>
    </PublicLayout>
  )
}

/** The workspace shell, with the signed-in member's own identity and roles. */
function Workspace_({
  sections,
  workspace,
  crumbs,
  showMobileNav,
  children,
}: {
  sections: NavSection[]
  workspace: Workspace
  crumbs: Crumb[]
  showMobileNav?: boolean
  children: ReactNode
}) {
  const { user, roles } = useAuth()

  // The label shows the role that fits the workspace they are in, not the first role held.
  const roleForWorkspace: Role =
    workspace === 'admin'
      ? roles.includes('superadmin')
        ? 'superadmin'
        : 'admin'
      : workspace === 'instructor'
        ? 'instructor'
        : 'student'

  return (
    <AppLayout
      sections={sections}
      workspace={workspace}
      user={{
        fullName: user?.fullName ?? 'Member',
        role: roleLabel[roleForWorkspace],
      }}
      crumbs={crumbs}
      {...(showMobileNav === undefined ? {} : { showMobileNav })}
    >
      <Loading>{children}</Loading>
    </AppLayout>
  )
}

/** The teaching shell: the same workspace, with the live review count on the nav. */
function TeachingWorkspace({ crumbs, children }: { crumbs: Crumb[]; children: ReactNode }) {
  const dashboard = useInstructorDashboard()
  const sections = withReviewBadge(instructorNav, dashboard.data?.queueCount)

  return (
    <Workspace_ sections={sections} workspace="instructor" crumbs={crumbs} showMobileNav={false}>
      {children}
    </Workspace_>
  )
}

/** The administration shell, with the real number of waiting applications on the nav. */
function AdminWorkspace({ crumbs, children }: { crumbs: Crumb[]; children: ReactNode }) {
  const dashboard = useAdminDashboard()
  const sections = withMembershipBadge(adminNav, dashboard.data?.pendingRequests)

  return (
    <Workspace_ sections={sections} workspace="admin" crumbs={crumbs} showMobileNav={false}>
      {children}
    </Workspace_>
  )
}

/** Signed in, approved and onboarded — the gate every workspace route passes through. */
function Member({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      <RequireActive>
        <RequireOnboarded>{children}</RequireOnboarded>
      </RequireActive>
    </RequireAuth>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public site */}
      <Route
        path="/"
        element={
          <Public>
            <HomePage />
          </Public>
        }
      />
      <Route
        path="/about"
        element={
          <Public>
            <AboutPage />
          </Public>
        }
      />
      <Route
        path="/paths"
        element={
          <Public>
            <LearningPathsPage />
          </Public>
        }
      />
      <Route
        path="/paths/:slug"
        element={
          <Public>
            <LearningPathDetailPage />
          </Public>
        }
      />
      <Route
        path="/courses"
        element={
          <Public>
            <CourseCataloguePage />
          </Public>
        }
      />
      <Route
        path="/courses/:slug"
        element={
          <Public>
            <CourseDetailPage />
          </Public>
        }
      />
      <Route
        path="/projects"
        element={
          <Public>
            <ProjectsPage />
          </Public>
        }
      />
      <Route
        path="/events"
        element={
          <Public>
            <EventsPage />
          </Public>
        }
      />
      <Route
        path="/verify"
        element={
          <Public>
            <VerifyCertificatePage />
          </Public>
        }
      />
      <Route
        path="/contact"
        element={
          <Public>
            <ContactPage />
          </Public>
        }
      />
      <Route
        path="/preview"
        element={
          <Public>
            <PrototypeIndex />
          </Public>
        }
      />

      {/* Authentication */}
      <Route
        path="/login"
        element={
          <RedirectIfAuthenticated>
            <Loading>
              <LoginPage />
            </Loading>
          </RedirectIfAuthenticated>
        }
      />
      <Route
        path="/register"
        element={
          <RedirectIfAuthenticated>
            <Loading>
              <RegisterPage />
            </Loading>
          </RedirectIfAuthenticated>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <Loading>
            <ForgotPasswordPage />
          </Loading>
        }
      />
      <Route
        path="/reset-password"
        element={
          <Loading>
            <ResetPasswordPage />
          </Loading>
        }
      />
      <Route
        path="/verify-email"
        element={
          <RequireAuth>
            <Loading>
              <VerifyEmailPage />
            </Loading>
          </RequireAuth>
        }
      />

      {/* Membership status (FR-106) */}
      <Route
        path="/membership/pending"
        element={
          <RequireAuth>
            <Loading>
              <MembershipPendingPage />
            </Loading>
          </RequireAuth>
        }
      />
      <Route
        path="/membership/rejected"
        element={
          <RequireAuth>
            <Loading>
              <MembershipRejectedPage />
            </Loading>
          </RequireAuth>
        }
      />
      <Route
        path="/membership/suspended"
        element={
          <RequireAuth>
            <Loading>
              <MembershipSuspendedPage />
            </Loading>
          </RequireAuth>
        }
      />
      <Route
        path="/unauthorised"
        element={
          <RequireAuth>
            <Loading>
              <UnauthorisedPage />
            </Loading>
          </RequireAuth>
        }
      />

      {/* Onboarding (FR-107) */}
      <Route
        path="/onboarding/:step"
        element={
          <RequireAuth>
            <RequireActive>
              <Loading>
                <OnboardingPage />
              </Loading>
            </RequireActive>
          </RequireAuth>
        }
      />
      <Route path="/onboarding" element={<Navigate to="/onboarding/profile" replace />} />

      {/* Student workspace */}
      <Route
        path="/app"
        element={
          <Member>
            <Workspace_ sections={studentNav} workspace="student" crumbs={[{ label: 'Dashboard' }]}>
              <StudentDashboard />
            </Workspace_>
          </Member>
        }
      />
      <Route
        path="/app/courses"
        element={
          <Member>
            <Workspace_
              sections={studentNav}
              workspace="student"
              crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'My courses' }]}
            >
              <MyCoursesPage />
            </Workspace_>
          </Member>
        }
      />
      <Route
        path="/app/courses/:slug"
        element={
          <Member>
            <Workspace_
              sections={studentNav}
              workspace="student"
              crumbs={[
                { label: 'Dashboard', to: '/app' },
                { label: 'My courses', to: '/app/courses' },
                { label: 'Course' },
              ]}
            >
              <CourseOverviewPage />
            </Workspace_>
          </Member>
        }
      />
      <Route
        path="/app/catalogue"
        element={
          <Member>
            <Workspace_
              sections={studentNav}
              workspace="student"
              crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Catalogue' }]}
            >
              <AppCataloguePage />
            </Workspace_>
          </Member>
        }
      />
      <Route
        path="/app/catalogue/:slug"
        element={
          <Member>
            <Workspace_
              sections={studentNav}
              workspace="student"
              crumbs={[
                { label: 'Dashboard', to: '/app' },
                { label: 'Catalogue', to: '/app/catalogue' },
                { label: 'Course' },
              ]}
            >
              <CourseOverviewPage />
            </Workspace_>
          </Member>
        }
      />
      <Route
        path="/app/paths"
        element={
          <Member>
            <Workspace_
              sections={studentNav}
              workspace="student"
              crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Learning paths' }]}
            >
              <MyPathsPage />
            </Workspace_>
          </Member>
        }
      />
      <Route
        path="/app/paths/:slug"
        element={
          <Member>
            <Workspace_
              sections={studentNav}
              workspace="student"
              crumbs={[
                { label: 'Dashboard', to: '/app' },
                { label: 'Learning paths', to: '/app/paths' },
                { label: 'Roadmap' },
              ]}
            >
              <PathRoadmapPage />
            </Workspace_>
          </Member>
        }
      />
      <Route
        path="/app/assignments"
        element={
          <Member>
            <Workspace_
              sections={studentNav}
              workspace="student"
              crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Assignments' }]}
            >
              <AssignmentsListPage />
            </Workspace_>
          </Member>
        }
      />
      <Route
        path="/app/challenges"
        element={
          <Member>
            <Workspace_
              sections={studentNav}
              workspace="student"
              crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Challenges' }]}
            >
              <ChallengesPage />
            </Workspace_>
          </Member>
        }
      />
      <Route
        path="/app/challenges/:slug"
        element={
          <Member>
            <Workspace_
              sections={studentNav}
              workspace="student"
              crumbs={[
                { label: 'Dashboard', to: '/app' },
                { label: 'Challenges', to: '/app/challenges' },
                { label: 'Challenge' },
              ]}
            >
              <ChallengeDetailPage />
            </Workspace_>
          </Member>
        }
      />
      <Route
        path="/app/progress"
        element={
          <Member>
            <Workspace_
              sections={studentNav}
              workspace="student"
              crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'My progress' }]}
            >
              <ProgressPage />
            </Workspace_>
          </Member>
        }
      />
      <Route
        path="/app/notifications"
        element={
          <Member>
            <Workspace_
              sections={studentNav}
              workspace="student"
              crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Notifications' }]}
            >
              <NotificationsPage />
            </Workspace_>
          </Member>
        }
      />
      <Route
        path="/app/*"
        element={
          <Member>
            <Workspace_
              sections={studentNav}
              workspace="student"
              crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Not built yet' }]}
            >
              <NotBuiltYetPage
                title="This student screen is not built yet"
                phase="Phase 3 or 4"
                backTo="/app"
                backLabel="Back to dashboard"
              />
            </Workspace_>
          </Member>
        }
      />

      {/* Instructor workspace */}
      <Route
        path="/teach"
        element={
          <Member>
            <RequirePermission permission="submission.review">
              <TeachingWorkspace crumbs={[{ label: 'Teaching' }]}>
                <InstructorDashboard />
              </TeachingWorkspace>
            </RequirePermission>
          </Member>
        }
      />
      {[
        {
          path: '/teach/courses',
          crumb: 'My courses',
          element: <InstructorCoursesPage />,
          permission: 'course.edit' as const,
        },
        {
          path: '/teach/courses/:slug',
          crumb: 'Course builder',
          element: <CourseBuilderPage />,
          permission: 'course.edit' as const,
        },
        {
          path: '/teach/courses/:slug/lessons/:itemId',
          crumb: 'Lesson',
          element: <LessonEditorPage />,
          permission: 'lesson.manage' as const,
        },
        {
          path: '/teach/courses/:slug/quizzes/:itemId',
          crumb: 'Quiz builder',
          element: <QuizBuilderPage />,
          permission: 'quiz.manage' as const,
        },
        {
          path: '/teach/courses/:slug/assignments/:itemId',
          crumb: 'Assignment builder',
          element: <AssignmentBuilderPage />,
          permission: 'assignment.manage' as const,
        },
        {
          path: '/teach/courses/:slug/labs/:itemId',
          crumb: 'Lab builder',
          element: <LabBuilderPage />,
          permission: 'lab.manage' as const,
        },
        {
          path: '/teach/review',
          crumb: 'Review queue',
          element: <ReviewQueuePage />,
          permission: 'submission.review' as const,
        },
        {
          path: '/teach/review/submission/:submissionId',
          crumb: 'Marking',
          element: <GradeSubmissionPage />,
          permission: 'submission.grade' as const,
        },
        {
          path: '/teach/review/attempt/:attemptId',
          crumb: 'Marking',
          element: <MarkAttemptPage />,
          permission: 'submission.grade' as const,
        },
        {
          path: '/teach/questions',
          crumb: 'Question bank',
          element: <QuestionBankPage />,
          permission: 'question-bank.manage' as const,
        },
        {
          path: '/teach/challenges',
          crumb: 'Challenges',
          element: <ChallengeBuilderPage />,
          permission: 'challenge.manage' as const,
        },
        {
          path: '/teach/students',
          crumb: 'Students',
          element: <StudentsPage />,
          permission: 'student.monitor' as const,
        },
        {
          path: '/teach/announcements',
          crumb: 'Announcements',
          element: <CourseAnnouncementsPage />,
          permission: 'announcement.course' as const,
        },
      ].map((screen) => (
        <Route
          key={screen.path}
          path={screen.path}
          element={
            <Member>
              <RequirePermission permission={screen.permission}>
                <TeachingWorkspace
                  crumbs={[{ label: 'Teaching', to: '/teach' }, { label: screen.crumb }]}
                >
                  {screen.element}
                </TeachingWorkspace>
              </RequirePermission>
            </Member>
          }
        />
      ))}

      <Route
        path="/teach/*"
        element={
          <Member>
            <RequirePermission permission="submission.review">
              <TeachingWorkspace
                crumbs={[{ label: 'Teaching', to: '/teach' }, { label: 'Not built yet' }]}
              >
                <NotBuiltYetPage
                  title="This instructor screen is not built yet"
                  phase="Phase 5"
                  backTo="/teach"
                  backLabel="Back to teaching"
                />
              </TeachingWorkspace>
            </RequirePermission>
          </Member>
        }
      />

      {/* Administration */}
      <Route
        path="/admin"
        element={
          <Member>
            <RequirePermission permission="membership.approve">
              <AdminWorkspace crumbs={[{ label: 'Administration' }]}>
                <AdminDashboard />
              </AdminWorkspace>
            </RequirePermission>
          </Member>
        }
      />
      {[
        {
          path: '/admin/membership',
          crumb: 'Membership',
          element: <MembershipQueuePage />,
          permission: 'membership.approve' as const,
        },
        {
          path: '/admin/members',
          crumb: 'Members',
          element: <MembersPage />,
          permission: 'member.view.all' as const,
        },
        {
          path: '/admin/members/:userId',
          crumb: 'Member',
          element: <MemberDetailPage />,
          permission: 'member.view.all' as const,
        },
        {
          path: '/admin/instructors',
          crumb: 'Instructors',
          element: <AdminInstructorsPage />,
          permission: 'instructor.assign' as const,
        },
        {
          path: '/admin/courses',
          crumb: 'Courses',
          element: <AdminCoursesPage />,
          permission: 'instructor.assign' as const,
        },
        {
          path: '/admin/paths',
          crumb: 'Learning paths',
          element: <AdminPathsPage />,
          permission: 'path.manage' as const,
        },
        {
          path: '/admin/announcements',
          crumb: 'Announcements',
          element: <AdminAnnouncementsPage />,
          permission: 'announcement.global' as const,
        },
        {
          path: '/admin/reports',
          crumb: 'Reports',
          element: <AdminReportsPage />,
          permission: 'report.view' as const,
        },
        {
          path: '/admin/analytics',
          crumb: 'Analytics',
          element: <AdminAnalyticsPage />,
          permission: 'analytics.platform' as const,
        },
        {
          path: '/admin/activity',
          crumb: 'Activity log',
          element: <AdminActivityPage />,
          permission: 'activity-log.view' as const,
        },
        {
          path: '/admin/settings',
          crumb: 'Settings',
          element: <AdminSettingsPage />,
          permission: 'settings.platform' as const,
        },
      ].map((screen) => (
        <Route
          key={screen.path}
          path={screen.path}
          element={
            <Member>
              <RequirePermission permission={screen.permission}>
                <AdminWorkspace
                  crumbs={[{ label: 'Administration', to: '/admin' }, { label: screen.crumb }]}
                >
                  {screen.element}
                </AdminWorkspace>
              </RequirePermission>
            </Member>
          }
        />
      ))}

      <Route
        path="/admin/*"
        element={
          <Member>
            <RequirePermission permission="membership.approve">
              <AdminWorkspace
                crumbs={[{ label: 'Administration', to: '/admin' }, { label: 'Not built yet' }]}
              >
                <NotBuiltYetPage
                  title="This administration screen is not built yet"
                  phase="Phase 7 or 8"
                  backTo="/admin"
                  backLabel="Back to administration"
                />
              </AdminWorkspace>
            </RequirePermission>
          </Member>
        }
      />

      {/* Learning workspace — its own layout (ADR-005) */}
      <Route
        path="/learn/:courseSlug/assignment/:itemId"
        element={
          <Member>
            <Loading>
              <AssignmentDetailPage />
            </Loading>
          </Member>
        }
      />
      <Route
        path="/learn/:courseSlug/lab/:itemId"
        element={
          <Member>
            <Loading>
              <LabPage />
            </Loading>
          </Member>
        }
      />
      <Route
        path="/learn/:courseSlug/quiz/:itemId"
        element={
          <Member>
            <Loading>
              <QuizInstructionsPage />
            </Loading>
          </Member>
        }
      />
      <Route
        path="/learn/:courseSlug/quiz/:itemId/attempt/:attemptId"
        element={
          <Member>
            <Loading>
              <QuizAttemptPage />
            </Loading>
          </Member>
        }
      />
      <Route
        path="/learn/:courseSlug/quiz/:itemId/result/:attemptId"
        element={
          <Member>
            <Loading>
              <QuizResultPage />
            </Loading>
          </Member>
        }
      />
      <Route
        path="/learn/:courseSlug/:itemType/:itemId"
        element={
          <Member>
            <Suspense
              fallback={
                <div className="p-8">
                  <RouteFallback />
                </div>
              }
            >
              <LessonWorkspace />
            </Suspense>
          </Member>
        }
      />
      <Route
        path="/learn"
        element={<Navigate to="/learn/javascript-programming/lesson/i-js-8" replace />}
      />

      <Route
        path="*"
        element={
          <Public>
            <NotFoundPage />
          </Public>
        }
      />
    </Routes>
  )
}
