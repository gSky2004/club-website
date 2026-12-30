import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Flag,
  RotateCcw,
  TriangleAlert,
  XCircle,
} from 'lucide-react'

import { ErrorState } from '@/components/feedback/states'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { QuestionInput } from '@/features/assessment/components/question-input'
import { formatRemaining, isAnswered, remainingMs } from '@/features/assessment/lib/grading'
import {
  useAttempt,
  useAttemptResult,
  useQuizMeta,
  useSaveAnswer,
  useStartAttempt,
  useSubmitAttempt,
} from '@/features/assessment/hooks/use-assessment'
import { cn } from '@/lib/cn'
import { formatDateTime } from '@/lib/dates'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import { questionTypeLabel, type ActiveAttempt, type AnswerValue } from '@/types/assessment'

/* ------------------------------------------------------------------ *
 * Instructions (FR-502)                                               *
 * ------------------------------------------------------------------ */

export function QuizInstructionsPage() {
  const { courseSlug = '', itemId = '' } = useParams()
  const quiz = useQuizMeta(courseSlug, itemId)
  const start = useStartAttempt(courseSlug, itemId)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  if (quiz.isPending) {
    return (
      <div className="mx-auto w-full max-w-[var(--width-reading)] px-4 py-10">
        <Skeleton className="h-10 w-80" />
        <Skeleton className="mt-4 h-48" />
      </div>
    )
  }

  if (quiz.isError) {
    return (
      <div className="mx-auto w-full max-w-[var(--width-reading)] px-4 py-10">
        <ErrorState
          title="We could not load this quiz"
          description={messageFor(quiz.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({
              queryKey: queryKeys.assessment.quiz(courseSlug, itemId),
            })
          }}
        />
      </div>
    )
  }

  const meta = quiz.data
  const exhausted = meta.attemptsRemaining === 0

  return (
    <div className="bg-canvas min-h-dvh">
      <header className="border-line bg-surface flex h-14 items-center border-b px-3 sm:px-4">
        <Button asChild variant="ghost" size="sm">
          <Link to={`/app/courses/${courseSlug}`}>
            <ChevronLeft aria-hidden="true" />
            Back to course
          </Link>
        </Button>
      </header>

      <main className="mx-auto w-full max-w-[var(--width-reading)] px-4 py-10">
        <h1 className="text-title text-ink">{meta.title}</h1>

        <Card className="mt-6">
          <CardContent className="flex flex-col gap-4">
            <p className="text-muted leading-relaxed">{meta.instructions}</p>

            <dl className="border-line text-small grid grid-cols-2 gap-4 border-t pt-4 sm:grid-cols-4">
              <div>
                <dt className="text-subtle">Questions</dt>
                <dd className="text-ink tabular-nums">{meta.questionCount}</dd>
              </div>
              <div>
                <dt className="text-subtle">Time limit</dt>
                <dd className="text-ink tabular-nums">
                  {meta.timeLimitMinutes ? `${meta.timeLimitMinutes} min` : 'None'}
                </dd>
              </div>
              <div>
                <dt className="text-subtle">Pass mark</dt>
                <dd className="text-ink tabular-nums">{meta.passingScore}%</dd>
              </div>
              <div>
                <dt className="text-subtle">Attempts left</dt>
                <dd className="text-ink tabular-nums">
                  {meta.attemptsRemaining} of {meta.attemptLimit}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {meta.passed ? (
          <Alert tone="success" title="You have already passed this quiz" className="mt-4">
            <p>
              Your best result stands whatever happens in a later attempt, so another go can only
              help.
            </p>
          </Alert>
        ) : null}

        {meta.timeLimitMinutes ? (
          <Alert tone="warning" title="The clock does not stop" className="mt-4">
            <p>
              Once you start, the {meta.timeLimitMinutes} minutes run down even if you close the
              tab. Your answers save as you work, and when the time is up the attempt is submitted
              with whatever you have recorded.
            </p>
          </Alert>
        ) : null}

        {exhausted ? (
          <Alert tone="danger" title="No attempts remaining" className="mt-4">
            <p>
              You have used all {meta.attemptLimit} attempts. Speak to your instructor if you need
              another.
            </p>
          </Alert>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            size="lg"
            disabled={exhausted}
            loading={start.isPending}
            loadingLabel="Starting"
            onClick={() =>
              start.mutate(undefined, {
                onSuccess: (active) =>
                  navigate(`/learn/${courseSlug}/quiz/${itemId}/attempt/${active.attempt.id}`),
              })
            }
          >
            {meta.attemptsUsed > 0 ? 'Start another attempt' : 'Start the quiz'}
            <ArrowRight aria-hidden="true" />
          </Button>
          <Button asChild variant="secondary" size="lg">
            <Link to={`/app/courses/${courseSlug}`}>Not yet</Link>
          </Button>
        </div>

        {start.isError ? (
          <Alert tone="danger" live title="We could not start the attempt" className="mt-4">
            {messageFor(start.error)}
          </Alert>
        ) : null}

        {/* FR-513: attempt history */}
        {meta.attempts.length > 0 ? (
          <section aria-labelledby="history-heading" className="mt-10">
            <h2 id="history-heading" className="text-section text-ink">
              Your attempts
            </h2>
            <ul className="border-line bg-surface mt-3 divide-y divide-[var(--color-line)] rounded-lg border">
              {meta.attempts.map((attempt) => (
                <li key={attempt.id} className="flex items-center gap-3 p-4">
                  <span className="min-w-0 flex-1">
                    <span className="text-small text-ink block">
                      {attempt.submittedAt ? formatDateTime(attempt.submittedAt) : 'Not submitted'}
                    </span>
                    <span className="text-subtle text-caption block">
                      {attempt.status === 'time_expired' ? 'Time expired · ' : ''}
                      {attempt.provisionalScore ?? 0} of {attempt.totalMarks ?? 0} marks
                      {attempt.pendingReviewCount
                        ? ` · ${attempt.pendingReviewCount} awaiting review`
                        : ''}
                    </span>
                  </span>

                  {attempt.best ? <Badge tone="primary">Best</Badge> : null}
                  <Badge
                    tone={attempt.passed ? 'success' : 'danger'}
                    icon={
                      attempt.passed ? (
                        <CheckCircle2 aria-hidden="true" />
                      ) : (
                        <XCircle aria-hidden="true" />
                      )
                    }
                  >
                    {attempt.passed ? 'Passed' : 'Not passed'}
                  </Badge>

                  <Button asChild variant="secondary" size="sm">
                    <Link to={`/learn/${courseSlug}/quiz/${itemId}/result/${attempt.id}`}>
                      Review
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * The attempt (FR-503 to FR-508)                                      *
 * ------------------------------------------------------------------ */

export function QuizAttemptPage() {
  const { courseSlug = '', itemId = '', attemptId = '' } = useParams()
  const attempt = useAttempt(attemptId)

  if (attempt.isPending) {
    return (
      <div className="mx-auto w-full max-w-[var(--width-reading)] px-4 py-10">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="mt-4 h-64" />
      </div>
    )
  }

  if (attempt.isError) {
    return (
      <div className="mx-auto w-full max-w-[var(--width-reading)] px-4 py-10">
        <ErrorState
          title="We could not open this attempt"
          description={messageFor(attempt.error)}
        />
        <Button asChild variant="secondary" className="mt-6">
          <Link to={`/learn/${courseSlug}/quiz/${itemId}`}>Back to the instructions</Link>
        </Button>
      </div>
    )
  }

  // Keyed by attempt, so the runner's state belongs to one attempt and is never carried
  // across to another (ADR-018).
  return (
    <AttemptRunner
      key={attemptId}
      active={attempt.data}
      courseSlug={courseSlug}
      itemId={itemId}
      attemptId={attemptId}
    />
  )
}

function AttemptRunner({
  active,
  courseSlug,
  itemId,
  attemptId,
}: {
  active: ActiveAttempt
  courseSlug: string
  itemId: string
  attemptId: string
}) {
  const saveAnswer = useSaveAnswer(attemptId)
  const submit = useSubmitAttempt(attemptId)
  const navigate = useNavigate()

  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>(active.attempt.answers)
  /*
   * Mirrors the answers so two quick changes to the same question compose. Reading the
   * rendered value instead lost the first of two taps on a select-all question, which is
   * the same last-write-wins mistake ADR-020 fixed between autosave and submit.
   */
  const answersRef = useRef(answers)
  const [flags, setFlags] = useState<string[]>(active.attempt.flagged)
  const [now, setNow] = useState(() => Date.now())
  const submitted = useRef(false)

  const expiresAt = active.attempt.expiresAt
  const left = remainingMs(expiresAt, now)

  const finish = useCallback(() => {
    if (submitted.current) return
    submitted.current = true
    submit.mutate(
      { answers, flagged: flags },
      { onSuccess: () => navigate(`/learn/${courseSlug}/quiz/${itemId}/result/${attemptId}`) },
    )
  }, [submit, navigate, courseSlug, itemId, attemptId, answers, flags])

  // BR-042: when the time is up the attempt submits itself with what it has.
  useEffect(() => {
    if (!expiresAt) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [expiresAt])

  const status = active.attempt.status
  useEffect(() => {
    if (expiresAt && left <= 0 && status === 'in_progress') finish()
  }, [left, expiresAt, status, finish])

  const { questions, quiz, attempt: record } = active

  // An attempt that expired while the tab was closed is already finished server-side.
  if (record.status !== 'in_progress') {
    return (
      <div className="mx-auto w-full max-w-[var(--width-reading)] px-4 py-10">
        <Alert
          tone={record.status === 'time_expired' ? 'warning' : 'info'}
          title={record.status === 'time_expired' ? 'Time expired' : 'Already submitted'}
        >
          <p>
            {record.status === 'time_expired'
              ? 'The time ran out, so this attempt was submitted with the answers you had recorded.'
              : 'This attempt has already been submitted.'}
          </p>
        </Alert>
        <Button asChild className="mt-6">
          <Link to={`/learn/${courseSlug}/quiz/${itemId}/result/${attemptId}`}>
            See your result
          </Link>
        </Button>
      </div>
    )
  }

  const current = questions[index]
  const answeredCount = questions.filter((question) => isAnswered(answers[question.id])).length
  const unanswered = questions.filter((question) => !isAnswered(answers[question.id]))

  function record_(questionId: string, value: AnswerValue) {
    answersRef.current = { ...answersRef.current, [questionId]: value }
    setAnswers((previous) => ({ ...previous, [questionId]: value }))
    // FR-507: saved as the learner works, so a refresh loses nothing.
    saveAnswer.mutate({ questionId, value })
  }

  /** Adds or removes one option of a select-all question (FR-501). */
  function toggleOption(questionId: string, optionId: string, checked: boolean) {
    const current = answersRef.current[questionId]
    const selected = current?.kind === 'options' ? current.optionIds : []
    record_(questionId, {
      kind: 'options',
      optionIds: checked
        ? [...new Set([...selected, optionId])]
        : selected.filter((id) => id !== optionId),
    })
  }

  function toggleFlag(questionId: string) {
    const flagged = !flags.includes(questionId)
    setFlags((previous) =>
      flagged ? [...previous, questionId] : previous.filter((id) => id !== questionId),
    )
    saveAnswer.mutate({ questionId, flagged })
  }

  const lowTime = Number.isFinite(left) && left < 60_000

  return (
    <div className="bg-canvas flex min-h-dvh flex-col">
      <header className="border-line bg-surface sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b px-3 sm:px-4">
        <p className="text-small text-ink min-w-0 truncate font-medium">{quiz.title}</p>

        <div className="ml-auto flex items-center gap-3">
          <p className="text-subtle text-caption hidden sm:block" aria-live="polite">
            {answeredCount} of {questions.length} answered
          </p>

          {expiresAt ? (
            <p
              className={cn(
                'text-small flex items-center gap-1.5 rounded-md px-2 py-1 font-mono tabular-nums',
                lowTime ? 'bg-danger-subtle text-danger' : 'bg-sunken text-muted',
              )}
              role="timer"
              aria-live={lowTime ? 'assertive' : 'off'}
            >
              <Clock className="size-4" aria-hidden="true" />
              {formatRemaining(left)}
            </p>
          ) : null}

          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm">Submit</Button>
            </DialogTrigger>
            <DialogContent
              title="Submit this attempt?"
              description={
                unanswered.length > 0
                  ? `${unanswered.length} question${unanswered.length === 1 ? ' is' : 's are'} still unanswered. Unanswered questions score nothing.`
                  : 'Every question has an answer. You cannot change them after this.'
              }
              footer={
                <>
                  <DialogClose asChild>
                    <Button variant="secondary">Keep working</Button>
                  </DialogClose>
                  <Button loading={submit.isPending} loadingLabel="Submitting" onClick={finish}>
                    Submit attempt
                  </Button>
                </>
              }
            >
              {unanswered.length > 0 ? (
                <ul className="flex flex-col gap-1">
                  {unanswered.map((question) => (
                    <li key={question.id} className="text-small text-muted">
                      Question {questions.indexOf(question) + 1}: {question.prompt.slice(0, 60)}
                      {question.prompt.length > 60 ? '…' : ''}
                    </li>
                  ))}
                </ul>
              ) : null}
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 lg:flex-row lg:gap-8">
        {/* Navigator (FR-505, FR-506) */}
        <nav aria-label="Questions" className="lg:order-2 lg:w-56 lg:shrink-0">
          <p className="text-subtle text-caption mb-2 font-semibold tracking-wide uppercase">
            Questions
          </p>
          <ol className="flex flex-wrap gap-2 lg:grid lg:grid-cols-5">
            {questions.map((question, questionIndex) => {
              const done = isAnswered(answers[question.id])
              const flagged = flags.includes(question.id)
              const active = questionIndex === index

              return (
                <li key={question.id}>
                  <button
                    type="button"
                    onClick={() => setIndex(questionIndex)}
                    aria-current={active ? 'step' : undefined}
                    aria-label={`Question ${questionIndex + 1}: ${
                      done ? 'answered' : 'not answered'
                    }${flagged ? ', flagged' : ''}`}
                    className={cn(
                      'text-small relative flex size-9 items-center justify-center rounded-md border font-medium transition-colors',
                      active && 'ring-2 ring-[var(--color-focus)] ring-offset-2',
                      done
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-control text-muted hover:bg-sunken',
                    )}
                  >
                    {questionIndex + 1}
                    {flagged ? (
                      <Flag
                        className="text-warning absolute -top-1 -right-1 size-3 fill-[var(--color-warning)]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ol>

          <ul className="text-subtle text-caption mt-4 flex flex-col gap-1">
            <li className="flex items-center gap-2">
              <span className="bg-primary size-3 rounded-sm" aria-hidden="true" /> Answered
            </li>
            <li className="flex items-center gap-2">
              <span className="border-control size-3 rounded-sm border" aria-hidden="true" /> Not
              answered
            </li>
            <li className="flex items-center gap-2">
              <Flag
                className="text-warning size-3 fill-[var(--color-warning)]"
                aria-hidden="true"
              />{' '}
              Flagged for review
            </li>
          </ul>
        </nav>

        {/* The question */}
        <main className="min-w-0 flex-1 lg:order-1">
          {current ? (
            <Card>
              <CardContent className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone="primary">
                      Question {index + 1} of {questions.length}
                    </Badge>
                    <Badge>{questionTypeLabel[current.type]}</Badge>
                    <Badge>
                      {current.marks} mark{current.marks === 1 ? '' : 's'}
                    </Badge>
                  </div>

                  <Button
                    variant={flags.includes(current.id) ? 'secondary' : 'ghost'}
                    size="sm"
                    aria-pressed={flags.includes(current.id)}
                    onClick={() => toggleFlag(current.id)}
                  >
                    <Flag aria-hidden="true" />
                    {flags.includes(current.id) ? 'Flagged' : 'Flag for review'}
                  </Button>
                </div>

                <p className="text-section text-ink whitespace-pre-line">{current.prompt}</p>

                <QuestionInput
                  question={current}
                  answer={answers[current.id]}
                  onToggleOption={(optionId, checked) =>
                    toggleOption(current.id, optionId, checked)
                  }
                  onChange={(value) => record_(current.id, value)}
                />

                <p className="text-subtle text-caption" role="status">
                  {saveAnswer.isPending ? 'Saving…' : 'Answers save automatically'}
                </p>
              </CardContent>
            </Card>
          ) : null}

          <nav aria-label="Question navigation" className="mt-4 flex justify-between gap-3">
            <Button
              variant="secondary"
              disabled={index === 0}
              onClick={() => setIndex((value) => Math.max(0, value - 1))}
            >
              <ArrowLeft aria-hidden="true" />
              Previous
            </Button>
            <Button
              variant="secondary"
              disabled={index >= questions.length - 1}
              onClick={() => setIndex((value) => Math.min(questions.length - 1, value + 1))}
            >
              Next
              <ArrowRight aria-hidden="true" />
            </Button>
          </nav>
        </main>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * The result (FR-509 to FR-513)                                       *
 * ------------------------------------------------------------------ */

export function QuizResultPage() {
  const { courseSlug = '', itemId = '', attemptId = '' } = useParams()
  const result = useAttemptResult(attemptId)

  if (result.isPending) {
    return (
      <div className="mx-auto w-full max-w-[var(--width-reading)] px-4 py-10">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="mt-4 h-64" />
      </div>
    )
  }

  if (result.isError) {
    return (
      <div className="mx-auto w-full max-w-[var(--width-reading)] px-4 py-10">
        <ErrorState title="We could not load this result" description={messageFor(result.error)} />
      </div>
    )
  }

  const data = result.data

  return (
    <div className="bg-canvas min-h-dvh">
      <header className="border-line bg-surface flex h-14 items-center border-b px-3 sm:px-4">
        <Button asChild variant="ghost" size="sm">
          <Link to={`/app/courses/${courseSlug}`}>
            <ChevronLeft aria-hidden="true" />
            Back to course
          </Link>
        </Button>
      </header>

      <main className="mx-auto w-full max-w-[var(--width-reading)] px-4 py-10">
        <h1 className="text-title text-ink">{data.quizTitle}</h1>

        {data.status === 'time_expired' ? (
          <Alert tone="warning" title="Time expired" className="mt-4">
            <p>
              The clock ran out, so this attempt was submitted with the answers you had recorded at
              that moment.
            </p>
          </Alert>
        ) : null}

        <Card className={cn('mt-6', data.passed ? 'border-success/40' : 'border-danger/40')}>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {data.passed ? (
                  <CheckCircle2 className="text-success size-8" aria-hidden="true" />
                ) : (
                  <XCircle className="text-danger size-8" aria-hidden="true" />
                )}
                <div>
                  <p className="text-section text-ink">{data.passed ? 'Passed' : 'Not passed'}</p>
                  <p className="text-small text-muted">
                    {data.percentage}% against a pass mark of {data.passingScore}%
                  </p>
                </div>
              </div>

              <p className="text-title text-ink tabular-nums">
                {data.provisionalScore}
                <span className="text-subtle text-small"> / {data.totalMarks} marks</span>
              </p>
            </div>

            <Progress
              value={data.percentage}
              label="Your score"
              detail={`${data.provisionalScore} of ${data.totalMarks} marks`}
              tone={data.passed ? 'success' : 'primary'}
              showValue={false}
            />

            {/* BR-044: the provisional score excludes what a human has yet to mark. */}
            {data.pendingReviewCount > 0 ? (
              <Alert tone="info" title="This score is provisional">
                <p>
                  {data.pendingReviewCount} written question
                  {data.pendingReviewCount === 1 ? ' is' : 's are'} waiting for your instructor to
                  mark. Your final score can only go up.
                </p>
              </Alert>
            ) : null}

            {/* Phase 5: the marker's words, once they have been through it. */}
            {data.reviewFeedback ? (
              <Alert tone="success" title={`Marked by ${data.reviewerName ?? 'your instructor'}`}>
                <p className="whitespace-pre-wrap">{data.reviewFeedback}</p>
              </Alert>
            ) : null}
          </CardContent>
        </Card>

        {/* FR-512: revision recommendations */}
        {data.revision.length > 0 ? (
          <Card className="mt-4">
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">Worth revisiting</h2>
              <p className="text-small text-muted">
                These lessons cover the questions you did not get right.
              </p>
              <ul className="flex flex-wrap gap-2">
                {data.revision.map((lesson) => (
                  <li key={lesson.itemId}>
                    <Button asChild variant="secondary" size="sm">
                      <Link to={`/learn/${courseSlug}/lesson/${lesson.itemId}`}>
                        {lesson.title}
                      </Link>
                    </Button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ) : null}

        <section aria-labelledby="breakdown-heading" className="mt-8">
          <h2 id="breakdown-heading" className="text-section text-ink">
            Question by question
          </h2>

          <ol className="mt-4 flex flex-col gap-4">
            {data.results.map((question, index) => (
              <li key={question.questionId}>
                <Card
                  className={cn(
                    question.correct === true && 'border-success/40',
                    question.correct === false && 'border-danger/40',
                  )}
                >
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-small text-ink font-medium">
                        {index + 1}. {question.prompt}
                      </p>
                      {question.correct === null ? (
                        <Badge tone="warning" icon={<Clock aria-hidden="true" />}>
                          Awaiting review
                        </Badge>
                      ) : question.correct ? (
                        <Badge tone="success" icon={<Check aria-hidden="true" />}>
                          {question.awarded}/{question.marks}
                        </Badge>
                      ) : (
                        <Badge tone="danger" icon={<XCircle aria-hidden="true" />}>
                          {question.awarded}/{question.marks}
                        </Badge>
                      )}
                    </div>

                    <dl className="text-small flex flex-col gap-2">
                      <div>
                        <dt className="text-subtle">Your answer</dt>
                        <dd
                          className={cn(
                            'whitespace-pre-wrap',
                            question.answered ? 'text-ink' : 'text-subtle italic',
                          )}
                        >
                          {question.yourAnswer}
                        </dd>
                      </div>

                      {question.correct !== true ? (
                        <div>
                          <dt className="text-subtle">
                            {question.correct === null
                              ? 'A good answer includes'
                              : 'Correct answer'}
                          </dt>
                          <dd className="text-ink whitespace-pre-wrap">{question.correctAnswer}</dd>
                        </div>
                      ) : null}
                    </dl>

                    {question.reviewerComment ? (
                      <p className="border-primary text-small text-ink border-l-2 pl-3">
                        <span className="text-subtle">Marker's note: </span>
                        {question.reviewerComment}
                      </p>
                    ) : null}

                    {question.explanation ? (
                      <p className="border-line text-small text-muted border-l-2 pl-3">
                        {question.explanation}
                      </p>
                    ) : null}
                  </CardContent>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        <div className="border-line mt-8 flex flex-wrap gap-3 border-t pt-6">
          {data.attemptsRemaining > 0 && !data.passed ? (
            <Button asChild>
              <Link to={`/learn/${courseSlug}/quiz/${itemId}`}>
                <RotateCcw aria-hidden="true" />
                Try again ({data.attemptsRemaining} left)
              </Link>
            </Button>
          ) : null}
          <Button asChild variant="secondary">
            <Link to={`/app/courses/${courseSlug}`}>Back to the course</Link>
          </Button>
        </div>

        {data.attemptsRemaining === 0 && !data.passed ? (
          <Alert tone="warning" title="No attempts remaining" className="mt-4">
            <p className="flex items-start gap-2">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              Speak to your instructor — they can grant another attempt once you have revised.
            </p>
          </Alert>
        ) : null}

        {data.pendingReviewCount > 0 ? (
          <p className="text-subtle text-caption mt-6 flex items-start gap-2">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Marking of written answers happens in the instructor workspace, which arrives in Phase
            5. Until then those questions stay as awaiting review.
          </p>
        ) : null}
      </main>
    </div>
  )
}
