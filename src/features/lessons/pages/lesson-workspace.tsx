import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChevronLeft,
  CircleDot,
  ClipboardList,
  Download,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  Lightbulb,
  List,
  Lock,
  Maximize2,
  MessageCircleQuestion,
  Minimize2,
  NotebookPen,
  TriangleAlert,
} from 'lucide-react'

import { ErrorState } from '@/components/feedback/states'
import { ReportIssueDialog } from '@/features/lessons/components/report-issue-dialog'
import { CodeBlock } from '@/components/shared/code-block'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip } from '@/components/ui/tooltip'
import { useToast } from '@/components/ui/toast-context'
import {
  useCourseItem,
  useLearnerCourse,
  useSaveNote,
  useSaveResumePoint,
  useSetCompletion,
  useToggleBookmark,
} from '@/features/learning/hooks/use-learning'
import { cn } from '@/lib/cn'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import type { CurriculumItemType } from '@/types/catalogue'
import type { ContentBlock, LearnerCurriculumItem, LearnerModule, Resource } from '@/types/learning'

const typeIcon: Record<CurriculumItemType, typeof ClipboardList> = {
  lesson: NotebookPen,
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

function CurriculumItemLink({
  item,
  courseSlug,
  onNavigate,
}: {
  item: LearnerCurriculumItem
  courseSlug: string
  onNavigate?: () => void
}) {
  const Icon = typeIcon[item.type]
  const isCurrent = item.state === 'current'
  const isLocked = item.state === 'locked'

  const content = (
    <span
      className={cn(
        'text-small flex w-full items-start gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors',
        isCurrent && 'bg-primary-subtle text-primary font-medium',
        !isCurrent && !isLocked && 'text-muted hover:bg-sunken hover:text-ink',
        isLocked && 'text-subtle',
      )}
    >
      <span className="mt-0.5 shrink-0">
        {item.state === 'complete' ? (
          <Check className="text-success size-4" aria-hidden="true" />
        ) : isCurrent ? (
          <CircleDot className="size-4" aria-hidden="true" />
        ) : isLocked ? (
          <Lock className="size-4" aria-hidden="true" />
        ) : (
          <Icon className="size-4" aria-hidden="true" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block">{item.title}</span>
        <span className="text-subtle text-caption mt-0.5 block">
          {typeLabel[item.type]} · {item.minutes} min
          {item.state === 'complete' ? ' · done' : ''}
        </span>
      </span>
      {item.bookmarked ? (
        <Bookmark
          className="text-primary mt-0.5 size-3.5 shrink-0 fill-[var(--color-primary)]"
          aria-label="Bookmarked"
        />
      ) : null}
    </span>
  )

  if (isLocked) {
    return (
      <Tooltip content={item.lockedReason ?? 'Finish the items before this one first.'}>
        <span aria-disabled="true" className="block cursor-not-allowed">
          {content}
        </span>
      </Tooltip>
    )
  }

  return (
    <Link
      to={`/learn/${courseSlug}/${item.type}/${item.id}`}
      onClick={onNavigate}
      aria-current={isCurrent ? 'page' : undefined}
    >
      {content}
    </Link>
  )
}

function Curriculum({
  modules,
  courseSlug,
  completed,
  total,
  onNavigate,
}: {
  modules: LearnerModule[]
  courseSlug: string
  completed: number
  total: number
  onNavigate?: () => void
}) {
  return (
    <div className="flex flex-col gap-4 p-3">
      <div className="px-2.5">
        <Progress
          value={total === 0 ? 0 : (completed / total) * 100}
          label="Course progress"
          detail={`${completed} of ${total} items`}
          size="sm"
        />
      </div>

      {modules.map((module) => (
        <div key={module.id} className="flex flex-col gap-0.5">
          <p className="text-subtle text-caption px-2.5 pb-1 font-semibold tracking-wide uppercase">
            {module.position}. {module.title}
          </p>
          <ul className="flex flex-col">
            {module.items.map((item) => (
              <li key={item.id}>
                <CurriculumItemLink
                  item={item}
                  courseSlug={courseSlug}
                  {...(onNavigate ? { onNavigate } : {})}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function ResourceLink({ resource }: { resource: Resource }) {
  const external = resource.kind === 'link' || resource.kind === 'repo'

  return (
    <a
      href={resource.url}
      {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : { download: true })}
      className="hover:bg-sunken text-small text-muted hover:text-ink flex items-start gap-2.5 rounded-md px-2 py-2 transition-colors"
    >
      {external ? (
        <ExternalLink className="text-subtle mt-0.5 size-4 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="text-subtle mt-0.5 size-4 shrink-0" aria-hidden="true" />
      )}
      <span className="min-w-0">
        <span className="block truncate">{resource.label}</span>
        <span className="text-subtle text-caption block">{resource.meta}</span>
      </span>
    </a>
  )
}

function Block({ block }: { block: ContentBlock }) {
  switch (block.kind) {
    case 'heading':
      return <h2 className="text-section text-ink mt-2">{block.text}</h2>

    case 'paragraph':
      return <p className="text-muted leading-[1.75]">{block.text}</p>

    case 'list':
      return block.ordered ? (
        <ol className="text-muted flex list-inside list-decimal flex-col gap-2">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      ) : (
        <ul className="text-muted flex flex-col gap-2">
          {block.items.map((item) => (
            <li key={item} className="flex gap-2.5">
              <span
                className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--color-control)]"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )

    case 'definitions':
      return (
        <dl className="flex flex-col gap-2">
          {block.items.map((item) => (
            <div key={item.term} className="flex gap-2.5">
              <span
                className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--color-control)]"
                aria-hidden="true"
              />
              <div>
                <dt className="text-ink inline font-medium">{item.term}</dt>
                <dd className="text-muted inline"> — {item.description}</dd>
              </div>
            </div>
          ))}
        </dl>
      )

    case 'code':
      return (
        <CodeBlock
          language={block.language}
          code={block.code}
          {...(block.caption ? { caption: block.caption } : {})}
        />
      )

    case 'callout':
      return (
        <div
          className={cn(
            'flex gap-3 rounded-md border p-4',
            block.tone === 'tip'
              ? 'border-accent/30 bg-accent-subtle'
              : 'border-warning/30 bg-warning-subtle',
          )}
        >
          {block.tone === 'tip' ? (
            <Lightbulb className="text-accent mt-0.5 size-5 shrink-0" aria-hidden="true" />
          ) : (
            <TriangleAlert className="text-warning mt-0.5 size-5 shrink-0" aria-hidden="true" />
          )}
          <p className="text-small text-muted">
            <strong className="text-ink font-medium">{block.title}</strong> {block.text}
          </p>
        </div>
      )

    case 'video':
      return (
        <figure className="m-0 flex flex-col gap-2">
          <a
            href={block.url}
            target="_blank"
            rel="noreferrer noopener"
            className="hover:bg-sunken border-line flex items-center gap-3 rounded-md border p-4 transition-colors"
          >
            <ExternalLink className="text-subtle size-5 shrink-0" aria-hidden="true" />
            <span>
              <span className="text-small text-ink block font-medium">{block.title}</span>
              <span className="text-subtle text-caption block">
                External video · {block.minutes} min
              </span>
            </span>
          </a>
          <figcaption className="text-subtle text-caption">
            Opens in a new tab. Video is hosted externally to keep this page light on data.
          </figcaption>
        </figure>
      )

    default:
      return null
  }
}

/**
 * Personal notes. Remounted per item (key={itemId}) so the draft always belongs to the
 * item on screen — no synchronising state with props, and nothing to clobber.
 */
function NotesPanel({ itemId, initialBody }: { itemId: string; initialBody: string }) {
  const [draft, setDraft] = useState(initialBody)
  const [saved, setSaved] = useState(true)
  const timer = useRef<number | undefined>(undefined)
  const saveNote = useSaveNote()

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function handleChange(value: string) {
    setDraft(value)
    setSaved(false)
    window.clearTimeout(timer.current)
    // Debounced, so typing is not one request per keystroke (FR-412).
    timer.current = window.setTimeout(() => {
      saveNote.mutate({ itemId, body: value }, { onSuccess: () => setSaved(true) })
    }, 600)
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="lesson-notes" className="text-card text-ink flex items-center gap-2">
        <NotebookPen className="text-subtle size-4" aria-hidden="true" />
        My notes
      </label>
      <textarea
        id="lesson-notes"
        value={draft}
        onChange={(event) => handleChange(event.target.value)}
        rows={6}
        placeholder="Notes save as you type."
        className="border-control placeholder:text-subtle bg-surface text-small text-ink w-full rounded-md border p-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
      />
      <p className="text-subtle text-caption" role="status">
        {draft.length === 0
          ? 'Nothing saved yet'
          : saved
            ? `Saved · ${draft.length} characters`
            : 'Saving…'}
      </p>
    </div>
  )
}

function WorkspaceSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-[var(--width-reading)] flex-col gap-4 px-4 py-8">
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-10 w-72" />
      <Skeleton className="h-40" />
      <Skeleton className="h-64" />
    </div>
  )
}

export function LessonWorkspace() {
  const { courseSlug = '', itemId = '' } = useParams()
  const [focusMode, setFocusMode] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

  const course = useLearnerCourse(courseSlug)
  const item = useCourseItem(courseSlug, itemId)
  const setCompletion = useSetCompletion(courseSlug)
  const toggleBookmark = useToggleBookmark(courseSlug)
  const saveResume = useSaveResumePoint(courseSlug)
  const toast = useToast()
  const queryClient = useQueryClient()

  const locked = item.data?.locked
  const resumeMutate = saveResume.mutate

  // FR-409: record where the member is, so Resume brings them back here.
  useEffect(() => {
    if (locked !== false) return
    const ratio =
      contentRef.current && contentRef.current.scrollHeight > 0
        ? window.scrollY / contentRef.current.scrollHeight
        : 0
    resumeMutate({ itemId, scrollRatio: Number.isFinite(ratio) ? ratio : 0 })
  }, [itemId, locked, resumeMutate])

  if (course.isPending || item.isPending) {
    return (
      <div className="bg-canvas min-h-dvh">
        <WorkspaceSkeleton />
      </div>
    )
  }

  if (item.isError || course.isError) {
    return (
      <div className="mx-auto w-full max-w-[var(--width-reading)] px-4 py-10">
        <ErrorState
          title="We could not open this item"
          description={messageFor(item.error ?? course.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.learning.all })
          }}
        />
        <Button asChild variant="secondary" className="mt-6">
          <Link to={`/app/courses/${courseSlug}`}>
            <ArrowLeft aria-hidden="true" />
            Back to the course
          </Link>
        </Button>
      </div>
    )
  }

  const view = item.data
  const { modules, progress } = course.data
  const Icon = typeIcon[view.item.type]

  return (
    <div className="bg-canvas flex min-h-dvh flex-col">
      {/* Workspace bar — deliberately not the application top bar (ADR-005) */}
      <header className="border-line bg-surface sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b px-3 sm:px-4">
        <Button asChild variant="ghost" size="sm" className="shrink-0">
          <Link to={`/app/courses/${courseSlug}`}>
            <ChevronLeft aria-hidden="true" />
            <span className="hidden sm:inline">Back to course</span>
          </Link>
        </Button>

        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm" className="lg:hidden">
              <List aria-hidden="true" />
              Curriculum
            </Button>
          </SheetTrigger>
          <SheetContent title="Course curriculum">
            <Curriculum
              modules={modules}
              courseSlug={courseSlug}
              completed={progress.itemsCompleted}
              total={progress.itemsTotal}
              onNavigate={() => setDrawerOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <div className="mx-auto hidden min-w-0 flex-col items-center sm:flex">
          <p className="text-small text-ink truncate font-medium">{view.courseTitle}</p>
          <p className="text-subtle text-caption truncate">{view.moduleTitle}</p>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-pressed={view.bookmarked}
            aria-label={view.bookmarked ? 'Remove bookmark' : 'Bookmark this item'}
            onClick={() => toggleBookmark.mutate(itemId)}
          >
            <Bookmark
              className={cn(
                view.bookmarked && 'fill-[var(--color-primary)] text-[var(--color-primary)]',
              )}
              aria-hidden="true"
            />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:inline-flex"
            aria-pressed={focusMode}
            aria-label={focusMode ? 'Exit focus mode' : 'Enter focus mode'}
            onClick={() => setFocusMode((value) => !value)}
          >
            {focusMode ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
          </Button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Curriculum rail */}
        <aside
          className={cn(
            'border-line bg-surface hidden w-[18rem] shrink-0 overflow-y-auto border-r',
            !focusMode && 'lg:block',
          )}
          aria-label="Course curriculum"
        >
          <Curriculum
            modules={modules}
            courseSlug={courseSlug}
            completed={progress.itemsCompleted}
            total={progress.itemsTotal}
          />
        </aside>

        {/* Content */}
        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8" ref={contentRef}>
          <article className="mx-auto flex w-full max-w-[var(--width-reading)] flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary" icon={<Icon aria-hidden="true" />}>
                {typeLabel[view.item.type]}
              </Badge>
              <Badge>{view.item.minutes} min</Badge>
              {view.complete ? (
                <Badge tone="success" icon={<Check aria-hidden="true" />}>
                  Completed
                </Badge>
              ) : null}
            </div>

            <h1 className="font-display text-ink text-[1.875rem] leading-tight font-semibold tracking-tight">
              {view.item.title}
            </h1>

            {view.locked ? (
              <Alert tone="warning" title="This item is locked">
                <p>{view.lockedReason ?? 'Finish the items before this one first.'}</p>
              </Alert>
            ) : view.lesson ? (
              <>
                <p className="text-muted text-[1.0625rem] leading-relaxed">{view.lesson.summary}</p>
                {view.lesson.blocks.map((block, index) => (
                  <Block key={index} block={block} />
                ))}
              </>
            ) : view.item.type === 'lesson' ? (
              <Alert tone="info" title="This lesson is still being written">
                <p>
                  The instructor has outlined this lesson but not yet published its content. The
                  rest of the module is available in the meantime.
                </p>
              </Alert>
            ) : (
              <Alert tone="info" title={`${typeLabel[view.item.type]}s arrive in Phase 4`}>
                <p>
                  This item is part of the curriculum and counts towards your progress, but the{' '}
                  {typeLabel[view.item.type].toLowerCase()} interface has not been built yet. You
                  can still mark it complete to see how progress propagates.
                </p>
              </Alert>
            )}

            {/* Completion and navigation */}
            {!view.locked ? (
              <div className="border-line mt-4 flex flex-col gap-4 border-t pt-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    size="lg"
                    variant={view.complete ? 'secondary' : 'primary'}
                    loading={setCompletion.isPending}
                    loadingLabel="Saving"
                    onClick={() =>
                      setCompletion.mutate(
                        { itemId, complete: !view.complete },
                        {
                          onSuccess: (result) => {
                            if (!view.complete) {
                              toast.toast({
                                title: 'Marked complete',
                                description: `${result.progress.itemsCompleted} of ${result.progress.itemsTotal} items done — ${result.progress.overall}% of the course.`,
                                tone: 'success',
                                action: {
                                  label: 'Undo',
                                  onClick: () => setCompletion.mutate({ itemId, complete: false }),
                                },
                              })
                            }
                          },
                          onError: (error) => toast.error(messageFor(error)),
                        },
                      )
                    }
                  >
                    {view.complete ? (
                      <>
                        <Check aria-hidden="true" />
                        Marked complete
                      </>
                    ) : (
                      'Mark as complete'
                    )}
                  </Button>
                  <p className="text-subtle text-caption">
                    Completing this item updates your course and path progress.
                  </p>
                </div>

                <nav aria-label="Lesson" className="flex items-stretch justify-between gap-3">
                  {view.previousItemId ? (
                    <Button
                      asChild
                      variant="secondary"
                      className="flex-1 justify-start sm:flex-none"
                    >
                      <Link to={`/learn/${courseSlug}/lesson/${view.previousItemId}`}>
                        <ArrowLeft aria-hidden="true" />
                        <span className="truncate">Previous</span>
                      </Link>
                    </Button>
                  ) : (
                    <span />
                  )}

                  {view.nextItemId ? (
                    <Button asChild className="flex-1 justify-end sm:flex-none">
                      <Link to={`/learn/${courseSlug}/lesson/${view.nextItemId}`}>
                        <span className="truncate">Next</span>
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    </Button>
                  ) : (
                    <Button asChild variant="secondary">
                      <Link to={`/app/courses/${courseSlug}`}>Back to the course</Link>
                    </Button>
                  )}
                </nav>
              </div>
            ) : (
              <Button asChild variant="secondary" className="mt-4 self-start">
                <Link to={`/app/courses/${courseSlug}`}>
                  <ArrowLeft aria-hidden="true" />
                  Back to the course
                </Link>
              </Button>
            )}
          </article>
        </main>

        {/* Study panel */}
        <aside
          className={cn(
            'border-line bg-surface hidden w-[18rem] shrink-0 overflow-y-auto border-l',
            !focusMode && 'xl:block',
          )}
          aria-label="Study tools"
        >
          <div className="flex flex-col gap-5 p-4">
            <NotesPanel key={itemId} itemId={itemId} initialBody={view.note} />

            {view.lesson && view.lesson.resources.length > 0 ? (
              <div className="flex flex-col gap-2">
                <h2 className="text-card text-ink">Resources</h2>
                <ul className="flex flex-col gap-1">
                  {view.lesson.resources.map((resource) => (
                    <li key={resource.id}>
                      <ResourceLink resource={resource} />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="border-line flex flex-col gap-2 border-t pt-4">
              <Button
                variant="secondary"
                size="sm"
                className="justify-start"
                onClick={() =>
                  toast.toast({
                    title: 'Discussions arrive in Phase 7',
                    description: 'Lesson questions and answers are part of the community module.',
                    tone: 'info',
                  })
                }
              >
                <MessageCircleQuestion aria-hidden="true" />
                Ask a question
              </Button>
              <ReportIssueDialog courseSlug={courseSlug} itemId={itemId} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
