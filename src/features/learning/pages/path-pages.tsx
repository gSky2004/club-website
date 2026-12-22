import { useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, Boxes, Check, CircleDot, Code2, Lock, Target } from 'lucide-react'

import { ErrorState } from '@/components/feedback/states'
import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/features/auth/auth-context'
import { usePaths } from '@/features/catalogue/hooks/use-catalogue'
import { usePathProgress } from '@/features/learning/hooks/use-learning'
import { cn } from '@/lib/cn'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import { difficultyLabel } from '@/types/common'
import type { PathStage } from '@/types/learning'

export function MyPathsPage() {
  const paths = usePaths()
  const { user } = useAuth()
  const queryClient = useQueryClient()

  if (paths.isPending) {
    return (
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
    )
  }

  if (paths.isError) {
    return (
      <ErrorState
        description={messageFor(paths.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.paths.all })
        }}
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Learning paths"
        description="A path puts the courses in the order the skills actually build on each other."
      />

      <ul className="grid gap-5 lg:grid-cols-2">
        {paths.data.map((path) => {
          const Icon = path.slug === 'artificial-intelligence' ? Boxes : Code2
          const chosen = user?.selectedPathSlug === path.slug

          return (
            <li key={path.id} className="flex">
              <Card className={cn('flex flex-1 flex-col', chosen && 'border-primary/40')}>
                <CardContent className="flex flex-1 flex-col gap-4">
                  <div className="flex items-start gap-3">
                    <span className="bg-primary-subtle text-primary flex size-10 shrink-0 items-center justify-center rounded-md">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-section text-ink">{path.title}</h2>
                        {chosen ? <Badge tone="primary">Your path</Badge> : null}
                      </div>
                      <p className="text-small text-muted mt-1">{path.summary}</p>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-wrap gap-2">
                    <Badge>{path.hours} hours</Badge>
                    <Badge>{difficultyLabel[path.difficulty]}</Badge>
                    <Badge>{path.courseSlugs.length} courses</Badge>
                  </div>
                </CardContent>
                <div className="border-line border-t px-5 py-3">
                  <Button asChild variant={chosen ? 'primary' : 'secondary'} size="sm">
                    <Link to={`/app/paths/${path.slug}`}>
                      Open the roadmap
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </Card>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const stateBadge = {
  complete: { tone: 'success' as const, label: 'Complete', Icon: Check },
  current: { tone: 'primary' as const, label: 'In progress', Icon: CircleDot },
  available: { tone: 'neutral' as const, label: 'Available', Icon: ArrowRight },
  locked: { tone: 'neutral' as const, label: 'Locked', Icon: Lock },
}

function Stage({ stage, index, isLast }: { stage: PathStage; index: number; isLast: boolean }) {
  const { tone, label, Icon } = stateBadge[stage.state]

  return (
    <li className="relative flex gap-4 pb-6 last:pb-0">
      {!isLast ? (
        <span
          className="bg-line absolute top-9 left-[0.9375rem] h-[calc(100%-1.5rem)] w-px"
          aria-hidden="true"
        />
      ) : null}

      <span
        className={cn(
          'text-caption z-10 flex size-8 shrink-0 items-center justify-center rounded-full border',
          stage.state === 'complete' && 'border-success bg-success text-white',
          stage.state === 'current' && 'border-primary bg-primary text-on-primary',
          stage.state !== 'complete' &&
            stage.state !== 'current' &&
            'border-line bg-surface text-subtle',
        )}
      >
        {stage.state === 'complete' ? (
          <Check className="size-4" aria-hidden="true" />
        ) : stage.state === 'locked' ? (
          <Lock className="size-3.5" aria-hidden="true" />
        ) : (
          <span className="font-mono">{index + 1}</span>
        )}
      </span>

      <Card className="min-w-0 flex-1">
        <CardContent className="flex flex-col gap-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-card text-ink">
              <Link to={`/app/courses/${stage.courseSlug}`} className="hover:underline">
                {stage.title}
              </Link>
            </h3>
            <Badge tone={tone} icon={<Icon aria-hidden="true" />}>
              {label}
            </Badge>
          </div>

          <p className="text-small text-muted">{stage.summary}</p>
          <p className="text-subtle text-caption">{stage.hours} hours</p>

          {stage.progress && stage.enrolled ? (
            <Progress
              className="mt-1"
              value={stage.progress.overall}
              label={`${stage.title} progress`}
              detail={`${stage.progress.itemsCompleted} of ${stage.progress.itemsTotal} items`}
              size="sm"
              tone={stage.progress.complete ? 'success' : 'primary'}
            />
          ) : null}

          {/* FR-304: every locked stage names the specific thing that would unlock it. */}
          {stage.lockedReason ? (
            <p className="text-subtle text-caption flex items-start gap-1.5">
              <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              {stage.lockedReason}
            </p>
          ) : null}

          {stage.state !== 'locked' ? (
            <Button asChild variant="secondary" size="sm" className="mt-1 self-start">
              <Link to={`/app/courses/${stage.courseSlug}`}>
                {stage.enrolled ? 'Open course' : 'View and enrol'}
              </Link>
            </Button>
          ) : null}
        </CardContent>
      </Card>
    </li>
  )
}

export function PathRoadmapPage() {
  const { slug = '' } = useParams()
  const path = usePathProgress(slug)
  const queryClient = useQueryClient()

  if (path.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-96" />
      </div>
    )
  }

  if (path.isError) {
    return (
      <>
        <ErrorState
          title="We could not load that path"
          description={messageFor(path.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.learning.path(slug) })
          }}
        />
        <Button asChild variant="secondary" className="mt-6">
          <Link to="/app/paths">
            <ArrowLeft aria-hidden="true" />
            All paths
          </Link>
        </Button>
      </>
    )
  }

  const data = path.data

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={data.title}
        description={`${data.coursesComplete} of ${data.coursesTotal} courses complete.`}
      />

      <Card>
        <CardContent>
          <Progress
            value={data.overall}
            label={`${data.title} progress`}
            detail={`${data.coursesComplete} of ${data.coursesTotal} courses complete`}
            tone={data.finalProjectUnlocked ? 'success' : 'primary'}
          />
        </CardContent>
      </Card>

      <section aria-labelledby="roadmap-heading">
        <h2 id="roadmap-heading" className="sr-only">
          Roadmap
        </h2>

        <ol className="flex flex-col">
          {data.stages.map((stage, index) => (
            <Stage key={stage.courseSlug} stage={stage} index={index} isLast={false} />
          ))}

          <li className="relative flex gap-4">
            <span
              className={cn(
                'z-10 flex size-8 shrink-0 items-center justify-center rounded-full',
                data.finalProjectUnlocked
                  ? 'bg-accent text-on-accent'
                  : 'bg-accent-subtle text-accent',
              )}
            >
              <Target className="size-4" aria-hidden="true" />
            </span>
            <Card className="border-accent/30 bg-accent-subtle min-w-0 flex-1">
              <CardContent className="flex flex-col gap-1">
                <h3 className="text-card text-ink">Final project</h3>
                <p className="text-small text-muted">{data.finalProject}</p>
                <p className="text-subtle text-caption mt-1 flex items-center gap-1.5">
                  <Lock className="size-3.5" aria-hidden="true" />
                  {data.finalProjectUnlocked
                    ? 'Unlocked. Speak to a mentor to agree a brief.'
                    : 'Available once every course in this path is complete.'}
                </p>
              </CardContent>
            </Card>
          </li>
        </ol>
      </section>

      <Button asChild variant="secondary" className="self-start">
        <Link to="/app/paths">
          <ArrowLeft aria-hidden="true" />
          All paths
        </Link>
      </Button>
    </div>
  )
}
