import { Link } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  FilePlus2,
  Megaphone,
  Users,
} from 'lucide-react'

import { EmptyState, ErrorState } from '@/components/feedback/states'
import { PageHeader, SectionHeader } from '@/components/shared/page-header'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { useInstructorDashboard } from '@/features/instructor/hooks/use-instructor'
import { ReviewRow } from '@/features/instructor/components/review-row'
import { reviewLinkFor } from '@/features/instructor/lib/review-links'
import { formatRelative } from '@/lib/dates'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'

/**
 * The instructor's opening screen, built from the same records the students act on —
 * no preview fixtures (B-217). It answers: what is waiting on me, which of my courses needs
 * attention, and who in my class is struggling.
 */
export function InstructorDashboard() {
  const dashboard = useInstructorDashboard()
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
        title="We could not load your teaching workspace"
        description={messageFor(dashboard.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.dashboard })
        }}
      />
    )
  }

  const data = dashboard.data
  const firstName = data.instructorName.split(' ')[0] ?? data.instructorName

  const signals = [
    {
      label: 'Waiting for review',
      value: data.queueCount,
      hint:
        data.queueCount === 0
          ? 'The queue is clear'
          : `Longest wait ${data.oldestWaitingDays} ${data.oldestWaitingDays === 1 ? 'day' : 'days'}`,
      tone: data.oldestWaitingDays >= 5 ? 'danger' : data.queueCount > 0 ? 'warning' : 'neutral',
      to: '/teach/review',
    },
    {
      label: 'Students taught',
      value: data.studentCount,
      hint: `Across ${data.publishedCount} published ${data.publishedCount === 1 ? 'course' : 'courses'}`,
      tone: 'neutral',
      to: '/teach/students',
    },
    {
      label: 'Need attention',
      value: data.needsAttention.length,
      hint: 'Quiet, or not yet passing',
      tone: data.needsAttention.length > 0 ? 'warning' : 'neutral',
      to: '/teach/students',
    },
    {
      label: 'Marked this week',
      value: data.gradedLast7Days,
      hint: 'Submissions returned in 7 days',
      tone: 'neutral',
      to: '/teach/review',
    },
  ]

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={`Teaching, ${firstName}`}
        description="Your courses, the work waiting on you, and the students who need a hand."
        actions={
          <Button asChild>
            <Link to="/teach/courses">
              <FilePlus2 aria-hidden="true" />
              New course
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
                  <Badge tone="warning">Queue</Badge>
                ) : null}
              </span>
              <span className="text-caption text-subtle">{signal.hint}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="queue-heading" className="min-w-0">
        <SectionHeader
          id="queue-heading"
          title="Review queue"
          description="Longest wait first. Marking returns feedback to the student immediately."
          action={
            <Button asChild variant="secondary" size="sm">
              <Link to="/teach/review">Open queue</Link>
            </Button>
          }
        />
        {data.queue.length === 0 ? (
          <EmptyState
            icon={<ClipboardCheck aria-hidden="true" />}
            title="Nothing is waiting"
            description="Submitted work and quizzes needing a human mark appear here."
          />
        ) : (
          <Card className="overflow-hidden">
            <ul className="divide-y divide-[var(--color-line)]">
              {data.queue.map((item) => (
                <ReviewRow key={item.id} item={item} />
              ))}
            </ul>
          </Card>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="courses-heading" className="min-w-0">
          <SectionHeader
            id="courses-heading"
            title="My courses"
            description="Drafts stay invisible to students until you publish them."
            action={
              <Button asChild variant="secondary" size="sm">
                <Link to="/teach/courses">Manage</Link>
              </Button>
            }
          />
          {data.courses.length === 0 ? (
            <EmptyState
              icon={<BookOpen aria-hidden="true" />}
              title="No courses assigned yet"
              description="An administrator assigns courses, or you can start one yourself."
              action={
                <Button asChild size="sm">
                  <Link to="/teach/courses">Start a course</Link>
                </Button>
              }
            />
          ) : (
            <Card>
              <ul className="divide-y divide-[var(--color-line)]">
                {data.courses.map((course) => (
                  <li key={course.slug} className="flex flex-col gap-2 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          to={`/teach/courses/${course.slug}`}
                          className="text-small text-ink hover:text-primary font-medium"
                        >
                          {course.title}
                        </Link>
                        <p className="text-caption text-subtle">
                          {course.moduleCount} modules · {course.itemCount} items ·{' '}
                          {course.enrolledCount} enrolled
                        </p>
                      </div>
                      <Badge tone={course.status === 'published' ? 'success' : 'neutral'}>
                        {course.status === 'published' ? 'Published' : 'Draft'}
                      </Badge>
                    </div>
                    {course.pendingReviews > 0 ? (
                      <p className="text-caption text-warning">
                        {course.pendingReviews} waiting for review
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </section>

        <section aria-labelledby="attention-heading">
          <SectionHeader
            id="attention-heading"
            title="Students who need a hand"
            description="Flagged with the reason, never by colour alone."
            action={
              <Button asChild variant="secondary" size="sm">
                <Link to="/teach/students">All students</Link>
              </Button>
            }
          />
          {data.needsAttention.length === 0 ? (
            <EmptyState
              icon={<Users aria-hidden="true" />}
              title="Everyone is moving"
              description="No one has gone quiet or failed a mandatory assessment."
            />
          ) : (
            <Card>
              <ul className="divide-y divide-[var(--color-line)]">
                {data.needsAttention.map((row) => (
                  <li key={`${row.userId}-${row.courseSlug}`} className="flex flex-col gap-2 p-4">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={row.fullName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="text-small text-ink truncate font-medium">{row.fullName}</p>
                        <p className="text-caption text-subtle truncate">{row.courseTitle}</p>
                      </div>
                    </div>
                    <Progress
                      value={row.progressPercent}
                      label={`${row.fullName} progress in ${row.courseTitle}`}
                      size="sm"
                      tone={row.progressPercent < 35 ? 'accent' : 'primary'}
                    />
                    <p className="text-caption text-warning">{row.attentionReason}</p>
                    <p className="text-caption text-subtle">
                      {row.lastActiveAt
                        ? `Last active ${formatRelative(row.lastActiveAt)}`
                        : 'No recorded activity'}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </section>
      </div>

      <section aria-labelledby="shortcuts-heading">
        <SectionHeader id="shortcuts-heading" title="Shortcuts" />
        <ul className="grid gap-3 sm:grid-cols-3">
          {[
            {
              to: '/teach/questions',
              icon: BookOpen,
              label: 'Question bank',
              hint: 'Reuse questions across quizzes',
            },
            {
              to: '/teach/announcements',
              icon: Megaphone,
              label: 'Announcements',
              hint: 'Tell a class something',
            },
            {
              to: data.queue[0] ? reviewLinkFor(data.queue[0]) : '/teach/review',
              icon: ClipboardCheck,
              label: 'Mark the oldest',
              hint: 'Start with the longest wait',
            },
          ].map((shortcut) => (
            <li key={shortcut.label}>
              <Link
                to={shortcut.to}
                className="border-line bg-surface hover:bg-sunken/60 flex h-full items-center gap-3 rounded-lg border p-4 transition-colors"
              >
                <shortcut.icon className="text-subtle size-5 shrink-0" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="text-small text-ink block font-medium">{shortcut.label}</span>
                  <span className="text-caption text-subtle block">{shortcut.hint}</span>
                </span>
                <ArrowRight className="text-subtle ml-auto size-4 shrink-0" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
