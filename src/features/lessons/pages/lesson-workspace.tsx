import { useState } from 'react'
import { Link } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  CircleDot,
  Download,
  FileText,
  FlaskConical,
  Flag,
  Lightbulb,
  List,
  Lock,
  Maximize2,
  Minimize2,
  MessageCircleQuestion,
  NotebookPen,
  Paperclip,
} from 'lucide-react'

import { CodeBlock } from '@/components/shared/code-block'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Tooltip } from '@/components/ui/tooltip'
import { cn } from '@/lib/cn'
import { lessonCurriculum } from '@/mocks/preview'
import type { PreviewCurriculumItem } from '@/mocks/preview/types'

const typeIcon = {
  Lesson: BookOpen,
  Quiz: FileText,
  Lab: FlaskConical,
  Assignment: Paperclip,
} as const

const allItems = lessonCurriculum.flatMap((module) => module.items)
const completed = allItems.filter((item) => item.state === 'complete').length

function CurriculumItemLink({ item }: { item: PreviewCurriculumItem }) {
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
        <span className="text-caption text-subtle mt-0.5 block">
          {item.type} · {item.minutes} min
          {item.state === 'complete' ? ' · done' : ''}
        </span>
      </span>
    </span>
  )

  if (isLocked) {
    return (
      <Tooltip content="Complete the lessons in this module first">
        <span aria-disabled="true" className="block cursor-not-allowed">
          {content}
        </span>
      </Tooltip>
    )
  }

  return (
    <Link
      to="/learn/javascript-programming/lesson/i8"
      aria-current={isCurrent ? 'page' : undefined}
    >
      {content}
    </Link>
  )
}

function Curriculum() {
  return (
    <div className="flex flex-col gap-4 p-3">
      <div className="px-2.5">
        <Progress
          value={(completed / allItems.length) * 100}
          label="Course progress"
          detail={`${completed} of ${allItems.length} items`}
          size="sm"
        />
      </div>

      {lessonCurriculum.map((module) => (
        <div key={module.id} className="flex flex-col gap-0.5">
          <p className="text-caption text-subtle px-2.5 pb-1 font-semibold tracking-wide uppercase">
            {module.title}
          </p>
          <ul className="flex flex-col">
            {module.items.map((item) => (
              <li key={item.id}>
                <CurriculumItemLink item={item} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

const sampleCode = `// A promise represents a value that is not ready yet.
const response = fetch('/api/v1/courses')

response
  .then((res) => res.json())
  .then((body) => console.log(body.data))
  .catch((error) => console.error('Request failed', error))`

const asyncCode = `async function loadCourses() {
  try {
    const res = await fetch('/api/v1/courses')
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`)
    const body = await res.json()
    return body.data
  } catch (error) {
    console.error('Request failed', error)
    return []
  }
}`

export function LessonWorkspace() {
  const [focusMode, setFocusMode] = useState(false)
  const [bookmarked, setBookmarked] = useState(false)
  const [complete, setComplete] = useState(false)
  const [notes, setNotes] = useState('')

  return (
    <div className="bg-canvas flex min-h-dvh flex-col">
      {/* Workspace bar — deliberately not the application top bar (ADR-005) */}
      <header className="border-line bg-surface sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b px-3 sm:px-4">
        <Button asChild variant="ghost" size="sm" className="shrink-0">
          <Link to="/app/courses/javascript-programming">
            <ChevronLeft aria-hidden="true" />
            <span className="hidden sm:inline">Back to course</span>
          </Link>
        </Button>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm" className="lg:hidden">
              <List aria-hidden="true" />
              Curriculum
            </Button>
          </SheetTrigger>
          <SheetContent title="Course curriculum">
            <Curriculum />
          </SheetContent>
        </Sheet>

        <div className="mx-auto hidden min-w-0 flex-col items-center sm:flex">
          <p className="text-small text-ink truncate font-medium">JavaScript Programming</p>
          <p className="text-caption text-subtle truncate">Module 3 · Asynchronous JavaScript</p>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-pressed={bookmarked}
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark this lesson'}
            onClick={() => setBookmarked((value) => !value)}
          >
            <Bookmark
              className={cn(
                bookmarked && 'fill-[var(--color-primary)] text-[var(--color-primary)]',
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
          <Curriculum />
        </aside>

        {/* Lesson content */}
        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8">
          <article className="mx-auto flex w-full max-w-[var(--width-reading)] flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary">Lesson 8 of 32</Badge>
              <Badge>26 min read</Badge>
              {complete ? (
                <Badge tone="success" icon={<Check aria-hidden="true" />}>
                  Completed
                </Badge>
              ) : null}
            </div>

            <h1 className="font-display text-ink text-[1.875rem] leading-tight font-semibold tracking-tight">
              Promises
            </h1>

            <p className="text-muted text-[1.0625rem] leading-[1.75]">
              A promise is an object representing a value that does not exist yet. It is how
              JavaScript describes work that finishes later — a network request, a file read, a
              timer — without blocking everything else.
            </p>

            <h2 className="text-section text-ink mt-2">The three states</h2>
            <p className="text-muted leading-[1.75]">
              Every promise is in exactly one of three states. It starts <em>pending</em>, and then
              settles once — either <em>fulfilled</em> with a value, or <em>rejected</em> with a
              reason. Once it settles it never changes again, which is what makes promises safe to
              pass around.
            </p>

            <ul className="text-muted flex flex-col gap-2">
              <li className="flex gap-2.5">
                <span
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--color-control)]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-ink font-medium">Pending</strong> — the work has started
                  and has not finished.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--color-control)]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-ink font-medium">Fulfilled</strong> — the work succeeded
                  and produced a value.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--color-control)]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-ink font-medium">Rejected</strong> — the work failed and
                  produced a reason.
                </span>
              </li>
            </ul>

            <h2 className="text-section text-ink mt-2">Chaining</h2>
            <p className="text-muted leading-[1.75]">
              <code className="bg-sunken rounded-sm px-1.5 py-0.5 text-[0.875em]">then</code>{' '}
              returns a new promise, so handlers chain. Each step receives what the previous one
              returned.
            </p>

            <CodeBlock
              language="javascript"
              code={sampleCode}
              caption="fetch returns a promise; json() returns another."
            />

            <div className="border-accent/30 bg-accent-subtle flex gap-3 rounded-md border p-4">
              <Lightbulb className="text-accent mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <p className="text-small text-muted">
                <strong className="text-ink font-medium">Catch at the end, not the middle.</strong>{' '}
                A single <code className="font-mono">catch</code> at the end of a chain handles a
                rejection from any step before it. Putting one in the middle swallows the error and
                lets the chain continue with <code className="font-mono">undefined</code>.
              </p>
            </div>

            <h2 className="text-section text-ink mt-2">The same thing with async and await</h2>
            <p className="text-muted leading-[1.75]">
              <code className="bg-sunken rounded-sm px-1.5 py-0.5 text-[0.875em]">async</code> and{' '}
              <code className="bg-sunken rounded-sm px-1.5 py-0.5 text-[0.875em]">await</code> are
              the same promises underneath, written so the happy path reads top to bottom. Note that{' '}
              <code className="font-mono">fetch</code> only rejects on a network failure — a 404 is
              a successful response with a failing status, so you check it yourself.
            </p>

            <CodeBlock
              language="javascript"
              code={asyncCode}
              caption="Equivalent to the chain above, with explicit status handling."
            />

            <h2 className="text-section text-ink mt-2">Try it</h2>
            <p className="text-muted leading-[1.75]">
              Open the browser console on any page and request a public API. Log the pending promise
              before you await it — seeing{' '}
              <code className="font-mono">Promise {'{<pending>}'}</code> printed is the clearest
              demonstration that the value genuinely is not there yet.
            </p>

            {/* Completion and navigation */}
            <div className="border-line mt-4 flex flex-col gap-4 border-t pt-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  size="lg"
                  variant={complete ? 'secondary' : 'primary'}
                  onClick={() => setComplete((value) => !value)}
                  className="sm:w-auto"
                >
                  {complete ? (
                    <>
                      <Check aria-hidden="true" />
                      Marked complete
                    </>
                  ) : (
                    'Mark as complete'
                  )}
                </Button>
                <p className="text-caption text-subtle">
                  Completing this lesson updates your course and path progress.
                </p>
              </div>

              <nav aria-label="Lesson" className="flex items-stretch justify-between gap-3">
                <Button asChild variant="secondary" className="flex-1 justify-start sm:flex-none">
                  <Link to="/learn/javascript-programming/lesson/i7">
                    <ArrowLeft aria-hidden="true" />
                    <span className="truncate">The event loop</span>
                  </Link>
                </Button>
                <Button asChild className="flex-1 justify-end sm:flex-none">
                  <Link to="/learn/javascript-programming/lesson/i9">
                    <span className="truncate">async and await</span>
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </nav>
            </div>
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
            <div className="flex flex-col gap-2">
              <label htmlFor="lesson-notes" className="text-card text-ink flex items-center gap-2">
                <NotebookPen className="text-subtle size-4" aria-hidden="true" />
                My notes
              </label>
              <textarea
                id="lesson-notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={6}
                placeholder="Notes save to this device as you type."
                className="border-control bg-surface text-small text-ink placeholder:text-subtle w-full rounded-md border p-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
              />
              <p className="text-caption text-subtle">
                {notes.length > 0 ? `${notes.length} characters · saved locally` : 'Not saved yet'}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <h2 className="text-card text-ink">Resources</h2>
              <ul className="flex flex-col gap-1">
                {[
                  { label: 'Promise state diagram', meta: 'PDF · 240 KB' },
                  { label: 'Module 3 code samples', meta: 'ZIP · 18 KB' },
                  { label: 'MDN: using promises', meta: 'External link' },
                ].map((resource) => (
                  <li key={resource.label}>
                    <a
                      href="#resource"
                      className="text-small text-muted hover:bg-sunken hover:text-ink flex items-start gap-2.5 rounded-md px-2 py-2 transition-colors"
                    >
                      <Download className="text-subtle mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block truncate">{resource.label}</span>
                        <span className="text-caption text-subtle block">{resource.meta}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-line flex flex-col gap-2 border-t pt-4">
              <Button variant="secondary" size="sm" className="justify-start">
                <MessageCircleQuestion aria-hidden="true" />
                Ask a question
              </Button>
              <Button variant="ghost" size="sm" className="justify-start">
                <Flag aria-hidden="true" />
                Report a problem
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
