import { Suspense, lazy } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Flame,
  FlaskConical,
  GraduationCap,
} from 'lucide-react'

import { EmptyState, ErrorState } from '@/components/feedback/states'
import { PageHeader, SectionHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { useProgressAnalytics } from '@/features/learning/hooks/use-learning'
import { cn } from '@/lib/cn'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import type { ProgressComponent } from '@/types/learning'

const ActivityChart = lazy(async () => ({
  default: (await import('@/components/charts/activity-chart')).ActivityChart,
}))

const componentLabel: Record<ProgressComponent, string> = {
  lessons: 'Lessons',
  quizzes: 'Quizzes',
  labs: 'Labs',
  assignments: 'Assignments',
  project: 'Project',
}

/** A 28-day calendar of activity. Intensity carries a number, not only a shade (NFR-002). */
function ActivityCalendar({ data }: { data: Array<{ date: string; items: number }> }) {
  const max = Math.max(1, ...data.map((day) => day.items))

  return (
    <figure className="m-0 flex flex-col gap-2">
      <ol className="grid grid-cols-7 gap-1.5" aria-hidden="true">
        {data.map((day) => {
          const intensity = day.items === 0 ? 0 : Math.ceil((day.items / max) * 3)
          return (
            <li
              key={day.date}
              title={`${new Date(day.date).toDateString()}: ${day.items} item${day.items === 1 ? '' : 's'}`}
              className={cn(
                'flex aspect-square items-center justify-center rounded-sm text-[0.625rem] tabular-nums',
                intensity === 0 && 'bg-sunken text-subtle',
                intensity === 1 && 'bg-primary/30 text-ink',
                intensity === 2 && 'bg-primary/60 text-white',
                intensity >= 3 && 'bg-primary text-on-primary',
              )}
            >
              {day.items > 0 ? day.items : ''}
            </li>
          )
        })}
      </ol>

      <figcaption className="text-subtle text-caption">
        Items completed per day over the last four weeks.
      </figcaption>

      <table className="sr-only">
        <caption>Items completed per day</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Items completed</th>
          </tr>
        </thead>
        <tbody>
          {data.map((day) => (
            <tr key={day.date}>
              <th scope="row">{new Date(day.date).toDateString()}</th>
              <td>{day.items}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

export function ProgressPage() {
  const analytics = useProgressAnalytics()
  const queryClient = useQueryClient()

  if (analytics.isPending) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-28" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    )
  }

  if (analytics.isError) {
    return (
      <ErrorState
        title="We could not load your progress"
        description={messageFor(analytics.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.learning.analytics })
        }}
      />
    )
  }

  const data = analytics.data

  if (data.courses.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="My progress" />
        <EmptyState
          icon={<BookOpen aria-hidden="true" />}
          title="Nothing to measure yet"
          description="Enrol in a course and your progress will appear here, computed from what you complete."
          action={
            <Button asChild>
              <Link to="/app/catalogue">Browse the catalogue</Link>
            </Button>
          }
        />
      </div>
    )
  }

  const { assessments } = data

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="My progress"
        description="Everything here is calculated from what you have actually completed."
      />

      <Card>
        <CardContent className="flex flex-col gap-4">
          <Progress
            value={data.overall}
            label="Overall learning progress"
            detail={`${data.itemsCompleted} of ${data.itemsTotal} items across ${data.courses.length} course${data.courses.length === 1 ? '' : 's'}`}
          />

          <dl className="border-line grid grid-cols-2 gap-4 border-t pt-4 sm:grid-cols-4">
            {[
              {
                label: 'Courses complete',
                value: data.courses.filter((course) => course.complete).length,
                icon: CheckCircle2,
              },
              { label: 'Quizzes passed', value: assessments.quizzesPassed, icon: GraduationCap },
              { label: 'Labs complete', value: assessments.labsComplete, icon: FlaskConical },
              {
                label: 'Awaiting review',
                value: assessments.awaitingReview,
                icon: ClipboardList,
              },
            ].map((stat) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="flex flex-col gap-1">
                  <dt className="text-subtle text-caption flex items-center gap-1.5">
                    <Icon className="size-3.5" aria-hidden="true" />
                    {stat.label}
                  </dt>
                  <dd className="text-title text-ink tabular-nums">{stat.value}</dd>
                </div>
              )
            })}
          </dl>
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="flex min-w-0 flex-col gap-8">
          {/* FR-902: per-course and per-component completion */}
          <section aria-labelledby="courses-heading">
            <SectionHeader
              id="courses-heading"
              title="By course"
              description="Weighted across the components each course actually has."
            />
            <ul className="flex flex-col gap-4">
              {data.courses.map((course) => (
                <li key={course.slug}>
                  <Card>
                    <CardContent className="flex flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-card text-ink">
                          <Link to={`/app/courses/${course.slug}`} className="hover:underline">
                            {course.title}
                          </Link>
                        </h3>
                        {course.complete ? (
                          <Badge tone="success" icon={<CheckCircle2 aria-hidden="true" />}>
                            Complete
                          </Badge>
                        ) : (
                          <Badge>{course.mandatoryOutstanding} items outstanding</Badge>
                        )}
                      </div>

                      <Progress
                        value={course.overall}
                        label={`${course.title} progress`}
                        tone={course.complete ? 'success' : 'primary'}
                      />

                      <ul className="border-line grid grid-cols-2 gap-2 border-t pt-3 sm:grid-cols-4">
                        {course.components.map((component) => (
                          <li key={component.component} className="flex flex-col">
                            <span className="text-subtle text-caption">
                              {componentLabel[component.component]}
                            </span>
                            <span className="text-small text-ink tabular-nums">
                              {component.completed}/{component.total}
                              <span className="text-subtle"> · {component.weight}%</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          </section>

          {/* FR-903: assessment performance, kept separate from completion (BR-038) */}
          <section aria-labelledby="assessment-heading">
            <SectionHeader
              id="assessment-heading"
              title="Assessment performance"
              description="How well you did, as opposed to how much you finished. These are different measures."
            />
            <Card>
              <CardContent>
                <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {[
                    {
                      label: 'Quiz attempts',
                      value: `${assessments.quizzesPassed} passed of ${assessments.quizzesAttempted}`,
                    },
                    {
                      label: 'Average quiz score',
                      value:
                        assessments.averageQuizScore === null
                          ? 'No attempts yet'
                          : `${assessments.averageQuizScore}%`,
                    },
                    {
                      label: 'Assignments submitted',
                      value: `${assessments.assignmentsSubmitted}`,
                    },
                    {
                      label: 'Assignments graded',
                      value: `${assessments.assignmentsGraded}`,
                    },
                    {
                      label: 'Average assignment score',
                      value:
                        assessments.averageAssignmentScore === null
                          ? 'Nothing graded yet'
                          : `${assessments.averageAssignmentScore}`,
                    },
                    { label: 'Labs complete', value: `${assessments.labsComplete}` },
                  ].map((stat) => (
                    <div key={stat.label} className="flex flex-col gap-0.5">
                      <dt className="text-subtle text-caption">{stat.label}</dt>
                      <dd className="text-small text-ink">{stat.value}</dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">This week</h2>
              <Suspense fallback={<Skeleton className="h-36" />}>
                <ActivityChart data={data.weeklyActivity} caption="Study time by day" />
              </Suspense>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-card text-ink">Learning calendar</h2>
                <Badge tone="warning" icon={<Flame aria-hidden="true" />}>
                  {data.streak.current}-day streak
                </Badge>
              </div>
              <ActivityCalendar data={data.calendar} />
              <p className="text-subtle border-line text-caption border-t pt-3">
                Longest streak: {data.streak.longest} day{data.streak.longest === 1 ? '' : 's'}.
              </p>
            </CardContent>
          </Card>

          {/* FR-904 */}
          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">By skill area</h2>
              <ul className="flex flex-col gap-3">
                {data.bySkill.map((skill) => (
                  <li key={skill.skill}>
                    <Progress
                      value={skill.percent}
                      label={`${skill.skill} progress`}
                      detail={skill.skill}
                      size="sm"
                    />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
