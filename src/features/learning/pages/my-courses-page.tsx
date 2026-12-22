import { useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { BookOpen, CheckCircle2, Clock, Play } from 'lucide-react'

import { EmptyState, ErrorState } from '@/components/feedback/states'
import { PageHeader, SectionHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { useMyCourses } from '@/features/learning/hooks/use-learning'
import { formatRelative } from '@/lib/dates'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import type { EnrolledCourse } from '@/types/learning'

function CourseRow({ course }: { course: EnrolledCourse }) {
  const started = course.progress.itemsCompleted > 0

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-card text-ink">
              <Link to={`/app/courses/${course.slug}`} className="hover:underline">
                {course.title}
              </Link>
            </h3>
            <Badge>{course.category}</Badge>
            {course.progress.complete ? (
              <Badge tone="success" icon={<CheckCircle2 aria-hidden="true" />}>
                Complete
              </Badge>
            ) : null}
          </div>

          <p className="text-subtle text-caption">
            {course.instructorName}
            {course.lastActiveAt ? ` · last opened ${formatRelative(course.lastActiveAt)}` : ''}
          </p>

          <Progress
            className="max-w-md"
            value={course.progress.overall}
            label={`${course.title} progress`}
            detail={`${course.progress.itemsCompleted} of ${course.progress.itemsTotal} items`}
            tone={course.progress.complete ? 'success' : 'primary'}
          />

          {course.nextItem && !course.progress.complete ? (
            <p className="text-small text-muted">
              Next: <span className="text-ink">{course.nextItem.title}</span>
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 gap-2">
          {course.nextItem ? (
            <Button asChild>
              <Link to={`/learn/${course.slug}/${course.nextItem.type}/${course.nextItem.id}`}>
                <Play aria-hidden="true" />
                {started ? 'Continue' : 'Start'}
              </Link>
            </Button>
          ) : null}
          <Button asChild variant="secondary">
            <Link to={`/app/courses/${course.slug}`}>Course page</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function MyCoursesPage() {
  const courses = useMyCourses()
  const queryClient = useQueryClient()

  if (courses.isPending) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-10 w-48" />
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} className="h-40" />
        ))}
      </div>
    )
  }

  if (courses.isError) {
    return (
      <ErrorState
        title="We could not load your courses"
        description={messageFor(courses.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.learning.myCourses })
        }}
      />
    )
  }

  const inProgress = courses.data.filter(
    (course) => !course.progress.complete && course.progress.itemsCompleted > 0,
  )
  const notStarted = courses.data.filter((course) => course.progress.itemsCompleted === 0)
  const completed = courses.data.filter((course) => course.progress.complete)

  if (courses.data.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="My courses" />
        <EmptyState
          icon={<BookOpen aria-hidden="true" />}
          title="You are not enrolled in anything yet"
          description="Browse the catalogue and enrol in a course, or pick a learning path to have the order chosen for you."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <Link to="/app/catalogue">Browse the catalogue</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link to="/app/paths">Choose a learning path</Link>
              </Button>
            </div>
          }
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="My courses"
        description={`${courses.data.length} enrolment${courses.data.length === 1 ? '' : 's'} · ${completed.length} complete`}
        actions={
          <Button asChild variant="secondary">
            <Link to="/app/catalogue">Find another course</Link>
          </Button>
        }
      />

      {inProgress.length > 0 ? (
        <section aria-labelledby="in-progress-heading">
          <SectionHeader
            id="in-progress-heading"
            title="In progress"
            description="Pick up where you left off."
          />
          <ul className="flex flex-col gap-4">
            {inProgress.map((course) => (
              <li key={course.slug}>
                <CourseRow course={course} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {notStarted.length > 0 ? (
        <section aria-labelledby="not-started-heading">
          <SectionHeader
            id="not-started-heading"
            title="Not started"
            description="Enrolled, but nothing completed yet."
          />
          <ul className="flex flex-col gap-4">
            {notStarted.map((course) => (
              <li key={course.slug}>
                <CourseRow course={course} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {completed.length > 0 ? (
        <section aria-labelledby="completed-heading">
          <SectionHeader
            id="completed-heading"
            title="Completed"
            description="Every mandatory item done. The material stays available."
          />
          <ul className="flex flex-col gap-4">
            {completed.map((course) => (
              <li key={course.slug}>
                <CourseRow course={course} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="text-subtle text-caption flex items-center gap-2">
        <Clock className="size-3.5" aria-hidden="true" />
        Progress is calculated from what you have actually completed, weighted across lessons,
        quizzes, labs and assignments.
      </p>
    </div>
  )
}
