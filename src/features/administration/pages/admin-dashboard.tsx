import { Suspense, lazy, useState } from 'react'
import { Link } from 'react-router'
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ClipboardCheck,
  Download,
  ShieldCheck,
  UserCheck,
  UserX,
  X,
} from 'lucide-react'

import { PageHeader, SectionHeader } from '@/components/shared/page-header'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { completionTrend, membershipRequests } from '@/mocks/preview'

// Recharts is heavy; the dashboard shell paints before the chart arrives (NFR-005).
const CompletionChart = lazy(async () => ({
  default: (await import('@/components/charts/completion-chart')).CompletionChart,
}))

const signals = [
  {
    label: 'Pending registrations',
    value: 9,
    hint: '4 waiting over 48 hours',
    tone: 'warning' as const,
    to: '/admin/membership',
  },
  {
    label: 'Unreviewed submissions',
    value: 31,
    hint: 'across 4 instructors',
    tone: 'warning' as const,
    to: '/admin/reports',
  },
  {
    label: 'Inactive members',
    value: 17,
    hint: 'no activity in 30 days',
    tone: 'danger' as const,
    to: '/admin/members',
  },
  {
    label: 'Active members',
    value: 134,
    hint: '12 joined this month',
    tone: 'neutral' as const,
    to: '/admin/members',
  },
]

const instructorWorkload = [
  { name: 'Baraka Mushi', courses: 3, students: 160, pending: 14, load: 78 },
  { name: 'Hawa Ndossi', courses: 4, students: 138, pending: 11, load: 64 },
  { name: 'Zawadi Komba', courses: 2, students: 138, pending: 6, load: 41 },
]

export function AdminDashboard() {
  const [selected, setSelected] = useState<string[]>([])

  const allSelected = selected.length === membershipRequests.length

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Administration"
        description="Club membership, catalogue and performance."
        actions={
          <Button variant="secondary">
            <Download aria-hidden="true" />
            Export report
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
                    Review
                  </Badge>
                ) : signal.tone === 'warning' ? (
                  <Badge tone="warning">Queue</Badge>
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
          description="Approval grants access to learning content. Rejection requires a reason."
          action={
            <Button asChild variant="secondary" size="sm">
              <Link to="/admin/membership">Open queue</Link>
            </Button>
          }
        />

        <Card className="overflow-hidden">
          {selected.length > 0 ? (
            <div
              role="region"
              aria-label="Bulk actions"
              className="border-line bg-primary-subtle flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5"
            >
              <p className="text-small text-primary font-medium">{selected.length} selected</p>
              <div className="flex gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <UserCheck aria-hidden="true" />
                      Approve selected
                    </Button>
                  </DialogTrigger>
                  <DialogContent
                    title={`Approve ${selected.length} membership requests?`}
                    description="Each approved applicant gains access to learning content immediately and is notified. This can be reversed by suspending the account."
                    footer={
                      <>
                        <DialogClose asChild>
                          <Button variant="secondary">Cancel</Button>
                        </DialogClose>
                        <DialogClose asChild>
                          <Button onClick={() => setSelected([])}>
                            <Check aria-hidden="true" />
                            Approve {selected.length}
                          </Button>
                        </DialogClose>
                      </>
                    }
                  />
                </Dialog>
                <Button variant="ghost" size="sm" onClick={() => setSelected([])}>
                  <X aria-hidden="true" />
                  Clear
                </Button>
              </div>
            </div>
          ) : null}

          <div className="hidden md:block">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader className="w-10">
                    <label className="flex items-center justify-center">
                      <span className="sr-only">Select all requests</span>
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={() =>
                          setSelected(allSelected ? [] : membershipRequests.map((r) => r.id))
                        }
                        className="border-control size-4 cursor-pointer rounded-sm accent-[var(--color-primary)]"
                      />
                    </label>
                  </TableHeader>
                  <TableHeader>Applicant</TableHeader>
                  <TableHeader>Registration no.</TableHeader>
                  <TableHeader>Programme</TableHeader>
                  <TableHeader>Interests</TableHeader>
                  <TableHeader>Requested</TableHeader>
                  <TableHeader>
                    <span className="sr-only">Decision</span>
                  </TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {membershipRequests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell>
                      <label className="flex items-center justify-center">
                        <span className="sr-only">Select {request.name}</span>
                        <input
                          type="checkbox"
                          checked={selected.includes(request.id)}
                          onChange={() => toggle(request.id)}
                          className="border-control size-4 cursor-pointer rounded-sm accent-[var(--color-primary)]"
                        />
                      </label>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-2.5">
                        <Avatar name={request.name} size="sm" />
                        <span className="truncate font-medium">{request.name}</span>
                      </span>
                    </TableCell>
                    <TableCell className="text-caption text-muted font-mono">
                      {request.registrationNumber}
                    </TableCell>
                    <TableCell className="text-muted">
                      {request.programme}
                      <span className="text-caption text-subtle block">Year {request.year}</span>
                    </TableCell>
                    <TableCell className="text-muted">{request.interests}</TableCell>
                    <TableCell className="text-muted whitespace-nowrap">
                      {request.requested}
                    </TableCell>
                    <TableCell>
                      <span className="flex justify-end gap-1.5">
                        <Button size="sm" variant="secondary">
                          <UserCheck aria-hidden="true" />
                          Approve
                          <span className="sr-only"> {request.name}</span>
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Reject ${request.name}`}
                        >
                          <UserX aria-hidden="true" />
                        </Button>
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <ul className="divide-y divide-[var(--color-line)] md:hidden">
            {membershipRequests.map((request) => (
              <li key={request.id} className="flex flex-col gap-2 p-4">
                <div className="flex items-start gap-2.5">
                  <Avatar name={request.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-small text-ink truncate font-medium">{request.name}</p>
                    <p className="text-caption text-subtle font-mono">
                      {request.registrationNumber}
                    </p>
                  </div>
                  <span className="text-caption text-subtle shrink-0">{request.requested}</span>
                </div>
                <dl className="text-caption grid grid-cols-2 gap-1">
                  <div>
                    <dt className="text-subtle">Programme</dt>
                    <dd className="text-muted">
                      {request.programme}, year {request.year}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-subtle">Interests</dt>
                    <dd className="text-muted">{request.interests}</dd>
                  </div>
                </dl>
                <div className="mt-1 flex gap-2">
                  <Button size="sm" className="flex-1">
                    <UserCheck aria-hidden="true" />
                    Approve
                  </Button>
                  <Button size="sm" variant="secondary" className="flex-1">
                    <UserX aria-hidden="true" />
                    Reject
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          <div className="border-line flex items-center justify-between gap-3 border-t px-4 py-3">
            <p className="text-caption text-subtle">Showing 4 of 9 pending requests</p>
            <Button asChild variant="link" size="sm" className="px-0">
              <Link to="/admin/membership">
                See all
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </Card>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="trend-heading" className="min-w-0">
          <SectionHeader
            id="trend-heading"
            title="Enrolment and completion"
            description="Completion lags enrolment by roughly two months."
          />
          <Card>
            <CardContent>
              <Suspense fallback={<Skeleton className="h-56" />}>
                <CompletionChart data={completionTrend} />
              </Suspense>
            </CardContent>
          </Card>
        </section>

        <section aria-labelledby="workload-heading">
          <SectionHeader
            id="workload-heading"
            title="Instructor workload"
            description="Review backlog relative to enrolled students."
          />
          <Card>
            <ul className="divide-y divide-[var(--color-line)]">
              {instructorWorkload.map((instructor) => (
                <li key={instructor.name} className="flex flex-col gap-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Avatar name={instructor.name} size="sm" />
                      <span className="text-small text-ink truncate font-medium">
                        {instructor.name}
                      </span>
                    </span>
                    {instructor.pending > 12 ? (
                      <Badge tone="warning" icon={<ClipboardCheck aria-hidden="true" />}>
                        {instructor.pending} queued
                      </Badge>
                    ) : (
                      <Badge>{instructor.pending} queued</Badge>
                    )}
                  </div>
                  <Progress
                    value={instructor.load}
                    label={`Workload for ${instructor.name}`}
                    detail={`${instructor.courses} courses · ${instructor.students} students`}
                    size="sm"
                    tone={instructor.load > 70 ? 'accent' : 'primary'}
                  />
                </li>
              ))}
            </ul>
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

      <section aria-labelledby="audit-heading">
        <SectionHeader
          id="audit-heading"
          title="Recent activity"
          description="Every membership, role and publication change is logged."
          action={
            <Button asChild variant="secondary" size="sm">
              <Link to="/admin/activity">Full log</Link>
            </Button>
          }
        />
        <Card>
          <ul className="divide-y divide-[var(--color-line)]">
            {[
              {
                actor: 'Asha Mwinyi',
                action: 'approved 3 membership requests',
                when: '2 hours ago',
              },
              {
                actor: 'Baraka Mushi',
                action: 'published JavaScript Programming module 4',
                when: '5 hours ago',
              },
              {
                actor: 'Asha Mwinyi',
                action: 'assigned Hawa Ndossi to Machine Learning Fundamentals',
                when: 'Yesterday',
              },
              { actor: 'System', action: 'flagged 17 members as inactive', when: 'Yesterday' },
            ].map((entry) => (
              <li key={entry.action} className="flex items-center gap-3 px-4 py-3">
                <ShieldCheck className="text-subtle size-4 shrink-0" aria-hidden="true" />
                <p className="text-small text-muted min-w-0 flex-1 truncate">
                  <span className="text-ink font-medium">{entry.actor}</span> {entry.action}
                </p>
                <span className="text-caption text-subtle shrink-0">{entry.when}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </div>
  )
}
