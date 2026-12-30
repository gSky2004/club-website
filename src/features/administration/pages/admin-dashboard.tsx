import { Suspense, lazy } from 'react'
import { Link } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, ArrowRight, ClipboardCheck, ShieldCheck, UserCheck } from 'lucide-react'

import { EmptyState, ErrorState } from '@/components/feedback/states'
import { PageHeader, SectionHeader } from '@/components/shared/page-header'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminDashboard } from '@/features/administration/hooks/use-administration'
import { formatRelative } from '@/lib/dates'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'

// Recharts is heavy; the dashboard shell paints before the chart arrives (NFR-005).
const CompletionChart = lazy(async () => ({
  default: (await import('@/components/charts/completion-chart')).CompletionChart,
}))

/**
 * The club's operational screen, built from records rather than fixtures (closes B-217).
 *
 * It answers, in order: who is waiting on us, what is not being marked, who is drifting
 * away, and who is carrying the load.
 */
export function AdminDashboard() {
  const dashboard = useAdminDashboard()
  const queryClient = useQueryClient()

  if (dashboard.isPending) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    )
  }

  if (dashboard.isError) {
    return (
      <ErrorState
        title="We could not load the administration dashboard"
        description={messageFor(dashboard.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.administration.dashboard })
        }}
      />
    )
  }

  const data = dashboard.data
  const longestWait = data.requests[0]?.waitingDays ?? 0

  const signals = [
    {
      label: 'Pending registrations',
      value: data.pendingRequests,
      hint:
        data.pendingRequests === 0
          ? 'Nobody is waiting'
          : `Longest wait ${longestWait} ${longestWait === 1 ? 'day' : 'days'}`,
      tone: longestWait >= 7 ? 'danger' : data.pendingRequests > 0 ? 'warning' : 'neutral',
      to: '/admin/membership',
    },
    {
      label: 'Unreviewed submissions',
      value: data.unreviewedSubmissions,
      hint: `Across ${data.instructorCount} instructors`,
      tone: data.unreviewedSubmissions > 10 ? 'warning' : 'neutral',
      to: '/admin/reports',
    },
    {
      label: 'Inactive members',
      value: data.inactiveMembers,
      hint: 'No recorded activity in the configured window',
      tone: data.inactiveMembers > 0 ? 'warning' : 'neutral',
      to: '/admin/members',
    },
    {
      label: 'Active members',
      value: data.activeMembers,
      hint: `${data.publishedCourses} published courses, ${data.draftCourses} in draft`,
      tone: 'neutral',
      to: '/admin/members',
    },
  ]

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Administration"
        description="Club membership, catalogue and performance, counted from the records."
        actions={
          <Button asChild>
            <Link to="/admin/membership">
              <UserCheck aria-hidden="true" />
              Membership queue
            </Link>
          </Button>
        }
      />

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {signals.map((signal) => (
          <li key={signal.label}>
            <Link
              to={signal.to}
              className="border-line bg-surface hover:bg-sunken/60 flex h-full flex-col gap-1 rounded-lg border p-4 transition-colors"
            >
              <span className="text-caption text-subtle font-semibold tracking-wide uppercase">
                {signal.label}
              </span>
              <span className="flex items-baseline gap-2">
                <span className="text-title text-ink tabular-nums">{signal.value}</span>
                {signal.tone === 'danger' ? (
                  <Badge tone="danger" icon={<AlertTriangle aria-hidden="true" />}>
                    Overdue
                  </Badge>
                ) : signal.tone === 'warning' ? (
                  <Badge tone="warning">Review</Badge>
                ) : null}
              </span>
              <span className="text-caption text-subtle">{signal.hint}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="membership-heading" className="min-w-0">
        <SectionHeader
          id="membership-heading"
          title="Membership requests"
          description="Approval opens the learning content. Rejection requires a reason the applicant reads."
          action={
            <Button asChild variant="secondary" size="sm">
              <Link to="/admin/membership">Open queue</Link>
            </Button>
          }
        />
        {data.requests.length === 0 ? (
          <EmptyState
            icon={<ShieldCheck aria-hidden="true" />}
            title="No applications waiting"
            description="New registrations appear here as they arrive."
          />
        ) : (
          <Card className="overflow-hidden">
            <ul className="divide-y divide-[var(--color-line)]">
              {data.requests.map((request) => (
                <li key={request.userId} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <Avatar name={request.fullName} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="text-small text-ink block truncate font-medium">
                      {request.fullName}
                    </span>
                    <span className="text-caption text-subtle block truncate">
                      {request.programme}, year {request.yearOfStudy} · {request.registrationNumber}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    {request.previouslyRejected ? <Badge tone="warning">Reapplying</Badge> : null}
                    <Badge tone={request.waitingDays >= 7 ? 'danger' : 'neutral'}>
                      {request.waitingDays === 0
                        ? 'Today'
                        : `${request.waitingDays} ${request.waitingDays === 1 ? 'day' : 'days'}`}
                    </Badge>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="trend-heading" className="min-w-0">
          <SectionHeader
            id="trend-heading"
            title="Enrolment and completion"
            description="Counted by month from enrolment and completion records."
          />
          <Card>
            <CardContent>
              <Suspense fallback={<Skeleton className="h-56" />}>
                <CompletionChart data={data.completionTrend} />
              </Suspense>
            </CardContent>
          </Card>
        </section>

        <section aria-labelledby="workload-heading">
          <SectionHeader
            id="workload-heading"
            title="Instructor workload"
            description="Work waiting, relative to the busiest instructor."
          />
          <Card>
            {data.workload.length === 0 ? (
              <CardContent>
                <p className="text-small text-muted">No instructors are assigned yet.</p>
              </CardContent>
            ) : (
              <ul className="divide-y divide-[var(--color-line)]">
                {data.workload.map((instructor) => (
                  <li key={instructor.userId} className="flex flex-col gap-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Avatar name={instructor.fullName} size="sm" />
                        <span className="text-small text-ink truncate font-medium">
                          {instructor.fullName}
                        </span>
                      </span>
                      <Badge
                        tone={instructor.pendingReviews > 10 ? 'warning' : 'neutral'}
                        icon={<ClipboardCheck aria-hidden="true" />}
                      >
                        {instructor.pendingReviews} queued
                      </Badge>
                    </div>
                    <Progress
                      value={instructor.load}
                      label={`Workload for ${instructor.fullName}`}
                      detail={`${instructor.courses} courses · ${instructor.students} students`}
                      size="sm"
                      tone={instructor.load > 70 ? 'accent' : 'primary'}
                    />
                  </li>
                ))}
              </ul>
            )}
            <div className="border-line border-t px-5 py-3">
              <Button asChild variant="link" size="sm" className="px-0">
                <Link to="/admin/instructors">
                  Manage instructors
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Card>
        </section>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="help-heading">
          <SectionHeader
            id="help-heading"
            title="Students needing help"
            description="Flagged with the reason, never by colour alone."
          />
          {data.needsHelp.length === 0 ? (
            <EmptyState
              title="Nobody is flagged"
              description="Every enrolled student is progressing and passing."
            />
          ) : (
            <Card>
              <ul className="divide-y divide-[var(--color-line)]">
                {data.needsHelp.map((student) => (
                  <li
                    key={`${student.userId}-${student.courseTitle}`}
                    className="flex flex-col gap-2 p-4"
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar name={student.fullName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/admin/members/${student.userId}`}
                          className="text-small text-ink hover:text-primary block truncate font-medium"
                        >
                          {student.fullName}
                        </Link>
                        <p className="text-caption text-subtle truncate">{student.courseTitle}</p>
                      </div>
                    </div>
                    <Progress
                      value={student.progressPercent}
                      label={`${student.fullName} progress`}
                      size="sm"
                      tone={student.progressPercent < 35 ? 'accent' : 'primary'}
                    />
                    <p className="text-caption text-warning">{student.reason}</p>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </section>

        <section aria-labelledby="activity-heading">
          <SectionHeader
            id="activity-heading"
            title="Recent activity"
            description="Every membership, role, publication and marking action is logged."
            action={
              <Button asChild variant="secondary" size="sm">
                <Link to="/admin/activity">Full log</Link>
              </Button>
            }
          />
          <Card>
            <ul className="divide-y divide-[var(--color-line)]">
              {data.recentActivity.map((entry) => (
                <li key={entry.id} className="flex items-center gap-3 px-4 py-3">
                  <ShieldCheck className="text-subtle size-4 shrink-0" aria-hidden="true" />
                  <p className="text-small text-muted min-w-0 flex-1">{entry.summary}</p>
                  <span className="text-caption text-subtle shrink-0">
                    {formatRelative(entry.at)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </div>
    </div>
  )
}
