import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  CheckCircle2,
  ChevronLeft,
  Download,
  FlaskConical,
  Lightbulb,
  Target,
  Upload,
  Wrench,
} from 'lucide-react'

import { ErrorState } from '@/components/feedback/states'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toast-context'
import {
  useLab,
  useRevealHint,
  useSetChecklistItem,
  useSubmitLab,
} from '@/features/assessment/hooks/use-assessment'
import { formatRelative } from '@/lib/dates'
import { ApiError, messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import { difficultyLabel } from '@/types/common'
import type { SubmissionContent } from '@/types/assessment'

export function LabPage() {
  const { courseSlug = '', itemId = '' } = useParams()
  const lab = useLab(courseSlug, itemId)
  const setChecklistItem = useSetChecklistItem(courseSlug, itemId)
  const revealHint = useRevealHint(courseSlug, itemId)
  const submitLab = useSubmitLab()
  const toast = useToast()
  const queryClient = useQueryClient()

  const [repositoryUrl, setRepositoryUrl] = useState('')
  const [response, setResponse] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)

  if (lab.isPending) {
    return (
      <div className="mx-auto w-full max-w-[var(--width-reading)] px-4 py-10">
        <Skeleton className="h-10 w-80" />
        <Skeleton className="mt-4 h-96" />
      </div>
    )
  }

  if (lab.isError) {
    return (
      <div className="mx-auto w-full max-w-[var(--width-reading)] px-4 py-10">
        <ErrorState
          title="We could not load this lab"
          description={messageFor(lab.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({
              queryKey: queryKeys.assessment.lab(courseSlug, itemId),
            })
          }}
        />
      </div>
    )
  }

  const { lab: detail, progress, submission, complete, courseTitle } = lab.data

  const mandatory = detail.checklist.filter((item) => item.mandatory)
  const mandatoryDone = mandatory.filter((item) => progress.checkedItemIds.includes(item.id)).length
  const checkedCount = detail.checklist.filter((item) =>
    progress.checkedItemIds.includes(item.id),
  ).length

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setFieldErrors({})
    setFormError(null)

    const content: SubmissionContent = {
      ...(repositoryUrl.trim() ? { repositoryUrl: repositoryUrl.trim() } : {}),
      ...(response.trim() ? { response: response.trim() } : {}),
    }

    submitLab.mutate(
      { labId: detail.id, content },
      {
        onSuccess: () => {
          setRepositoryUrl('')
          setResponse('')
          toast.success('Lab submitted', 'Your instructor will review it and comment.')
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
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent" icon={<FlaskConical aria-hidden="true" />}>
                Practical lab
              </Badge>
              <Badge>{difficultyLabel[detail.difficulty]}</Badge>
              <Badge>{detail.minutes} min</Badge>
              {complete ? (
                <Badge tone="success" icon={<CheckCircle2 aria-hidden="true" />}>
                  Complete
                </Badge>
              ) : null}
            </div>
            <h1 className="text-title text-ink mt-3">{detail.title}</h1>
            <p className="text-subtle text-small mt-1">{courseTitle}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="flex min-w-0 flex-col gap-8">
            <section aria-labelledby="objectives-heading">
              <h2 id="objectives-heading" className="text-section text-ink flex items-center gap-2">
                <Target className="text-subtle size-4" aria-hidden="true" />
                What you will be able to do
              </h2>
              <ul className="mt-2 flex flex-col gap-2">
                {detail.objectives.map((objective) => (
                  <li key={objective} className="text-small text-muted flex gap-2.5">
                    <span
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--color-control)]"
                      aria-hidden="true"
                    />
                    {objective}
                  </li>
                ))}
              </ul>
            </section>

            {/* FR-702, FR-703: steps with expected results and hints on request */}
            <section aria-labelledby="steps-heading">
              <h2 id="steps-heading" className="text-section text-ink">
                Steps
              </h2>

              <ol className="mt-3 flex flex-col gap-4">
                {detail.steps.map((step, index) => {
                  const revealed = progress.revealedHints[step.id] ?? 0

                  return (
                    <li key={step.id}>
                      <Card>
                        <CardContent className="flex flex-col gap-3">
                          <div className="flex items-start gap-3">
                            <span className="bg-sunken text-subtle text-caption flex size-7 shrink-0 items-center justify-center rounded-full font-mono">
                              {index + 1}
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-card text-ink">{step.title}</h3>
                              <p className="text-small text-muted mt-1">{step.body}</p>
                            </div>
                          </div>

                          <div className="bg-sunken ml-10 rounded-md p-3">
                            <p className="text-subtle text-caption font-semibold tracking-wide uppercase">
                              Expected result
                            </p>
                            <p className="text-small text-muted mt-1">{step.expected}</p>
                          </div>

                          {step.hints.length > 0 ? (
                            <div className="ml-10 flex flex-col gap-2">
                              {step.hints.slice(0, revealed).map((hint) => (
                                <p
                                  key={hint}
                                  className="border-accent/30 bg-accent-subtle text-small text-muted flex gap-2 rounded-md border p-3"
                                >
                                  <Lightbulb
                                    className="text-accent mt-0.5 size-4 shrink-0"
                                    aria-hidden="true"
                                  />
                                  {hint}
                                </p>
                              ))}

                              {revealed < step.hints.length ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="self-start"
                                  loading={
                                    revealHint.isPending && revealHint.variables?.stepId === step.id
                                  }
                                  loadingLabel="Revealing"
                                  onClick={() =>
                                    revealHint.mutate({ labId: detail.id, stepId: step.id })
                                  }
                                >
                                  <Lightbulb aria-hidden="true" />
                                  Show a hint ({step.hints.length - revealed} left)
                                </Button>
                              ) : null}
                            </div>
                          ) : null}
                        </CardContent>
                      </Card>
                    </li>
                  )
                })}
              </ol>
            </section>

            {/* FR-705 */}
            <section aria-labelledby="submit-heading">
              <h2 id="submit-heading" className="text-section text-ink">
                Submit your work
              </h2>

              {submission ? (
                <Alert tone="success" title="Submitted" className="mt-3">
                  <p>
                    Version {submission.version}, {formatRelative(submission.submittedAt)}.
                    {submission.feedback
                      ? ` ${submission.reviewerName} said: ${submission.feedback}`
                      : ' Waiting for your instructor to review it.'}
                  </p>
                </Alert>
              ) : null}

              <p className="text-small text-muted mt-3">Deliverables:</p>
              <ul className="mt-1 flex flex-col gap-1">
                {detail.deliverables.map((deliverable) => (
                  <li key={deliverable} className="text-small text-muted">
                    · {deliverable}
                  </li>
                ))}
              </ul>

              <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4" noValidate>
                {formError ? (
                  <Alert tone="danger" live title="We could not submit that">
                    {formError}
                  </Alert>
                ) : null}

                <Input
                  label="GitHub repository"
                  type="url"
                  placeholder="https://github.com/you/lab-solution"
                  value={repositoryUrl}
                  onChange={(event) => setRepositoryUrl(event.target.value)}
                  {...(fieldErrors['repositoryUrl'] ? { error: fieldErrors['repositoryUrl'] } : {})}
                />

                <Field
                  label="What you did"
                  hint="What each bug was, or how you solved it."
                  {...(fieldErrors['response'] ? { error: fieldErrors['response'] } : {})}
                >
                  {(props) => (
                    <Textarea
                      {...props}
                      rows={4}
                      value={response}
                      onChange={(event) => setResponse(event.target.value)}
                    />
                  )}
                </Field>

                <Button
                  type="submit"
                  loading={submitLab.isPending}
                  loadingLabel="Submitting"
                  disabled={mandatoryDone < mandatory.length}
                >
                  <Upload aria-hidden="true" />
                  {submission ? 'Submit a new version' : 'Submit lab'}
                </Button>

                {mandatoryDone < mandatory.length ? (
                  <p className="text-subtle text-caption">
                    Tick the {mandatory.length - mandatoryDone} remaining required step
                    {mandatory.length - mandatoryDone === 1 ? '' : 's'} in the checklist first.
                  </p>
                ) : null}
              </form>
            </section>
          </div>

          <aside className="flex min-w-0 flex-col gap-4">
            {/* FR-704: the checklist persists between sessions */}
            <Card>
              <CardContent className="flex flex-col gap-3">
                <h2 className="text-card text-ink">Checklist</h2>

                <Progress
                  value={(checkedCount / detail.checklist.length) * 100}
                  label="Lab checklist progress"
                  detail={`${checkedCount} of ${detail.checklist.length} ticked`}
                  size="sm"
                />

                <ul className="flex flex-col gap-1">
                  {detail.checklist.map((item) => {
                    const checked = progress.checkedItemIds.includes(item.id)

                    return (
                      <li key={item.id}>
                        <label className="hover:bg-sunken flex cursor-pointer items-start gap-2.5 rounded-md p-2 transition-colors">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(event) =>
                              setChecklistItem.mutate({
                                labId: detail.id,
                                checklistItemId: item.id,
                                checked: event.target.checked,
                              })
                            }
                            className="border-control mt-0.5 size-4 shrink-0 cursor-pointer rounded-sm accent-[var(--color-primary)]"
                          />
                          <span className="min-w-0">
                            <span className="text-small text-ink block">{item.text}</span>
                            {!item.mandatory ? (
                              <span className="text-subtle text-caption block">Optional</span>
                            ) : null}
                          </span>
                        </label>
                      </li>
                    )
                  })}
                </ul>

                <p className="text-subtle border-line text-caption border-t pt-3">
                  Saved as you tick. Close the browser and come back whenever you like.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex flex-col gap-3">
                <h2 className="text-card text-ink flex items-center gap-2">
                  <Wrench className="text-subtle size-4" aria-hidden="true" />
                  What you need
                </h2>
                <ul className="flex flex-col gap-1">
                  {detail.tools.map((tool) => (
                    <li key={tool} className="text-small text-muted">
                      · {tool}
                    </li>
                  ))}
                </ul>

                {detail.prerequisites.length > 0 ? (
                  <>
                    <p className="text-small text-ink font-medium">Assumed knowledge</p>
                    <ul className="flex flex-col gap-1">
                      {detail.prerequisites.map((prerequisite) => (
                        <li key={prerequisite} className="text-small text-muted">
                          · {prerequisite}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </CardContent>
            </Card>

            {detail.starterResources.length > 0 ? (
              <Card>
                <CardContent className="flex flex-col gap-2">
                  <h2 className="text-card text-ink">Starter materials</h2>
                  <ul className="flex flex-col gap-1">
                    {detail.starterResources.map((resource) => (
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
          </aside>
        </div>
      </main>
    </div>
  )
}
