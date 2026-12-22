import { useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  Check,
  CircleDot,
  ClipboardList,
  FlaskConical,
  GraduationCap,
  Lock,
  Play,
  User,
} from 'lucide-react'

import { ErrorState } from '@/components/feedback/states'
import { PageHeader, SectionHeader } from '@/components/shared/page-header'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip } from '@/components/ui/tooltip'
import { useToast } from '@/components/ui/toast-context'
import { useEnrol, useLearnerCourse } from '@/features/learning/hooks/use-learning'
import { cn } from '@/lib/cn'
import { formatRelative } from '@/lib/dates'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import { difficultyLabel } from '@/types/common'
import type { CurriculumItemType } from '@/types/catalogue'
import type { LearnerCurriculumItem, ProgressComponent } from '@/types/learning'

const typeIcon: Record<CurriculumItemType, typeof ClipboardList> = {
  lesson: BookOpen,
  quiz: GraduationCap,
  lab: FlaskConical,
  assignment: ClipboardList,
}

const typeLabel: Record<CurriculumItemType, string> = {
  lesson: 'Lesson',
  quiz: 'Quiz',
  lab: 'Lab',
  assignment: 'Assignment',
}

const componentLabel: Record<ProgressComponent, string> = {
  lessons: 'Lessons',
  quizzes: 'Quizzes',
  labs: 'Practical labs',
  assignments: 'Assignments',
  project: 'Final project',
}

function CurriculumRow({
  item,
  courseSlug,
  enrolled,
}: {
  item: LearnerCurriculumItem
  courseSlug: string
  enrolled: boolean
}) {
  const Icon = typeIcon[item.type]
  const locked = item.state === 'locked' || !enrolled

  const body = (
    <span
      className={cn(
        'flex w-full items-center gap-3 px-4 py-3 text-left transition-colors',
        !locked && 'hover:bg-sunken/60',
        locked && 'opacity-70',
      )}
    >
      <span className="shrink-0">
        {item.state === 'complete' ? (
          <Check className="text-success size-4" aria-hidden="true" />
        ) : item.state === 'current' ? (
          <CircleDot className="text-primary size-4" aria-hidden="true" />
        ) : locked ? (
          <Lock className="text-subtle size-4" aria-hidden="true" />
        ) : (
          <Icon className="text-subtle size-4" aria-hidden="true" />
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="text-small text-ink block truncate">{item.title}</span>
        <span className="text-subtle text-caption block truncate">
          {typeLabel[item.type]} · {item.minutes} min
          {item.mandatory ? '' : ' · optional'}
          {item.state === 'complete' ? ' · done' : ''}
          {item.dueAt ? ` · due ${formatRelative(item.dueAt)}` : ''}
        </span>
      </span>

      {item.bookmarked ? (
        <Bookmark
          className="text-primary size-4 shrink-0 fill-[var(--color-primary)]"
          aria-label="Bookmarked"
        />
      ) : null}

      {item.state === 'current' ? <Badge tone="primary">Next</Badge> : null}
    </span>
  )

  if (locked) {
    return (
      <Tooltip
        content={
          enrolled
            ? (item.lockedReason ?? 'Finish the items before this one first.')
            : 'Enrol in this course to open its items.'
        }
      >
        <span aria-disabled="true" className="block cursor-not-allowed">
          {body}
        </span>
      </Tooltip>
    )
  }

  return <Link to={`/learn/${courseSlug}/${item.type}/${item.id}`}>{body}</Link>
}

export function CourseOverviewPage() {
  const { slug = '' } = useParams()
  const course = useLearnerCourse(slug)
  const enrol = useEnrol()
  const toast = useToast()
  const queryClient = useQueryClient()

  if (course.isPending) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-24" />
        <Skeleton className="h-96" />
      </div>
    )
  }

  if (course.isError) {
    return (
      <>
        <ErrorState
          title="We could not load that course"
          description={messageFor(course.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.learning.course(slug) })
          }}
        />
        <Button asChild variant="secondary" className="mt-6">
          <Link to="/app/courses">
            <ArrowLeft aria-hidden="true" />
            My courses
          </Link>
        </Button>
      </>
    )
  }

  const {
    course: detail,
    modules,
    progress,
    enrolled,
    nextItem,
    prerequisitesMissing,
  } = course.data
  const blocked = prerequisitesMissing.length > 0

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={detail.title}
        description={detail.summary}
        actions={
          enrolled && nextItem ? (
            <Button asChild>
              <Link to={`/learn/${slug}/${nextItem.type}/${nextItem.id}`}>
                <Play aria-hidden="true" />
                {progress.itemsCompleted > 0 ? 'Continue' : 'Start'}
              </Link>
            </Button>
          ) : enrolled ? null : (
            <Button
              disabled={blocked}
              loading={enrol.isPending}
              loadingLabel="Enrolling"
              onClick={() =>
                enrol.mutate(slug, {
                  onSuccess: () => toast.success(`Enrolled in ${detail.title}`),
                  onError: (error) => toast.error(messageFor(error)),
                })
              }
            >
              Enrol in this course
            </Button>
          )
        }
      />

      {/* BR-022: a blocked enrolment names the unmet prerequisite and links to it. */}
      {blocked && !enrolled ? (
        <Alert tone="warning" title="You cannot enrol yet">
          <p>
            Finish{' '}
            {prerequisitesMissing.map((title, index) => (
              <span key={title}>
                {index > 0 ? ' and ' : ''}
                <span className="text-ink font-medium">{title}</span>
              </span>
            ))}{' '}
            first. The skills in this course build directly on it.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {detail.prerequisiteSlugs.map((prerequisite) => (
              <Button key={prerequisite} asChild variant="secondary" size="sm">
                <Link to={`/app/courses/${prerequisite}`}>
                  Open {prerequisite.replace(/-/g, ' ')}
                </Link>
              </Button>
            ))}
          </div>
        </Alert>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex min-w-0 flex-col gap-8">
          <section aria-labelledby="curriculum-heading">
            <SectionHeader
              id="curriculum-heading"
              title="Curriculum"
              description={
                enrolled
                  ? 'A module unlocks once every mandatory item before it is complete.'
                  : 'Enrol to open these items.'
              }
            />

            <ol className="flex flex-col gap-4">
              {modules.map((module) => (
                <li key={module.id}>
                  <Card className="overflow-hidden">
                    <div className="border-line flex items-start justify-between gap-3 border-b px-4 py-3">
                      <div className="min-w-0">
                        <h3 className="text-card text-ink">
                          {module.position}. {module.title}
                        </h3>
                        <p className="text-small text-muted mt-0.5">{module.summary}</p>
                      </div>
                      {module.state === 'complete' ? (
                        <Badge tone="success" icon={<Check aria-hidden="true" />}>
                          Complete
                        </Badge>
                      ) : module.state === 'locked' ? (
                        <Badge icon={<Lock aria-hidden="true" />}>Locked</Badge>
                      ) : (
                        <Badge tone="primary">In progress</Badge>
                      )}
                    </div>

                    {/* FR-304: a locked module states what would unlock it. */}
                    {module.lockedReason ? (
                      <p className="text-subtle border-line bg-sunken text-caption border-b px-4 py-2">
                        {module.lockedReason}
                      </p>
                    ) : null}

                    <ul className="divide-y divide-[var(--color-line)]">
                      {module.items.map((item) => (
                        <li key={item.id}>
                          <CurriculumRow item={item} courseSlug={slug} enrolled={enrolled} />
                        </li>
                      ))}
                    </ul>
                  </Card>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          {enrolled ? (
            <Card>
              <CardContent className="flex flex-col gap-4">
                <h2 className="text-card text-ink">Your progress</h2>
                <Progress
                  value={progress.overall}
                  label={`${detail.title} progress`}
                  detail={`${progress.itemsCompleted} of ${progress.itemsTotal} items`}
                  tone={progress.complete ? 'success' : 'primary'}
                />

                {/* Completion and performance are separate measures (BR-038). */}
                <dl className="border-line text-small flex flex-col gap-2 border-t pt-3">
                  {progress.components.map((component) => (
                    <div
                      key={component.component}
                      className="flex items-center justify-between gap-3"
                    >
                      <dt className="text-muted">
                        {componentLabel[component.component]}
                        <span className="text-subtle"> · {component.weight}% of the course</span>
                      </dt>
                      <dd className="text-ink tabular-nums">
                        {component.completed}/{component.total}
                      </dd>
                    </div>
                  ))}
                </dl>

                {progress.mandatoryOutstanding.length > 0 ? (
                  <div className="border-line border-t pt-3">
                    <p className="text-small text-ink font-medium">Still required</p>
                    <ul className="mt-1 flex flex-col gap-1">
                      {progress.mandatoryOutstanding.slice(0, 5).map((title) => (
                        <li key={title} className="text-small text-muted">
                          {title}
                        </li>
                      ))}
                      {progress.mandatoryOutstanding.length > 5 ? (
                        <li className="text-subtle text-caption">
                          and {progress.mandatoryOutstanding.length - 5} more
                        </li>
                      ) : null}
                    </ul>
                  </div>
                ) : (
                  <p className="text-success border-line text-small flex items-center gap-2 border-t pt-3">
                    <Check className="size-4" aria-hidden="true" />
                    Every mandatory item is complete.
                  </p>
                )}
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">About this course</h2>
              <dl className="text-small flex flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-subtle flex items-center gap-1.5">
                    <User className="size-3.5" aria-hidden="true" />
                    Instructor
                  </dt>
                  <dd className="text-ink text-right">{detail.instructorName}</dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-subtle">Difficulty</dt>
                  <dd className="text-ink text-right">{difficultyLabel[detail.difficulty]}</dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-subtle">Estimated time</dt>
                  <dd className="text-ink text-right">{detail.hours} hours</dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-subtle">Enrolled</dt>
                  <dd className="text-ink text-right">{detail.enrolledCount} members</dd>
                </div>
              </dl>

              <div className="border-line border-t pt-3">
                <p className="text-small text-ink font-medium">What you will be able to do</p>
                <ul className="mt-1 flex flex-col gap-1.5">
                  {detail.objectives.map((objective) => (
                    <li key={objective} className="text-small text-muted flex gap-2">
                      <span
                        className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--color-control)]"
                        aria-hidden="true"
                      />
                      {objective}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          <Button asChild variant="secondary">
            <Link to="/app/courses">
              <ArrowLeft aria-hidden="true" />
              My courses
            </Link>
          </Button>
        </aside>
      </div>
    </div>
  )
}
