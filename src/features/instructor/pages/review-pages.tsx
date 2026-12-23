import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import {
  CheckCircle2,
  ChevronLeft,
  ClipboardCheck,
  ExternalLink,
  GitBranch,
  History,
  Paperclip,
  RotateCcw,
} from 'lucide-react'

import { CodeBlock } from '@/components/shared/code-block'
import { EmptyState, ErrorState } from '@/components/feedback/states'
import { PageHeader, SectionHeader } from '@/components/shared/page-header'
import { Alert } from '@/components/ui/alert'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toast-context'
import { ReviewRow } from '@/features/instructor/components/review-row'
import {
  useAttemptReview,
  useGradeSubmission,
  useMarkAttempt,
  useReviewQueue,
  useSubmissionReview,
} from '@/features/instructor/hooks/use-instructor'
import { formatDateTime, formatRelative } from '@/lib/dates'
import { ApiError, messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import { questionTypeLabel, type SubmissionContent } from '@/types/assessment'
import {
  reviewKindLabel,
  type GradeDecision,
  type ReviewKind,
  type SubmissionReviewView,
} from '@/types/instructor'

// --- Queue ---------------------------------------------------------------------

export function ReviewQueuePage() {
  const [kind, setKind] = useState<ReviewKind | ''>('')
  const [courseSlug, setCourseSlug] = useState('')
  const [search, setSearch] = useState('')

  const query = {
    ...(kind ? { kind } : {}),
    ...(courseSlug ? { courseSlug } : {}),
    ...(search ? { q: search } : {}),
  }
  const queue = useReviewQueue(query)
  const queryClient = useQueryClient()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Review queue"
        description="Everything waiting on a human, longest wait first."
      />

      <Card>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Find a student or title"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Field label="Kind">
            {(props) => (
              <Select
                {...props}
                value={kind}
                onChange={(event) => setKind(event.target.value as ReviewKind | '')}
              >
                <option value="">All kinds</option>
                {(Object.keys(reviewKindLabel) as ReviewKind[]).map((option) => (
                  <option key={option} value={option}>
                    {reviewKindLabel[option]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Course">
            {(props) => (
              <Select
                {...props}
                value={courseSlug}
                onChange={(event) => setCourseSlug(event.target.value)}
              >
                <option value="">All courses</option>
                {(queue.data?.courses ?? []).map((course) => (
                  <option key={course.slug} value={course.slug}>
                    {course.title}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </CardContent>
      </Card>

      {queue.isPending ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-16" />
          ))}
        </div>
      ) : queue.isError ? (
        <ErrorState
          title="We could not load the queue"
          description={messageFor(queue.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.all })
          }}
        />
      ) : queue.data.items.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck aria-hidden="true" />}
          title="Nothing matches"
          description={
            kind || courseSlug || search
              ? 'No work matches these filters. Clear them to see the whole queue.'
              : 'Every submission has been reviewed. New work appears here as it arrives.'
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-[var(--color-line)]">
            {queue.data.items.map((item) => (
              <ReviewRow key={item.id} item={item} />
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}

// --- Submitted work ---------------------------------------------------------------

function SubmissionContentView({ content }: { content: SubmissionContent }) {
  const hasAnything =
    content.repositoryUrl || content.liveUrl || content.response || (content.files?.length ?? 0) > 0

  if (!hasAnything) {
    return <p className="text-small text-muted">This submission is empty.</p>
  }

  return (
    <div className="flex flex-col gap-3">
      {content.repositoryUrl ? (
        <a
          href={content.repositoryUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="text-small text-primary inline-flex items-center gap-2 hover:underline"
        >
          <GitBranch className="size-4 shrink-0" aria-hidden="true" />
          {content.repositoryUrl}
          <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
        </a>
      ) : null}

      {content.liveUrl ? (
        <a
          href={content.liveUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="text-small text-primary inline-flex items-center gap-2 hover:underline"
        >
          <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
          {content.liveUrl}
        </a>
      ) : null}

      {content.files?.length ? (
        <ul className="flex flex-col gap-1">
          {content.files.map((file) => (
            <li key={file.name} className="text-small text-muted flex items-center gap-2">
              <Paperclip className="size-4 shrink-0" aria-hidden="true" />
              {file.name}
              <span className="text-caption text-subtle">{Math.round(file.size / 1024)} kB</span>
            </li>
          ))}
        </ul>
      ) : null}

      {content.response ? (
        <blockquote className="border-line text-small text-ink border-l-2 py-1 pl-4 whitespace-pre-wrap">
          {content.response}
        </blockquote>
      ) : null}
    </div>
  )
}

export function GradeSubmissionPage() {
  const { submissionId = '' } = useParams()
  const review = useSubmissionReview(submissionId)
  const queryClient = useQueryClient()

  if (review.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-48" />
        <Skeleton className="h-64" />
      </div>
    )
  }

  if (review.isError) {
    return (
      <ErrorState
        title="We could not open this submission"
        description={messageFor(review.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({
            queryKey: queryKeys.instructor.submission(submissionId),
          })
        }}
      />
    )
  }

  const data = review.data
  const submission = data.submission
  const settled =
    submission.status === 'graded' ||
    submission.status === 'approved' ||
    submission.status === 'accepted'

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link
          to="/teach/review"
          className="text-caption text-subtle hover:text-ink inline-flex w-fit items-center gap-1"
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          Review queue
        </Link>
        <PageHeader
          title={data.title}
          description={`${reviewKindLabel[data.kind]} · ${data.courseTitle}`}
        />
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Avatar name={data.student.fullName} />
          <div className="min-w-0 flex-1">
            <p className="text-small text-ink font-medium">{data.student.fullName}</p>
            <p className="text-caption text-subtle">
              {data.student.programme}, year {data.student.yearOfStudy} · {data.student.email}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {'version' in submission ? <Badge>Version {submission.version}</Badge> : null}
            {'late' in submission && submission.late ? <Badge tone="warning">Late</Badge> : null}
            <Badge tone={settled ? 'success' : 'primary'}>
              {settled ? 'Reviewed' : 'Awaiting review'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex min-w-0 flex-col gap-8">
          <section aria-labelledby="submitted-heading">
            <SectionHeader
              id="submitted-heading"
              title="What was submitted"
              description={`Submitted ${formatRelative(submission.submittedAt)}, ${formatDateTime(submission.submittedAt)}.`}
            />
            <Card>
              <CardContent>
                <SubmissionContentView content={submission.content} />
              </CardContent>
            </Card>
          </section>

          {data.requirements.length > 0 ? (
            <section aria-labelledby="requirements-heading">
              <SectionHeader
                id="requirements-heading"
                title="What was asked for"
                description="Check the work against this before marking."
              />
              <Card>
                <CardContent>
                  <ul className="text-small text-muted list-disc space-y-1.5 pl-5">
                    {data.requirements.map((requirement) => (
                      <li key={requirement}>{requirement}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </section>
          ) : null}

          {data.history.length > 1 ? (
            <section aria-labelledby="history-heading">
              <SectionHeader
                id="history-heading"
                title="Earlier versions"
                description="Kept exactly as submitted. Nothing here can be changed."
              />
              <Card>
                <ul className="divide-y divide-[var(--color-line)]">
                  {data.history
                    .filter((entry) => entry.id !== submission.id)
                    .map((entry) => (
                      <li key={entry.id} className="flex flex-col gap-2 p-4">
                        <div className="flex items-center gap-2">
                          <History className="text-subtle size-4" aria-hidden="true" />
                          <span className="text-small text-ink font-medium">
                            {'version' in entry ? `Version ${entry.version}` : 'Earlier attempt'}
                          </span>
                          <span className="text-caption text-subtle">
                            {formatDateTime(entry.submittedAt)}
                          </span>
                          <Badge tone="neutral" className="ml-auto">
                            {entry.status.replace(/_/g, ' ')}
                          </Badge>
                        </div>
                        <SubmissionContentView content={entry.content} />
                        {entry.feedback ? (
                          <p className="text-caption text-muted">
                            <span className="text-subtle">Feedback given:</span> {entry.feedback}
                          </p>
                        ) : null}
                      </li>
                    ))}
                </ul>
              </Card>
            </section>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col gap-8">
          <GradeForm data={data} settled={settled} />
        </div>
      </div>
    </div>
  )
}

function GradeForm({ data, settled }: { data: SubmissionReviewView; settled: boolean }) {
  const grade = useGradeSubmission(data.submissionId)
  const toast = useToast()

  const [decision, setDecision] = useState<GradeDecision>(
    data.kind === 'challenge' ? 'approved' : 'graded',
  )
  const [feedback, setFeedback] = useState('')
  const [scores, setScores] = useState<Record<string, number>>({})
  const [directScore, setDirectScore] = useState<number>(0)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const submission = data.submission
  const hasRubric = data.rubric.length > 0

  // The mark the rubric implies, shown live so the weights are not a mystery (BR-055).
  const rubricTotal = hasRubric
    ? Math.round(
        data.rubric.reduce(
          (sum, criterion) => sum + ((scores[criterion.id] ?? 0) * criterion.weight) / 100,
          0,
        ) *
          (data.maxScore / 100),
      )
    : undefined

  if (settled) {
    return (
      <Card>
        <CardContent className="flex flex-col gap-3">
          <SectionHeader title="Already marked" className="mb-0" />
          <Alert tone="success" title="This version is closed">
            Marked by {submission.reviewerName ?? 'a reviewer'}
            {submission.reviewedAt ? ` on ${formatDateTime(submission.reviewedAt)}` : ''}.
            {'score' in submission && submission.score !== undefined
              ? ` Score ${submission.score} out of ${data.maxScore}.`
              : ''}
          </Alert>
          {submission.feedback ? (
            <blockquote className="border-line text-small text-ink border-l-2 py-1 pl-4 whitespace-pre-wrap">
              {submission.feedback}
            </blockquote>
          ) : null}
          <Button asChild variant="secondary">
            <Link to="/teach/review">Back to the queue</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <section aria-labelledby="grade-heading">
      <SectionHeader
        id="grade-heading"
        title="Mark this work"
        description="Feedback is required for every decision, including a pass."
      />
      <Card>
        <CardContent>
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              setErrors({})
              grade.mutate(
                {
                  decision,
                  feedback,
                  ...(hasRubric
                    ? {
                        rubricScores: data.rubric.map((criterion) => ({
                          criterionId: criterion.id,
                          score: scores[criterion.id] ?? 0,
                        })),
                      }
                    : { score: directScore }),
                },
                {
                  onSuccess: () => {
                    toast.success(
                      decision === 'changes_requested' ? 'Changes requested' : 'Work marked',
                      'The student has been notified and can see your feedback.',
                    )
                  },
                  onError: (error) => {
                    if (ApiError.is(error) && error.fieldErrors) setErrors(error.fieldErrors)
                    toast.error('That did not save', messageFor(error))
                  },
                },
              )
            }}
          >
            <Field label="Decision">
              {(props) => (
                <Select
                  {...props}
                  value={decision}
                  onChange={(event) => setDecision(event.target.value as GradeDecision)}
                >
                  {data.kind === 'challenge' ? (
                    <option value="approved">Accept the submission</option>
                  ) : (
                    <>
                      <option value="graded">Mark and close</option>
                      <option value="approved">Approve without a score</option>
                    </>
                  )}
                  <option value="changes_requested">Request changes</option>
                </Select>
              )}
            </Field>

            {decision !== 'changes_requested' && hasRubric ? (
              <fieldset className="flex flex-col gap-3">
                <legend className="text-small text-ink font-medium">
                  Rubric
                  <span className="text-caption text-subtle ml-2 font-normal">
                    Each criterion out of 100
                  </span>
                </legend>
                {data.rubric.map((criterion) => (
                  <div key={criterion.id} className="flex flex-col gap-1">
                    <Input
                      label={`${criterion.title} (${criterion.weight}%)`}
                      type="number"
                      min={0}
                      max={100}
                      value={scores[criterion.id] ?? ''}
                      hint={criterion.description}
                      onChange={(event) =>
                        setScores({ ...scores, [criterion.id]: Number(event.target.value) })
                      }
                    />
                  </div>
                ))}
                <p className="text-small text-muted">
                  Mark so far:{' '}
                  <span className="text-ink tabular-nums">
                    {rubricTotal} / {data.maxScore}
                  </span>
                </p>
              </fieldset>
            ) : null}

            {decision !== 'changes_requested' && !hasRubric ? (
              <Input
                label={data.kind === 'challenge' ? 'Experience points' : 'Score'}
                type="number"
                min={0}
                max={data.maxScore}
                value={directScore}
                hint={`Out of ${data.maxScore}.`}
                onChange={(event) => setDirectScore(Number(event.target.value))}
              />
            ) : null}

            <Field
              label="Feedback for the student"
              required
              {...(errors['feedback'] ? { error: errors['feedback'] } : {})}
              hint="What was done well, and what to change. This is what the student reads."
            >
              {(props) => (
                <Textarea
                  {...props}
                  rows={6}
                  value={feedback}
                  onChange={(event) => setFeedback(event.target.value)}
                />
              )}
            </Field>

            {decision === 'changes_requested' ? (
              <Alert tone="info" title="The student can resubmit">
                Their current version stays readable, and a resubmission arrives as a new version.
              </Alert>
            ) : null}

            <Button type="submit" loading={grade.isPending}>
              {decision === 'changes_requested' ? (
                <>
                  <RotateCcw aria-hidden="true" />
                  Request changes
                </>
              ) : (
                <>
                  <CheckCircle2 aria-hidden="true" />
                  Return the mark
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </section>
  )
}

// --- Marking written and code answers ----------------------------------------------

export function MarkAttemptPage() {
  const { attemptId = '' } = useParams()
  const review = useAttemptReview(attemptId)
  const mark = useMarkAttempt(attemptId)
  const queryClient = useQueryClient()
  const toast = useToast()

  const [marks, setMarks] = useState<Record<string, number>>({})
  const [feedback, setFeedback] = useState('')

  if (review.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-64" />
      </div>
    )
  }

  if (review.isError) {
    return (
      <ErrorState
        title="We could not open this attempt"
        description={messageFor(review.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({
            queryKey: queryKeys.instructor.attempt(attemptId),
          })
        }}
      />
    )
  }

  const data = review.data
  const outstanding = data.questions.filter((question) => !question.marked)
  const done = outstanding.length === 0

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link
          to="/teach/review"
          className="text-caption text-subtle hover:text-ink inline-flex w-fit items-center gap-1"
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          Review queue
        </Link>
        <PageHeader
          title={data.quizTitle}
          description={`${data.student.fullName} · ${data.courseTitle} · submitted ${formatRelative(data.submittedAt)}`}
        />
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-caption text-subtle">Marked by the machine</p>
            <p className="text-card text-ink tabular-nums">
              {data.objectiveAwarded} / {data.objectiveMarks}
            </p>
          </div>
          <div>
            <p className="text-caption text-subtle">Paper total</p>
            <p className="text-card text-ink tabular-nums">{data.totalMarks}</p>
          </div>
          <div>
            <p className="text-caption text-subtle">Pass mark</p>
            <p className="text-card text-ink tabular-nums">{data.passingScore}%</p>
          </div>
          <div>
            <p className="text-caption text-subtle">Final result</p>
            <p className="text-card text-ink tabular-nums">
              {data.finalPercentage === null ? 'Not settled' : `${data.finalPercentage}%`}
            </p>
          </div>
        </CardContent>
      </Card>

      {done ? (
        <Alert tone="success" title="Every answer has been marked">
          The student has their final result, and it counts towards their progress.
        </Alert>
      ) : (
        <Alert tone="info" title={`${outstanding.length} to mark`}>
          The student is holding a provisional score until these are marked.
        </Alert>
      )}

      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault()
          mark.mutate(
            {
              marks: Object.entries(marks).map(([questionId, awarded]) => ({
                questionId,
                awarded,
              })),
              feedback,
            },
            {
              onSuccess: (result) => {
                setMarks({})
                toast.success(
                  result.finalPercentage === null ? 'Marks saved' : 'Marking complete',
                  result.finalPercentage === null
                    ? 'The remaining answers are still to mark.'
                    : `Final result ${result.finalPercentage}%. The student has been notified.`,
                )
              },
              onError: (error) => toast.error('That did not save', messageFor(error)),
            },
          )
        }}
      >
        {data.questions.map((question, index) => (
          <section key={question.questionId} aria-labelledby={`q-${question.questionId}`}>
            <SectionHeader
              id={`q-${question.questionId}`}
              title={`Question ${index + 1} · ${questionTypeLabel[question.type]}`}
              description={`${question.marks} marks`}
              action={
                question.marked ? (
                  <Badge tone="success" icon={<CheckCircle2 aria-hidden="true" />}>
                    Marked {question.awarded}/{question.marks}
                  </Badge>
                ) : (
                  <Badge tone="warning">Not marked</Badge>
                )
              }
            />
            <Card>
              <CardContent className="flex flex-col gap-4">
                <p className="text-small text-ink">{question.prompt}</p>
                {question.guidance ? (
                  <p className="text-caption text-subtle">Guidance given: {question.guidance}</p>
                ) : null}

                <div className="flex flex-col gap-1.5">
                  <h3 className="text-caption text-subtle font-semibold tracking-wide uppercase">
                    The student wrote
                  </h3>
                  {question.type === 'code' ? (
                    <CodeBlock code={question.answer} language={question.language ?? 'text'} />
                  ) : (
                    <blockquote className="border-line text-small text-ink border-l-2 py-1 pl-4 whitespace-pre-wrap">
                      {question.answer}
                    </blockquote>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <h3 className="text-caption text-subtle font-semibold tracking-wide uppercase">
                    Model answer
                  </h3>
                  {question.type === 'code' ? (
                    <CodeBlock code={question.modelAnswer} language={question.language ?? 'text'} />
                  ) : (
                    <p className="text-small text-muted whitespace-pre-wrap">
                      {question.modelAnswer}
                    </p>
                  )}
                </div>

                <Input
                  label={`Marks awarded, out of ${question.marks}`}
                  type="number"
                  min={0}
                  max={question.marks}
                  value={marks[question.questionId] ?? question.awarded}
                  onChange={(event) =>
                    setMarks({ ...marks, [question.questionId]: Number(event.target.value) })
                  }
                />
              </CardContent>
            </Card>
          </section>
        ))}

        <Field
          label="Feedback for the student"
          required
          hint="Sent with the result. Say what a full-mark answer would have added."
        >
          {(props) => (
            <Textarea
              {...props}
              rows={5}
              value={feedback}
              onChange={(event) => setFeedback(event.target.value)}
            />
          )}
        </Field>

        <Button type="submit" loading={mark.isPending} className="w-fit">
          <CheckCircle2 aria-hidden="true" />
          Save marks
        </Button>
      </form>
    </div>
  )
}
