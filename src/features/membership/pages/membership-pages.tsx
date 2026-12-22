import { Link } from 'react-router'
import {
  BookOpen,
  Clock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldAlert,
  ShieldX,
  UserCheck,
} from 'lucide-react'

import { AuthLayout } from '@/app/layouts/auth-layout'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/features/auth/auth-context'
import { formatRelative } from '@/lib/dates'

/**
 * Membership status pages (FR-106).
 *
 * Each one states the state, why the member is seeing it, and the single thing they can do
 * next. None of them exposes learning content (BR-001).
 */

function SignOutButton() {
  const { signOut } = useAuth()
  return (
    <Button variant="ghost" onClick={() => void signOut()}>
      <LogOut aria-hidden="true" />
      Sign out
    </Button>
  )
}

export function MembershipPendingPage() {
  const { user, refresh } = useAuth()

  return (
    <AuthLayout
      title="Your application is being reviewed"
      description="Thank you for applying. A club administrator checks every application by hand."
    >
      <div className="flex flex-col gap-6">
        <Alert tone="info" title="Pending approval">
          <p>
            We are confirming your registration number against the student record. This usually
            takes up to two working days.
            {user ? <> You applied {formatRelative(user.joinedAt).replace('in ', '')}.</> : null}
          </p>
        </Alert>

        <Card>
          <CardContent className="flex flex-col gap-4">
            <h2 className="text-card text-ink">While you wait</h2>
            <ul className="text-small text-muted flex flex-col gap-3">
              <li className="flex gap-2.5">
                <Mail className="text-subtle mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Confirm your email address so we can reach you with the decision.
              </li>
              <li className="flex gap-2.5">
                <BookOpen className="text-subtle mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Browse the course catalogue and decide which path you want to start.
              </li>
              <li className="flex gap-2.5">
                <Clock className="text-subtle mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Set aside four to six hours a week — that is the pace most members keep.
              </li>
            </ul>

            <div className="border-line flex flex-wrap gap-2 border-t pt-4">
              <Button asChild variant="secondary" size="sm">
                <Link to="/courses">Browse courses</Link>
              </Button>
              <Button asChild variant="secondary" size="sm">
                <Link to="/verify-email">Confirm my email</Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={() => void refresh()}>
                <RefreshCw aria-hidden="true" />
                Check for an update
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="border-line flex items-center justify-between gap-3 border-t pt-4">
          <p className="text-caption text-subtle">
            Applied by mistake, or used the wrong details? Sign out and apply again.
          </p>
          <SignOutButton />
        </div>
      </div>
    </AuthLayout>
  )
}

export function MembershipRejectedPage() {
  const { user } = useAuth()

  return (
    <AuthLayout
      title="Your application was not approved"
      description="This is not a judgement of you — it usually means a detail did not match our records."
    >
      <div className="flex flex-col gap-6">
        <Alert tone="warning" title="The reason given" live>
          <p>
            {user?.statusReason ??
              'No reason was recorded. Contact the club leadership and they will explain.'}
          </p>
        </Alert>

        <Card>
          <CardContent className="flex flex-col gap-4">
            <h2 className="text-card text-ink flex items-center gap-2">
              <ShieldX className="text-warning size-4" aria-hidden="true" />
              What you can do
            </h2>
            <ul className="text-small text-muted flex list-inside list-disc flex-col gap-2">
              <li>Check the registration number on your student ID and apply again with it.</li>
              <li>Use your institutional email address if you have one.</li>
              <li>If you believe this is a mistake, write to the club leadership.</li>
            </ul>
            <div className="border-line flex flex-wrap gap-2 border-t pt-4">
              <Button asChild size="sm">
                <Link to="/register">Apply again</Link>
              </Button>
              <Button asChild variant="secondary" size="sm">
                <Link to="/contact">Contact the club</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="border-line flex justify-end border-t pt-4">
          <SignOutButton />
        </div>
      </div>
    </AuthLayout>
  )
}

export function MembershipSuspendedPage() {
  const { user } = useAuth()

  return (
    <AuthLayout
      title="Your account is suspended"
      description="Access to learning content is paused. Nothing you have completed has been deleted."
    >
      <div className="flex flex-col gap-6">
        <Alert tone="danger" title="Why this happened" live>
          <p>
            {user?.statusReason ??
              'No reason was recorded. Contact the club leadership and they will explain.'}
          </p>
        </Alert>

        <Card>
          <CardContent className="flex flex-col gap-4">
            <h2 className="text-card text-ink flex items-center gap-2">
              <ShieldAlert className="text-danger size-4" aria-hidden="true" />
              Your work is safe
            </h2>
            <p className="text-small text-muted">
              Your progress, submissions and grades are preserved. If the suspension is lifted,
              everything returns exactly as you left it (BR-005, BR-006).
            </p>
            <div className="border-line flex flex-wrap gap-2 border-t pt-4">
              <Button asChild size="sm">
                <Link to="/contact">Contact the club leadership</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="border-line flex justify-end border-t pt-4">
          <SignOutButton />
        </div>
      </div>
    </AuthLayout>
  )
}

/** Reached when a signed-in user opens a route their roles do not allow (FR-112). */
export function UnauthorisedPage() {
  const { user, roles } = useAuth()

  return (
    <AuthLayout
      title="You do not have access to that page"
      description="Your account does not hold the role that page requires."
    >
      <div className="flex flex-col gap-6">
        <Alert tone="warning" title="Nothing was loaded">
          <p>
            The page was blocked before any of its data was requested. If you believe you should
            have access, an administrator can change your role.
          </p>
        </Alert>

        <Card>
          <CardContent className="flex flex-col gap-2">
            <h2 className="text-card text-ink">Your account</h2>
            <dl className="text-small grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt className="text-subtle">Signed in as</dt>
              <dd className="text-ink">{user?.fullName ?? 'Not signed in'}</dd>
              <dt className="text-subtle">Roles</dt>
              <dd className="text-ink">{roles.length > 0 ? roles.join(', ') : 'none'}</dd>
            </dl>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/app">
              <UserCheck aria-hidden="true" />
              Back to my dashboard
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to="/contact">Request access</Link>
          </Button>
        </div>
      </div>
    </AuthLayout>
  )
}
