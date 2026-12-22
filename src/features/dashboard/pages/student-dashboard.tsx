import { Suspense, lazy } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  FlaskConical,
  GraduationCap,
  Megaphone,
  MessageSquareQuote,
  Play,
  RotateCcw,
} from 'lucide-react'

import { ErrorState, EmptyState } from '@/components/feedback/states'
import { SectionHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/features/auth/auth-context'
import { useDashboard } from '@/features/learning/hooks/use-learning'
import { formatDateTime, formatRelative } from '@/lib/dates'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import type { CurriculumItemType } from '@/types/catalogue'

// Recharts is heavy; the dashboard shell paints before the chart arrives (NFR-005).
const ActivityChart = lazy(async () => ({
  default: (await import('@/components/charts/activity-chart')).ActivityChart,
}))

const typeIcon: Record<CurriculumItemType, typeof ClipboardList> = {
  lesson: BookOpen,
  quiz: GraduationCap,
  lab: FlaskConical,
  assignment: ClipboardList,
}

const typeLabel: Record<CurriculumItemType, string> = {
  lesson: 'Lesson',
  quiz: 'Quiz',
  lab: 'Practical lab',
  assignment: 'Assignment',
}

const deadlineTone = {
  overdue: 'danger',
  'due-soon': 'warning',
  upcoming: 'neutral',
} as const

const deadlineLabel = {
  overdue: 'Overdue',
  'due-soon': 'Due soon',
  upcoming: 'Upcoming',
} as const

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-8" role="status" aria-label="Loading your dashboard">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-28" />
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-64" />
          <Skeleton className="h-48" />
        </div>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-52" />
          <Skeleton className="h-44" />
        </div>
      </div>
    </div>
  )
}

export function StudentDashboard() {
  const { user } = useAuth()
  const dashboard = useDashboard()
  const queryClient = useQueryClient()

  if (dashboard.isPending) return <DashboardSkeleton />

  if (dashboard.isError) {
    return (
      <ErrorState
        title="We could not load your dashboard"
        description={messageFor(dashboard.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
        }}
      />
    )
  }

  const { resume, courses, deadlines, feedback, announcements, activity, totals } = dashboard.data
  const firstName = user?.fullName.split(' ')[0] ?? 'there'

  // A member with no enrolments gets a route into the catalogue, not a wall of zeroes (FR-210).
  if (courses.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-title text-ink">Habari, {firstName}</h1>
          <p className="text-small text-muted mt-1">
            {user?.programme}
            {user?.yearOfStudy ? ` · Year ${user.yearOfStudy}` : ''}
          </p>
        </div>

        <EmptyState
          icon={<BookOpen aria-hidden="true" />}
          title="You are not enrolled in anything yet"
          description="Pick a learning path and the first course will be chosen for you, or browse the catalogue and start wherever you like."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <Link to="/app/paths">Choose a learning path</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link to="/app/catalogue">Browse the catalogue</Link>
              </Button>
            </div>
          }
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Greeting and the one action that matters most */}
      <section aria-labelledby="resume-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 id="resume-heading" className="text-title text-ink">
              Habari, {firstName}
            </h1>
            <p className="text-small text-muted mt-1">
              {user?.programme}
              {user?.yearOfStudy ? ` · Year ${user.yearOfStudy}` : ''}
            </p>
          </div>
        </div>

        {resume ? (
          <Card className="border-primary/30 bg-primary-subtle">
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-caption text-primary font-semibold tracking-wide uppercase">
                  Continue learning
                </p>
                <p className="text-section text-ink truncate">{resume.itemTitle}</p>
                <p className="text-small text-muted">
                  {resume.courseTitle} · {typeLabel[resume.itemType]} ·{' '}
                  {resume.progress.itemsCompleted} of {resume.progress.itemsTotal} items complete
                </p>
              </div>
              <Button asChild size="lg" className="shrink-0">
                <Link to={`/learn/${resume.courseSlug}/${resume.itemType}/${resume.itemId}`}>
                  <Play aria-hidden="true" />
                  Resume
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-section text-ink">Everything is up to date</p>
                <p className="text-small text-muted mt-1">
                  You have finished every item available to you. Enrol in another course to carry
                  on.
                </p>
              </div>
              <Button asChild variant="secondary" className="shrink-0">
                <Link to="/app/catalogue">Browse the catalogue</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        {/* Primary column: what to do */}
        <div className="flex min-w-0 flex-col gap-8">
          <section aria-labelledby="deadlines-heading">
            <SectionHeader
              id="deadlines-heading"
              title="What needs doing"
              description="Ordered by deadline. Overdue work first."
            />

            {deadlines.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 aria-hidden="true" />}
                title="Nothing is due"
                description="No assignment, quiz or lab in your courses has an approaching deadline."
              />
            ) : (
              <ul className="border-line bg-surface divide-y divide-[var(--color-line)] overflow-hidden rounded-lg border">
                {deadlines.map((item) => {
                  const Icon = typeIcon[item.type]
                  return (
                    <li key={item.id}>
                      <Link
                        to={`/learn/${item.courseSlug}/${item.type}/${item.itemId}`}
                        className="hover:bg-sunken/60 flex items-center gap-3 p-4 transition-colors"
                      >
                        <span
                          className={
                            item.state === 'overdue'
                              ? 'bg-danger-subtle text-danger flex size-9 shrink-0 items-center justify-center rounded-md'
                              : 'bg-sunken text-muted flex size-9 shrink-0 items-center justify-center rounded-md'
                          }
                        >
                          <Icon className="size-[1.125rem]" aria-hidden="true" />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="text-small text-ink block truncate font-medium">
                            {item.title}
                          </span>
                          <span className="text-subtle text-caption block truncate">
                            {item.courseTitle} · {typeLabel[item.type]}
                          </span>
                        </span>

                        <span className="flex shrink-0 flex-col items-end gap-1">
                          <Badge
                            tone={deadlineTone[item.state]}
                            icon={
                              item.state === 'overdue' ? (
                                <AlertTriangle aria-hidden="true" />
                              ) : (
                                <Clock aria-hidden="true" />
                              )
                            }
                          >
                            {deadlineLabel[item.state]}
                          </Badge>
                          <span className="text-subtle text-caption hidden sm:block">
                            {formatRelative(item.dueAt)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="courses-heading">
            <SectionHeader
              id="courses-heading"
              title="Active courses"
              action={
                <Button asChild variant="link" size="sm" className="px-0">
                  <Link to="/app/courses">
                    My courses
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              }
            />

            <ul className="grid gap-4 sm:grid-cols-2">
              {courses.map((course) => (
                <li key={course.slug} className="flex">
                  <Card className="flex flex-1 flex-col">
                    <CardContent className="flex flex-1 flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-card text-ink">{course.title}</h3>
                        {course.progress.complete ? (
                          <Badge tone="success" icon={<CheckCircle2 aria-hidden="true" />}>
                            Complete
                          </Badge>
                        ) : null}
                      </div>
                      <p className="text-subtle text-caption">{course.instructorName}</p>
                      <Progress
                        className="mt-auto"
                        value={course.progress.overall}
                        label={`${course.title} progress`}
                        detail={`${course.progress.itemsCompleted} of ${course.progress.itemsTotal} items`}
                        tone={course.progress.complete ? 'success' : 'primary'}
                      />
                    </CardContent>
                    <div className="border-line border-t px-5 py-3">
                      <Button asChild variant="secondary" size="sm" className="w-full">
                        <Link to={`/app/courses/${course.slug}`}>
                          {course.progress.complete ? 'Review course' : 'Continue'}
                        </Link>
                      </Button>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="feedback-heading">
            <SectionHeader
              id="feedback-heading"
              title="Instructor feedback"
              description="The most recent reviews of your submitted work."
            />

            {feedback.length === 0 ? (
              <EmptyState
                icon={<MessageSquareQuote aria-hidden="true" />}
                title="No feedback yet"
                description="Once an instructor reviews something you have submitted, their comments appear here."
              />
            ) : (
              <ul className="flex flex-col gap-4">
                {feedback.map((item) => (
                  <li key={item.id}>
                    <Card>
                      <CardContent className="flex flex-col gap-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-card text-ink truncate">{item.itemTitle}</p>
                            <p className="text-subtle text-caption truncate">
                              {item.reviewerName} ·{' '}
                              {item.reviewedAt ? formatRelative(item.reviewedAt) : ''}
                            </p>
                          </div>
                          <Badge
                            tone={item.status === 'changes_requested' ? 'warning' : 'success'}
                            icon={
                              item.status === 'changes_requested' ? (
                                <RotateCcw aria-hidden="true" />
                              ) : (
                                <CheckCircle2 aria-hidden="true" />
                              )
                            }
                          >
                            {item.status === 'changes_requested'
                              ? 'Changes requested'
                              : `${item.score} / ${item.maxScore}`}
                          </Badge>
                        </div>

                        {item.feedback ? (
                          <blockquote className="border-line text-small text-muted flex gap-2.5 border-l-2 pl-3">
                            <MessageSquareQuote
                              className="text-subtle mt-0.5 size-4 shrink-0"
                              aria-hidden="true"
                            />
                            {item.feedback}
                          </blockquote>
                        ) : null}

                        <Button asChild variant="link" size="sm" className="self-start px-0">
                          <Link to={`/app/courses/${item.courseSlug}`}>
                            Open in the course
                            <ArrowRight aria-hidden="true" />
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Secondary column: how it is going */}
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardContent className="flex flex-col gap-4">
              <h2 className="text-card text-ink">Overall progress</h2>
              <Progress
                value={totals.overall}
                label="Overall learning progress"
                detail={`${totals.itemsCompleted} of ${totals.itemsTotal} items across ${courses.length} course${courses.length === 1 ? '' : 's'}`}
              />
              <dl className="border-line text-small grid grid-cols-2 gap-3 border-t pt-4">
                <div>
                  <dt className="text-subtle">Courses complete</dt>
                  <dd className="text-section text-ink mt-0.5 tabular-nums">
                    {totals.coursesComplete}
                  </dd>
                </div>
                <div>
                  <dt className="text-subtle">Quizzes passed</dt>
                  <dd className="text-section text-ink mt-0.5 tabular-nums">
                    {totals.quizzesPassed}
                  </dd>
                </div>
                <div>
                  <dt className="text-subtle">Labs complete</dt>
                  <dd className="text-section text-ink mt-0.5 tabular-nums">
                    {totals.labsComplete}
                  </dd>
                </div>
                <div>
                  <dt className="text-subtle">Awaiting review</dt>
                  <dd className="text-section text-ink mt-0.5 tabular-nums">
                    {totals.awaitingReview}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">This week</h2>
              <Suspense fallback={<Skeleton className="h-36" />}>
                <ActivityChart data={activity} caption="Study time by day" />
              </Suspense>
            </CardContent>
          </Card>

          {announcements.length > 0 ? (
            <Card>
              <CardContent className="flex flex-col gap-3">
                <h2 className="text-card text-ink flex items-center gap-2">
                  <Megaphone className="text-subtle size-4" aria-hidden="true" />
                  Announcements
                </h2>
                <ul className="flex flex-col gap-3">
                  {announcements.map((announcement) => (
                    <li key={announcement.id} className="flex flex-col gap-0.5">
                      <p className="text-small text-ink font-medium">{announcement.title}</p>
                      <p className="text-small text-muted">{announcement.body}</p>
                      <p className="text-subtle text-caption">
                        {announcement.authorName} · {formatRelative(announcement.publishedAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">Next event</h2>
              <div className="flex items-start gap-3">
                <span className="bg-accent-subtle text-accent flex size-9 shrink-0 items-center justify-center rounded-md">
                  <CalendarClock className="size-[1.125rem]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-small text-ink font-medium">
                    Git in anger: resolving real merge conflicts
                  </p>
                  <p className="text-subtle text-caption">
                    {formatDateTime('2027-01-10T10:00:00+03:00')} · Block C Lab 2
                  </p>
                </div>
              </div>
              <Button asChild variant="secondary" size="sm">
                <Link to="/events">See all events</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
