import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'

import { useAuth } from '@/features/auth/auth-context'
import type { Permission } from '@/lib/permissions'
import { RouteFallback } from '@/components/feedback/route-fallback'
import type { Role } from '@/types/user'

/**
 * Guards compose, outermost first (docs/frontend-architecture.md §4):
 *   RequireAuth → RequireActive → RequireOnboarded → RequirePermission
 *
 * They shape the interface. They are not security: the backend must re-check every
 * request (BR-017, docs/api-contracts.md §6).
 */

function Loading() {
  return (
    <div className="mx-auto w-full max-w-[var(--width-app)] px-4 py-10">
      <RouteFallback />
    </div>
  )
}

/** Signed in, or redirected to login with the intended destination preserved (FR-111). */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Loading />

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }

  return <>{children}</>
}

/** An approved member, or sent to the page explaining their status (FR-106, BR-001). */
export function RequireActive({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />

  switch (user.membershipStatus) {
    case 'pending':
      return <Navigate to="/membership/pending" replace />
    case 'rejected':
      return <Navigate to="/membership/rejected" replace />
    case 'suspended':
      return <Navigate to="/membership/suspended" replace />
    default:
      return <>{children}</>
  }
}

/** Onboarding finished, or resumed at the step they stopped on (FR-107). */
export function RequireOnboarded({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />

  const nextStep = user.onboarding.nextStep
  if (nextStep) return <Navigate to={`/onboarding/${nextStep}`} replace />

  return <>{children}</>
}

/**
 * Blocks before the protected data is ever requested, and explains the refusal rather
 * than rendering a blank page (FR-112, journey J8).
 */
export function RequirePermission({
  permission,
  role,
  children,
}: {
  permission?: Permission
  role?: Role
  children: ReactNode
}) {
  const { can, hasRole, loading } = useAuth()

  if (loading) return <Loading />

  const permitted = (!permission || can(permission)) && (!role || hasRole(role))
  if (!permitted) return <Navigate to="/unauthorised" replace />

  return <>{children}</>
}

/** Keeps a signed-in member away from the login and registration pages. */
export function RedirectIfAuthenticated({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading, user } = useAuth()

  if (loading) return <Loading />

  if (isAuthenticated && user) {
    if (user.membershipStatus !== 'active') return <Navigate to="/membership/pending" replace />
    if (user.onboarding.nextStep) {
      return <Navigate to={`/onboarding/${user.onboarding.nextStep}`} replace />
    }
    return <Navigate to="/app" replace />
  }

  return <>{children}</>
}
