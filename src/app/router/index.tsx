import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'

import { AppLayout } from '@/app/layouts/app-layout'
import { PublicLayout } from '@/app/layouts/public-layout'
import { adminNav, instructorNav, studentNav } from '@/app/router/navigation'
import { NotBuiltYetPage, NotFoundPage } from '@/features/public-site/pages/placeholder-pages'
import { RouteFallback } from '@/components/feedback/route-fallback'
import { administrator, instructor, student } from '@/mocks/preview'

/*
 * Route-level code splitting (ADR-004): a student never downloads the instructor or
 * administration bundles, and Recharts loads only with the screens that chart data.
 */
const HomePage = lazy(async () => ({
  default: (await import('@/features/public-site/pages/home-page')).HomePage,
}))
const PrototypeIndex = lazy(async () => ({
  default: (await import('@/features/public-site/pages/prototype-index')).PrototypeIndex,
}))
const StudentDashboard = lazy(async () => ({
  default: (await import('@/features/dashboard/pages/student-dashboard')).StudentDashboard,
}))
const InstructorDashboard = lazy(async () => ({
  default: (await import('@/features/instructor/pages/instructor-dashboard')).InstructorDashboard,
}))
const AdminDashboard = lazy(async () => ({
  default: (await import('@/features/administration/pages/admin-dashboard')).AdminDashboard,
}))
const LessonWorkspace = lazy(async () => ({
  default: (await import('@/features/lessons/pages/lesson-workspace')).LessonWorkspace,
}))

/**
 * Phase 1 route tree: the five prototype screens plus honest placeholders for routes the
 * information architecture defines but later phases build.
 *
 * Route guards, lazy route modules and the real workspace switching arrive in Phase 2
 * (docs/information-architecture.md §2).
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <PublicLayout>
            <Suspense fallback={<RouteFallback />}>
              <HomePage />
            </Suspense>
          </PublicLayout>
        }
      />

      <Route
        path="/preview"
        element={
          <PublicLayout>
            <Suspense fallback={<RouteFallback />}>
              <PrototypeIndex />
            </Suspense>
          </PublicLayout>
        }
      />

      {/* Student workspace */}
      <Route
        path="/app"
        element={
          <AppLayout
            sections={studentNav}
            workspace="student"
            user={{ fullName: student.fullName, role: 'Student' }}
            crumbs={[{ label: 'Dashboard' }]}
            unreadCount={3}
          >
            <Suspense fallback={<RouteFallback />}>
              <StudentDashboard />
            </Suspense>
          </AppLayout>
        }
      />
      <Route
        path="/app/*"
        element={
          <AppLayout
            sections={studentNav}
            workspace="student"
            user={{ fullName: student.fullName, role: 'Student' }}
            crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Not built yet' }]}
          >
            <NotBuiltYetPage
              title="This student screen is not built yet"
              phase="Phase 3 or 4"
              backTo="/app"
              backLabel="Back to dashboard"
            />
          </AppLayout>
        }
      />

      {/* Instructor workspace */}
      <Route
        path="/teach"
        element={
          <AppLayout
            sections={instructorNav}
            workspace="instructor"
            user={{ fullName: instructor.fullName, role: 'Instructor' }}
            crumbs={[{ label: 'Teaching' }]}
            unreadCount={14}
            showMobileNav={false}
          >
            <Suspense fallback={<RouteFallback />}>
              <InstructorDashboard />
            </Suspense>
          </AppLayout>
        }
      />
      <Route
        path="/teach/*"
        element={
          <AppLayout
            sections={instructorNav}
            workspace="instructor"
            user={{ fullName: instructor.fullName, role: 'Instructor' }}
            crumbs={[{ label: 'Teaching', to: '/teach' }, { label: 'Not built yet' }]}
            showMobileNav={false}
          >
            <NotBuiltYetPage
              title="This instructor screen is not built yet"
              phase="Phase 5"
              backTo="/teach"
              backLabel="Back to teaching"
            />
          </AppLayout>
        }
      />

      {/* Administration */}
      <Route
        path="/admin"
        element={
          <AppLayout
            sections={adminNav}
            workspace="admin"
            user={{ fullName: administrator.fullName, role: 'Administrator' }}
            crumbs={[{ label: 'Administration' }]}
            unreadCount={9}
            showMobileNav={false}
          >
            <Suspense fallback={<RouteFallback />}>
              <AdminDashboard />
            </Suspense>
          </AppLayout>
        }
      />
      <Route
        path="/admin/*"
        element={
          <AppLayout
            sections={adminNav}
            workspace="admin"
            user={{ fullName: administrator.fullName, role: 'Administrator' }}
            crumbs={[{ label: 'Administration', to: '/admin' }, { label: 'Not built yet' }]}
            showMobileNav={false}
          >
            <NotBuiltYetPage
              title="This administration screen is not built yet"
              phase="Phase 6"
              backTo="/admin"
              backLabel="Back to administration"
            />
          </AppLayout>
        }
      />

      {/* Learning workspace — its own layout (ADR-005) */}
      <Route
        path="/learn/:courseSlug/:itemType/:itemId"
        element={
          <Suspense
            fallback={
              <div className="p-8">
                <RouteFallback />
              </div>
            }
          >
            <LessonWorkspace />
          </Suspense>
        }
      />
      <Route
        path="/learn"
        element={<Navigate to="/learn/javascript-programming/lesson/i8" replace />}
      />

      {/* Public routes the catalogue links to, pending Phase 2 */}
      <Route
        path="/:page"
        element={
          <PublicLayout>
            <div className="mx-auto w-full max-w-[var(--width-app)] px-4 sm:px-6 lg:px-8">
              <NotBuiltYetPage
                title="This public page is not built yet"
                phase="Phase 2"
                backTo="/"
                backLabel="Back to home"
              />
            </div>
          </PublicLayout>
        }
      />

      <Route
        path="*"
        element={
          <PublicLayout>
            <NotFoundPage />
          </PublicLayout>
        }
      />
    </Routes>
  )
}
