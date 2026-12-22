import { useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, Boxes, Code2, Lock, Target } from 'lucide-react'

import { ErrorState } from '@/components/feedback/states'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { usePath, usePaths } from '@/features/catalogue/hooks/use-catalogue'
import { PublicPage } from '@/features/public-site/components/page-shell'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import { difficultyLabel } from '@/types/common'

export function LearningPathsPage() {
  const paths = usePaths()
  const queryClient = useQueryClient()

  return (
    <PublicPage
      title="Learning paths"
      lead="A path is a sequence, not a playlist. Each course unlocks when you have the skills the next one assumes."
    >
      {paths.isPending ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      ) : paths.isError ? (
        <ErrorState
          description={messageFor(paths.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.paths.all })
          }}
        />
      ) : (
        <ul className="grid gap-5 lg:grid-cols-2">
          {paths.data.map((path) => {
            const Icon = path.slug === 'artificial-intelligence' ? Boxes : Code2
            return (
              <li key={path.id} className="flex">
                <Card className="flex flex-1 flex-col">
                  <CardContent className="flex flex-1 flex-col gap-4">
                    <div className="flex items-start gap-3">
                      <span className="bg-primary-subtle text-primary flex size-10 shrink-0 items-center justify-center rounded-md">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-section text-ink">
                          <Link to={`/paths/${path.slug}`} className="hover:underline">
                            {path.title}
                          </Link>
                        </h2>
                        <p className="text-small text-muted mt-1">{path.summary}</p>
                      </div>
                    </div>

                    <ol className="border-line flex flex-col gap-1.5 border-l pl-4">
                      {path.courseSlugs.map((slug, index) => (
                        <li key={slug} className="text-small text-muted relative">
                          <span
                            className="absolute top-1/2 -left-[1.3125rem] size-2 -translate-y-1/2 rounded-full bg-[var(--color-control)]"
                            aria-hidden="true"
                          />
                          <span className="text-caption text-subtle font-mono">
                            {String(index + 1).padStart(2, '0')}
                          </span>{' '}
                          {slug.replace(/-/g, ' ')}
                        </li>
                      ))}
                    </ol>

                    <div className="mt-auto flex flex-wrap gap-2 pt-1">
                      <Badge>{path.hours} hours</Badge>
                      <Badge>{difficultyLabel[path.difficulty]}</Badge>
                      <Badge tone="accent">Ends in a reviewed project</Badge>
                    </div>
                  </CardContent>
                  <div className="border-line border-t px-5 py-3">
                    <Button asChild variant="link" size="sm" className="px-0">
                      <Link to={`/paths/${path.slug}`}>
                        View the full path
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </PublicPage>
  )
}

export function LearningPathDetailPage() {
  const { slug = '' } = useParams()
  const path = usePath(slug)
  const queryClient = useQueryClient()

  if (path.isPending) {
    return (
      <PublicPage title="Loading path">
        <Skeleton className="h-96" />
      </PublicPage>
    )
  }

  if (path.isError) {
    return (
      <PublicPage title="Learning path">
        <ErrorState
          title="We could not load that path"
          description={messageFor(path.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.paths.detail(slug) })
          }}
        />
        <Button asChild variant="secondary" className="mt-6">
          <Link to="/paths">
            <ArrowLeft aria-hidden="true" />
            All learning paths
          </Link>
        </Button>
      </PublicPage>
    )
  }

  const data = path.data

  return (
    <PublicPage
      title={data.title}
      lead={data.summary}
      actions={
        <Button asChild>
          <Link to="/register">Join to start this path</Link>
        </Button>
      }
    >
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex min-w-0 flex-col gap-8">
          <p className="text-muted max-w-prose leading-relaxed">{data.description}</p>

          <section aria-labelledby="roadmap-heading">
            <h2 id="roadmap-heading" className="text-section text-ink mb-4">
              The roadmap
            </h2>

            {/*
              Stage state is shown with an icon, a label and a number as well as colour,
              and every locked stage names what would unlock it (FR-303, FR-304).
              Personal progress appears here once a member is enrolled, in Phase 3.
            */}
            <ol className="flex flex-col">
              {data.courses.map((course, index) => (
                <li key={course.id} className="relative flex gap-4 pb-6 last:pb-0">
                  {index < data.courses.length ? (
                    <span
                      className="bg-line absolute top-8 left-[0.9375rem] h-[calc(100%-1rem)] w-px last:hidden"
                      aria-hidden="true"
                    />
                  ) : null}

                  <span className="border-line bg-surface text-caption text-subtle z-10 flex size-8 shrink-0 items-center justify-center rounded-full border font-mono">
                    {index + 1}
                  </span>

                  <Card className="min-w-0 flex-1">
                    <CardContent className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="text-card text-ink">
                          <Link to={`/courses/${course.slug}`} className="hover:underline">
                            {course.title}
                          </Link>
                        </h3>
                        <Badge>{difficultyLabel[course.difficulty]}</Badge>
                      </div>
                      <p className="text-small text-muted">{course.summary}</p>
                      <p className="text-caption text-subtle">
                        {course.hours} hours · {course.instructorName}
                      </p>
                      {course.prerequisiteSlugs.length > 0 ? (
                        <p className="text-caption text-subtle flex items-center gap-1.5">
                          <Lock className="size-3.5" aria-hidden="true" />
                          Unlocks after {course.prerequisiteSlugs.join(', ').replace(/-/g, ' ')}
                        </p>
                      ) : null}
                    </CardContent>
                  </Card>
                </li>
              ))}

              <li className="relative flex gap-4">
                <span className="bg-accent-subtle text-accent z-10 flex size-8 shrink-0 items-center justify-center rounded-full">
                  <Target className="size-4" aria-hidden="true" />
                </span>
                <Card className="border-accent/30 bg-accent-subtle min-w-0 flex-1">
                  <CardContent className="flex flex-col gap-1">
                    <h3 className="text-card text-ink">Final project</h3>
                    <p className="text-small text-muted">{data.finalProject}</p>
                    <p className="text-caption text-subtle mt-1 flex items-center gap-1.5">
                      <Lock className="size-3.5" aria-hidden="true" />
                      Available once every course in this path is complete.
                    </p>
                  </CardContent>
                </Card>
              </li>
            </ol>
          </section>
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">What you will be able to do</h2>
              <ul className="flex flex-col gap-2">
                {data.objectives.map((objective) => (
                  <li key={objective} className="text-small text-muted flex gap-2.5">
                    <span
                      className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--color-control)]"
                      aria-hidden="true"
                    />
                    {objective}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">Before you start</h2>
              <ul className="flex flex-col gap-2">
                {data.prerequisites.map((prerequisite) => (
                  <li key={prerequisite} className="text-small text-muted">
                    {prerequisite}
                  </li>
                ))}
              </ul>
              <dl className="border-line text-small grid grid-cols-2 gap-3 border-t pt-3">
                <div>
                  <dt className="text-subtle">Total time</dt>
                  <dd className="text-ink">{data.hours} hours</dd>
                </div>
                <div>
                  <dt className="text-subtle">Courses</dt>
                  <dd className="text-ink">{data.courses.length}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Button asChild variant="secondary">
            <Link to="/paths">
              <ArrowLeft aria-hidden="true" />
              All learning paths
            </Link>
          </Button>
        </aside>
      </div>
    </PublicPage>
  )
}
