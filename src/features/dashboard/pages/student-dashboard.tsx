import { Suspense, lazy } from 'react'
import { Link } from 'react-router'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flame,
  FlaskConical,
  MessageSquareQuote,
  Play,
  Swords,
} from 'lucide-react'

import { SectionHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import {
  deadlines,
  enrolledCourses,
  recentFeedback,
  student,
  weeklyActivity,
} from '@/mocks/preview'
import type { DeadlineKind, DeadlineState } from '@/mocks/preview/types'

// Recharts is heavy; the dashboard shell paints before the chart arrives (NFR-005).
const ActivityChart = lazy(async () => ({
  default: (await import('@/components/charts/activity-chart')).ActivityChart,
}))

const deadlineIcon: Record<DeadlineKind, typeof ClipboardList> = {
  Assignment: ClipboardList,
  Quiz: BookOpen,
  Lab: FlaskConical,
  Project: Swords,
}

const deadlineTone: Record<DeadlineState, 'danger' | 'warning' | 'neutral'> = {
  overdue: 'danger',
  'due-soon': 'warning',
  upcoming: 'neutral',
}

const deadlineLabel: Record<DeadlineState, string> = {
  overdue: 'Overdue',
  'due-soon': 'Due soon',
  upcoming: 'Upcoming',
}

// Progress is derived from the activity records, never written as a literal (BR-030).
const completedItems = enrolledCourses.reduce((sum, course) => sum + course.completedItems, 0)
const totalItems = enrolledCourses.reduce((sum, course) => sum + course.totalItems, 0)
const overallProgress = (completedItems / totalItems) * 100

const resume = enrolledCourses[0]

export function StudentDashboard() {
  return (
    <div className="flex flex-col gap-8">
      {/* Greeting and the one action that matters most */}
      <section aria-labelledby="resume-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 id="resume-heading" className="text-title text-ink">
              Habari, {student.firstName}
            </h1>
            <p className="text-small text-muted mt-1">
              {student.programme} · Year {student.year}
            </p>
          </div>
          <Badge tone="warning" icon={<Flame aria-hidden="true" />}>
            {student.streakDays}-day streak
          </Badge>
        </div>

        {resume ? (
          <Card className="border-primary/30 bg-primary-subtle">
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-caption text-primary font-semibold tracking-wide uppercase">
                  Continue learning
                </p>
                <p className="text-section text-ink truncate">{resume.nextItem}</p>
                <p className="text-small text-muted">
                  {resume.title} · {resume.nextItemType} · {resume.completedItems} of{' '}
                  {resume.totalItems} items complete
                </p>
              </div>
              <Button asChild size="lg" className="shrink-0">
                <Link to="/learn/javascript-programming/lesson/i8">
                  <Play aria-hidden="true" />
                  Resume
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        {/* Primary column: what to do */}
        <div className="flex min-w-0 flex-col gap-8">
          <section aria-labelledby="deadlines-heading">
            <SectionHeader
              id="deadlines-heading"
              title="What needs doing"
              description="Ordered by deadline. Overdue work first."
              action={
                <Button asChild variant="link" size="sm" className="px-0">
                  <Link to="/app/assignments">
                    All assignments
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              }
            />

            <ul className="border-line bg-surface divide-y divide-[var(--color-line)] overflow-hidden rounded-lg border">
              {deadlines.map((item) => {
                const Icon = deadlineIcon[item.kind]
                return (
                  <li key={item.id}>
                    <Link
                      to="/app/assignments"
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
                        <span className="text-caption text-subtle block truncate">
                          {item.course} · {item.kind}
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
                        <span className="text-caption text-subtle hidden sm:block">
                          {item.dueLabel}
                        </span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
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
              {enrolledCourses.map((course) => {
                const percent = (course.completedItems / course.totalItems) * 100
                const complete = course.completedItems === course.totalItems

                return (
                  <li key={course.slug} className="flex">
                    <Card className="flex flex-1 flex-col">
                      <CardContent className="flex flex-1 flex-col gap-3">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-card text-ink">{course.title}</h3>
                          {complete ? (
                            <Badge tone="success" icon={<CheckCircle2 aria-hidden="true" />}>
                              Lessons done
                            </Badge>
                          ) : null}
                        </div>
                        <p className="text-caption text-subtle">{course.instructor}</p>
                        <Progress
                          className="mt-auto"
                          value={percent}
                          label={`${course.title} progress`}
                          detail={`${course.completedItems} of ${course.totalItems} items`}
                          tone={complete ? 'success' : 'primary'}
                        />
                      </CardContent>
                      <div className="border-line border-t px-5 py-3">
                        <Button asChild variant="secondary" size="sm" className="w-full">
                          <Link to={`/app/courses/${course.slug}`}>
                            {complete ? 'Finish final project' : 'Continue'}
                          </Link>
                        </Button>
                      </div>
                    </Card>
                  </li>
                )
              })}
            </ul>
          </section>

          <section aria-labelledby="feedback-heading">
            <SectionHeader
              id="feedback-heading"
              title="Instructor feedback"
              description="The most recent reviews of your submitted work."
            />

            <ul className="flex flex-col gap-4">
              {recentFeedback.map((item) => (
                <li key={item.id}>
                  <Card>
                    <CardContent className="flex flex-col gap-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-card text-ink truncate">{item.item}</p>
                          <p className="text-caption text-subtle truncate">
                            {item.course} · {item.instructor} · {item.when}
                          </p>
                        </div>
                        <Badge
                          tone={item.outcome === 'changes-requested' ? 'warning' : 'success'}
                          icon={
                            item.outcome === 'changes-requested' ? (
                              <AlertTriangle aria-hidden="true" />
                            ) : (
                              <CheckCircle2 aria-hidden="true" />
                            )
                          }
                        >
                          {item.grade}
                        </Badge>
                      </div>

                      <blockquote className="border-line text-small text-muted flex gap-2.5 border-l-2 pl-3">
                        <MessageSquareQuote
                          className="text-subtle mt-0.5 size-4 shrink-0"
                          aria-hidden="true"
                        />
                        {item.comment}
                      </blockquote>

                      <Button asChild variant="link" size="sm" className="self-start px-0">
                        <Link to="/app/assignments">
                          {item.outcome === 'changes-requested'
                            ? 'Open and resubmit'
                            : 'View full review'}
                          <ArrowRight aria-hidden="true" />
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Secondary column: how it is going */}
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardContent className="flex flex-col gap-4">
              <h2 className="text-card text-ink">Overall progress</h2>
              <Progress
                value={overallProgress}
                label="Overall learning progress"
                detail={`${completedItems} of ${totalItems} items across ${enrolledCourses.length} courses`}
              />
              <dl className="border-line text-small grid grid-cols-2 gap-3 border-t pt-4">
                <div>
                  <dt className="text-subtle">Courses complete</dt>
                  <dd className="text-section text-ink mt-0.5 tabular-nums">0</dd>
                </div>
                <div>
                  <dt className="text-subtle">Quizzes passed</dt>
                  <dd className="text-section text-ink mt-0.5 tabular-nums">7</dd>
                </div>
                <div>
                  <dt className="text-subtle">Labs complete</dt>
                  <dd className="text-section text-ink mt-0.5 tabular-nums">3</dd>
                </div>
                <div>
                  <dt className="text-subtle">Awaiting review</dt>
                  <dd className="text-section text-ink mt-0.5 tabular-nums">2</dd>
                </div>
              </dl>
              <Button asChild variant="secondary" size="sm">
                <Link to="/app/progress">See full breakdown</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">This week</h2>
              <Suspense fallback={<Skeleton className="h-36" />}>
                <ActivityChart data={weeklyActivity} caption="Study time by day" />
              </Suspense>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-card text-ink">Recommended next</h2>
                <Badge tone="accent">Easy</Badge>
              </div>
              <p className="text-small text-muted">
                <span className="text-ink font-medium">Reverse a linked list.</span> You passed the
                arrays quiz — this is the natural next step.
              </p>
              <Button asChild variant="secondary" size="sm">
                <Link to="/app/challenges">
                  <Swords aria-hidden="true" />
                  Open challenge
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">Announcements</h2>
              <ul className="flex flex-col gap-3">
                <li className="flex flex-col gap-0.5">
                  <p className="text-small text-ink font-medium">
                    React Development opens next week
                  </p>
                  <p className="text-caption text-subtle">Club leaders · yesterday</p>
                </li>
                <li className="flex flex-col gap-0.5">
                  <p className="text-small text-ink font-medium">
                    Lab 2 deadline extended by 3 days
                  </p>
                  <p className="text-caption text-subtle">Baraka Mushi · 3 days ago</p>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">Next event</h2>
              <div className="flex items-start gap-3">
                <span className="bg-accent-subtle text-accent flex size-9 shrink-0 items-center justify-center rounded-md">
                  <CalendarClock className="size-[1.125rem]" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-small text-ink font-medium">
                    Git in anger: resolving real merge conflicts
                  </p>
                  <p className="text-caption text-subtle">Sat 10 Jan · 10:00 · Block C Lab 2</p>
                </div>
              </div>
              <Button variant="secondary" size="sm">
                Register
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
