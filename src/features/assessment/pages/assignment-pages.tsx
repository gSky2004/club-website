import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ClipboardList,
  Clock,
  Download,
  ExternalLink,
  GitBranch,
  History,
  RotateCcw,
  Upload,
} from 'lucide-react'

import { EmptyState, ErrorState } from '@/components/feedback/states'
import { PageHeader, SectionHeader } from '@/components/shared/page-header'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toast-context'
import {
  useAssignment,
  useMyAssignments,
  useSubmitAssignment,
} from '@/features/assessment/hooks/use-assessment'
import { cn } from '@/lib/cn'
import { formatDateTime, formatRelative, isPast } from '@/lib/dates'
import { ApiError, messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import {
  assignmentStatusLabel,
  submissionTypeLabel,
  type AssignmentStatus,
  type AssignmentSubmission,
  type SubmissionContent,
  type SubmissionType,
} from '@/types/assessment'

const statusTone: Record<
  AssignmentStatus,
  'neutral' | 'primary' | 'success' | 'warning' | 'danger'
> = {
  not_started: 'neutral',
  in_progress: 'primary',
  submitted: 'primary',
  under_review: 'primary',
  changes_requested: 'warning',
  approved: 'success',
  graded: 'success',
  overdue: 'danger',
}

export function AssignmentsListPage() {
  const assignments = useMyAssignments()
  const queryClient = useQueryClient()

  if (assignments.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-56" />
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} className="h-24" />
        ))}
      </div>
    )
  }

  if (assignments.isError) {
    return (
      <ErrorState
        title="We could not load your assignments"
        description={messageFor(assignments.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.assessment.assignments })
        }}
      />
    )
  }

  if (assignments.data.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Assignments" />
        <EmptyState
          icon={<ClipboardList aria-hidden="true" />}
          title="No assignments yet"
          description="Assignments appear here once you are enrolled in a course that has them."
          action={
            <Button asChild>
              <Link to="/app/catalogue">Browse the catalogue</Link>
            </Button>
          }
        />
      </div>
    )
  }

  const outstanding = assignments.data.filter(
    (assignment) => !['graded', 'approved'].includes(assignment.status),
  )
  const done = assignments.data.filter((assignment) =>
    ['graded', 'approved'].includes(assignment.status),
  )

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Assignments"
        description={`${outstanding.length} outstanding · ${done.length} complete`}
      />

      {[
        { title: 'Outstanding', items: outstanding, description: 'Ordered by deadline.' },
        { title: 'Complete', items: done, description: 'Reviewed and closed.' },
      ]
        .filter((group) => group.items.length > 0)
        .map((group) => (
          <section key={group.title} aria-label={group.title}>
            <SectionHeader title={group.title} description={group.description} />
            <ul className="border-line bg-surface divide-y divide-[var(--color-line)] overflow-hidden rounded-lg border">
              {group.items.map((assignment) => {
                const overdue =
                  assignment.dueAt &&
                  isPast(assignment.dueAt) &&
                  ['not_started', 'in_progress', 'overdue'].includes(assignment.status)

                return (
                  <li key={assignment.assignmentId}>
                    <Link
                      to={`/learn/${assignment.courseSlug}/assignment/${assignment.itemId}`}
                      className="hover:bg-sunken/60 flex items-center gap-3 p-4 transition-colors"
                    >
                      <span
                        className={cn(
                          'flex size-9 shrink-0 items-center justify-center rounded-md',
                          overdue ? 'bg-danger-subtle text-danger' : 'bg-sunken text-muted',
                        )}
                      >
                        <ClipboardList className="size-[1.125rem]" aria-hidden="true" />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="text-small text-ink block truncate font-medium">
                          {assignment.title}
                        </span>
                        <span className="text-subtle text-caption block truncate">
                          {assignment.courseTitle}
                          {assignment.dueAt ? ` · due ${formatRelative(assignment.dueAt)}` : ''}
                        </span>
                      </span>

                      {assignment.score !== undefined ? (
                        <span className="text-small text-ink tabular-nums">
                          {assignment.score}/{assignment.maxScore}
                        </span>
                      ) : null}

                      <Badge tone={statusTone[assignment.status]}>
                        {assignmentStatusLabel[assignment.status]}
                      </Badge>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
    </div>
  )
}

function SubmissionCard({
  submission,
  maxScore,
  isLatest,
}: {
  submission: AssignmentSubmission
  maxScore: number
  isLatest: boolean
}) {
  return (
    <Card className={cn(!isLatest && 'opacity-90')}>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge tone={isLatest ? 'primary' : 'neutral'}>Version {submission.version}</Badge>
            {submission.late ? <Badge tone="warning">Late</Badge> : null}
          </div>
          <Badge tone={statusTone[submission.status]}>
            {assignmentStatusLabel[submission.status]}
            {submission.score !== undefined ? ` · ${submission.score}/${maxScore}` : ''}
          </Badge>
        </div>

        <p className="text-subtle text-caption">
          Submitted {formatDateTime(submission.submittedAt)}
        </p>

        <dl className="text-small flex flex-col gap-2">
          {submission.content.repositoryUrl ? (
            <div className="flex items-center gap-2">
              <dt className="sr-only">Repository</dt>
              <dd>
                <a
                  href={submission.content.repositoryUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-primary inline-flex items-center gap-1.5 hover:underline"
                >
                  <GitBranch className="size-3.5" aria-hidden="true" />
                  {submission.content.repositoryUrl.replace('https://github.com/', '')}
                </a>
              </dd>
            </div>
          ) : null}

          {submission.content.liveUrl ? (
            <div className="flex items-center gap-2">
              <dt className="sr-only">Live site</dt>
              <dd>
                <a
                  href={submission.content.liveUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-primary inline-flex items-center gap-1.5 hover:underline"
                >
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  {submission.content.liveUrl}
                </a>
              </dd>
            </div>
          ) : null}

          {submission.content.response ? (
            <div>
              <dt className="text-subtle">Your note</dt>
              <dd className="text-muted whitespace-pre-wrap">{submission.content.response}</dd>
            </div>
          ) : null}

          {submission.content.files?.length ? (
            <div>
              <dt className="text-subtle">Files</dt>
              <dd className="text-muted">
                {submission.content.files.map((file) => file.name).join(', ')}
              </dd>
            </div>
          ) : null}
        </dl>

        {submission.feedback ? (
          <div className="border-line border-t pt-3">
            <p className="text-small text-ink font-medium">
              {submission.reviewerName} ·{' '}
              {submission.reviewedAt ? formatRelative(submission.reviewedAt) : ''}
            </p>
            <p className="border-line text-small text-muted mt-1 border-l-2 pl-3">
              {submission.feedback}
            </p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}

export function AssignmentDetailPage() {
  const { courseSlug = '', itemId = '' } = useParams()
  const assignment = useAssignment(courseSlug, itemId)
  const submit = useSubmitAssignment()
  const toast = useToast()
  const queryClient = useQueryClient()

  const [repositoryUrl, setRepositoryUrl] = useState('')
  const [liveUrl, setLiveUrl] = useState('')
  const [response, setResponse] = useState('')
  const [files, setFiles] = useState<Array<{ name: string; size: number }>>([])
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)

  if (assignment.isPending) {
    return (
      <div className="mx-auto w-full max-w-[var(--width-reading)] px-4 py-10">
        <Skeleton className="h-10 w-80" />
        <Skeleton className="mt-4 h-64" />
      </div>
    )
  }

  if (assignment.isError) {
    return (
      <div className="mx-auto w-full max-w-[var(--width-reading)] px-4 py-10">
        <ErrorState
          title="We could not load this assignment"
          description={messageFor(assignment.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({
              queryKey: queryKeys.assessment.assignment(courseSlug, itemId),
            })
          }}
        />
      </div>
    )
  }

  const view = assignment.data
  const { assignment: detail } = view
  const overdue = detail.dueAt ? isPast(detail.dueAt) : false
  const accepts = (type: SubmissionType) => detail.acceptedSubmissionTypes.includes(type)

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setFieldErrors({})
    setFormError(null)

    const content: SubmissionContent = {
      ...(repositoryUrl.trim() ? { repositoryUrl: repositoryUrl.trim() } : {}),
      ...(liveUrl.trim() ? { liveUrl: liveUrl.trim() } : {}),
      ...(response.trim() ? { response: response.trim() } : {}),
      ...(files.length > 0 ? { files } : {}),
    }

    submit.mutate(
      { assignmentId: detail.id, content },
      {
        onSuccess: (result) => {
          setRepositoryUrl('')
          setLiveUrl('')
          setResponse('')
          setFiles([])
          toast.success(
            `Version ${result.submission.version} submitted`,
            'Your instructor can see it now. Earlier versions stay in your history.',
          )
        },
        onError: (error) => {
          if (ApiError.is(error) && error.fieldErrors) setFieldErrors(error.fieldErrors)
          setFormError(messageFor(error))
        },
      },
    )
  }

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

      <main className="mx-auto w-full max-w-4xl px-4 py-10">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-title text-ink">{detail.title}</h1>
            <p className="text-subtle text-small mt-1">{view.courseTitle}</p>
          </div>
          <Badge tone={statusTone[view.status]}>{assignmentStatusLabel[view.status]}</Badge>
        </div>

        {detail.dueAt ? (
          <p
            className={cn(
              'text-small mt-3 flex items-center gap-2',
              overdue ? 'text-danger' : 'text-muted',
            )}
          >
            {overdue ? (
              <AlertTriangle className="size-4" aria-hidden="true" />
            ) : (
              <Clock className="size-4" aria-hidden="true" />
            )}
            Due {formatDateTime(detail.dueAt)} · {formatRelative(detail.dueAt)}
            {overdue && detail.lateAllowed
              ? ' — late submissions are accepted and marked late'
              : ''}
            {overdue && !detail.lateAllowed ? ' — late submissions are not accepted' : ''}
          </p>
        ) : null}

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="flex min-w-0 flex-col gap-8">
            <section aria-labelledby="brief-heading">
              <h2 id="brief-heading" className="text-section text-ink">
                The brief
              </h2>
              <p className="text-muted mt-2 leading-relaxed">{detail.brief}</p>

              <h3 className="text-card text-ink mt-5">Requirements</h3>
              <ul className="mt-2 flex flex-col gap-2">
                {detail.requirements.map((requirement) => (
                  <li key={requirement} className="text-small text-muted flex gap-2.5">
                    <span
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--color-control)]"
                      aria-hidden="true"
                    />
                    {requirement}
                  </li>
                ))}
              </ul>
            </section>

            {/* FR-602: the rubric is visible before submitting, not only after */}
            <section aria-labelledby="rubric-heading">
              <h2 id="rubric-heading" className="text-section text-ink">
                How it is marked
              </h2>
              <ul className="border-line bg-surface mt-3 divide-y divide-[var(--color-line)] rounded-lg border">
                {detail.rubric.map((criterion) => (
                  <li key={criterion.id} className="flex items-start justify-between gap-4 p-4">
                    <div className="min-w-0">
                      <p className="text-small text-ink font-medium">{criterion.title}</p>
                      <p className="text-subtle text-caption">{criterion.description}</p>
                    </div>
                    <span className="text-small text-muted tabular-nums">{criterion.weight}%</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Submission (FR-603) */}
            <section aria-labelledby="submit-heading">
              <h2 id="submit-heading" className="text-section text-ink">
                {view.submissions.length > 0 ? 'Submit a new version' : 'Submit your work'}
              </h2>

              {!view.canSubmit ? (
                <Alert tone="warning" title="Submission is closed" className="mt-3">
                  <p>{view.blockedReason}</p>
                </Alert>
              ) : (
                <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-4" noValidate>
                  {formError ? (
                    <Alert tone="danger" live title="We could not submit that">
                      {formError}
                    </Alert>
                  ) : null}

                  {view.status === 'changes_requested' ? (
                    <Alert tone="info" title="Resubmitting">
                      <p>
                        Your previous version and its feedback stay exactly where they are. This
                        becomes version {(view.latest?.version ?? 0) + 1}.
                      </p>
                    </Alert>
                  ) : null}

                  <p className="text-subtle text-caption">
                    Accepted:{' '}
                    {detail.acceptedSubmissionTypes
                      .map((type) => submissionTypeLabel[type])
                      .join(', ')}
                  </p>

                  {accepts('repository') ? (
                    <Input
                      label="GitHub repository"
                      type="url"
                      placeholder="https://github.com/you/project"
                      value={repositoryUrl}
                      onChange={(event) => setRepositoryUrl(event.target.value)}
                      {...(fieldErrors['repositoryUrl']
                        ? { error: fieldErrors['repositoryUrl'] }
                        : {})}
                    />
                  ) : null}

                  {accepts('live_url') ? (
                    <Input
                      label="Live site"
                      type="url"
                      placeholder="https://your-project.example.com"
                      value={liveUrl}
                      onChange={(event) => setLiveUrl(event.target.value)}
                      {...(fieldErrors['liveUrl'] ? { error: fieldErrors['liveUrl'] } : {})}
                    />
                  ) : null}

                  {accepts('file') ? (
                    <Field
                      label="Files"
                      hint="File storage is a backend obligation; names are recorded here."
                    >
                      {(props) => (
                        <input
                          {...props}
                          type="file"
                          multiple
                          onChange={(event) =>
                            setFiles(
                              Array.from(event.target.files ?? []).map((file) => ({
                                name: file.name,
                                size: file.size,
                              })),
                            )
                          }
                          className="border-control bg-surface text-small w-full rounded-md border p-2"
                        />
                      )}
                    </Field>
                  ) : null}

                  {accepts('written') ? (
                    <Field
                      label="Notes for your instructor"
                      hint="What you found hard, what you would do with more time."
                      {...(fieldErrors['response'] ? { error: fieldErrors['response'] } : {})}
                    >
                      {(props) => (
                        <Textarea
                          {...props}
                          rows={5}
                          value={response}
                          onChange={(event) => setResponse(event.target.value)}
                        />
                      )}
                    </Field>
                  ) : null}

                  <Button type="submit" loading={submit.isPending} loadingLabel="Submitting">
                    <Upload aria-hidden="true" />
                    {view.submissions.length > 0 ? 'Submit new version' : 'Submit work'}
                  </Button>
                </form>
              )}
            </section>

            {/* FR-605: history, with every earlier version intact */}
            {view.submissions.length > 0 ? (
              <section aria-labelledby="history-heading">
                <h2 id="history-heading" className="text-section text-ink flex items-center gap-2">
                  <History className="text-subtle size-4" aria-hidden="true" />
                  Submission history
                </h2>
                <ul className="mt-3 flex flex-col gap-4">
                  {view.submissions.map((submission) => (
                    <li key={submission.id}>
                      <SubmissionCard
                        submission={submission}
                        maxScore={detail.maxScore}
                        isLatest={submission.id === view.latest?.id}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <aside className="flex min-w-0 flex-col gap-4">
            {view.latest?.status === 'changes_requested' ? (
              <Card className="border-warning/40">
                <CardContent className="flex flex-col gap-2">
                  <p className="text-card text-ink flex items-center gap-2">
                    <RotateCcw className="text-warning size-4" aria-hidden="true" />
                    Changes requested
                  </p>
                  <p className="text-small text-muted">{view.latest.feedback}</p>
                </CardContent>
              </Card>
            ) : null}

            {view.latest?.status === 'graded' ? (
              <Card className="border-success/40">
                <CardContent className="flex flex-col gap-2">
                  <p className="text-card text-ink flex items-center gap-2">
                    <CheckCircle2 className="text-success size-4" aria-hidden="true" />
                    Graded {view.latest.score}/{detail.maxScore}
                  </p>
                  <p className="text-small text-muted">{view.latest.feedback}</p>
                </CardContent>
              </Card>
            ) : null}

            {detail.resources.length > 0 ? (
              <Card>
                <CardContent className="flex flex-col gap-2">
                  <h2 className="text-card text-ink">Starter resources</h2>
                  <ul className="flex flex-col gap-1">
                    {detail.resources.map((resource) => (
                      <li key={resource.id}>
                        <a
                          href={resource.url}
                          className="hover:bg-sunken text-small text-muted hover:text-ink flex items-start gap-2.5 rounded-md px-2 py-2 transition-colors"
                        >
                          <Download
                            className="text-subtle mt-0.5 size-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="min-w-0">
                            <span className="block truncate">{resource.label}</span>
                            <span className="text-subtle text-caption block">{resource.meta}</span>
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ) : null}

            <Card>
              <CardContent className="flex flex-col gap-2">
                <h2 className="text-card text-ink">Marking</h2>
                <p className="text-small text-muted">
                  Out of {detail.maxScore}. Marking happens in the instructor workspace, which
                  arrives in Phase 5, so nothing here is graded automatically.
                </p>
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  )
}
