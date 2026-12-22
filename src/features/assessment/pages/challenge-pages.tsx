import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Lightbulb,
  Search,
  Swords,
  Upload,
  X,
  Zap,
} from 'lucide-react'

import { EmptyState, ErrorState } from '@/components/feedback/states'
import { PageHeader, SectionHeader } from '@/components/shared/page-header'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toast-context'
import {
  useChallenge,
  useChallengeTechnologies,
  useChallenges,
  useFeaturedChallenges,
  useSubmitChallenge,
} from '@/features/assessment/hooks/use-assessment'
import { cn } from '@/lib/cn'
import { formatRelative } from '@/lib/dates'
import { ApiError, messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import {
  challengeDifficultyLabel,
  type ChallengeDifficulty,
  type ChallengeSummary,
  type SubmissionContent,
} from '@/types/assessment'

/** Difficulty is carried by a label and a bar count, not by colour alone (FR-802). */
function DifficultyBadge({ difficulty }: { difficulty: ChallengeDifficulty }) {
  const level = { easy: 1, medium: 2, hard: 3, expert: 4 }[difficulty]
  const tone = {
    easy: 'success',
    medium: 'primary',
    hard: 'warning',
    expert: 'danger',
  }[difficulty] as 'success' | 'primary' | 'warning' | 'danger'

  return (
    <Badge tone={tone}>
      <span className="flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={cn('h-2.5 w-0.5 rounded-full', step <= level ? 'bg-current' : 'opacity-30')}
          />
        ))}
      </span>
      {challengeDifficultyLabel[difficulty]}
    </Badge>
  )
}

function ChallengeCard({ challenge }: { challenge: ChallengeSummary }) {
  return (
    <Card className="flex h-full flex-col">
      <CardContent className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <DifficultyBadge difficulty={challenge.difficulty} />
          {challenge.completed ? (
            <Badge tone="success" icon={<CheckCircle2 aria-hidden="true" />}>
              Completed
            </Badge>
          ) : challenge.attempted ? (
            <Badge tone="warning" icon={<Clock aria-hidden="true" />}>
              Awaiting review
            </Badge>
          ) : null}
        </div>

        <h3 className="text-card text-ink">
          <Link to={`/app/challenges/${challenge.slug}`} className="hover:underline">
            {challenge.title}
          </Link>
        </h3>

        <p className="text-small text-muted flex-1">{challenge.summary}</p>

        <ul className="flex flex-wrap gap-1.5">
          {challenge.technologies.map((technology) => (
            <li key={technology}>
              <Badge>{technology}</Badge>
            </li>
          ))}
        </ul>

        <p className="text-subtle text-caption flex items-center gap-1.5">
          <Zap className="size-3.5" aria-hidden="true" />
          {challenge.experiencePoints} XP on acceptance
        </p>
      </CardContent>

      <div className="border-line border-t px-5 py-3">
        <Button asChild variant="secondary" size="sm" className="w-full">
          <Link to={`/app/challenges/${challenge.slug}`}>
            Open challenge
            <span className="sr-only">: {challenge.title}</span>
          </Link>
        </Button>
      </div>
    </Card>
  )
}

export function ChallengesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryClient = useQueryClient()

  const q = searchParams.get('q') ?? ''
  const technology = searchParams.get('technology') ?? 'all'
  const difficulty = (searchParams.get('difficulty') ?? '') as ChallengeDifficulty | ''
  const completion = (searchParams.get('completion') ?? 'all') as
    'all' | 'completed' | 'not-attempted'

  const [searchDraft, setSearchDraft] = useState(q)

  const challenges = useChallenges({
    ...(q ? { q } : {}),
    ...(technology !== 'all' ? { technology } : {}),
    ...(difficulty ? { difficulty } : {}),
    completion,
  })
  const technologies = useChallengeTechnologies()
  const featured = useFeaturedChallenges()

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(changes)) {
      if (value && value !== 'all') next.set(key, value)
      else next.delete(key)
    }
    setSearchParams(next, { replace: true })
  }

  const hasFilters = Boolean(q || technology !== 'all' || difficulty || completion !== 'all')

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Coding challenges"
        description="Short problems to practise on. Submit a repository or a written solution; a mentor reads it."
      />

      {/* FR-803 */}
      {featured.data ? (
        <section aria-labelledby="featured-heading">
          <SectionHeader
            id="featured-heading"
            title="Featured"
            description="A new pick each day, and one for the week."
          />
          <ul className="grid gap-4 md:grid-cols-2">
            {[
              { label: 'Daily challenge', challenge: featured.data.daily, icon: CalendarDays },
              { label: 'Weekly challenge', challenge: featured.data.weekly, icon: Swords },
            ].map(({ label, challenge, icon: Icon }) => (
              <li key={label}>
                <Card className="border-primary/30 bg-primary-subtle h-full">
                  <CardContent className="flex h-full flex-col gap-3">
                    <p className="text-primary text-caption flex items-center gap-2 font-semibold tracking-wide uppercase">
                      <Icon className="size-3.5" aria-hidden="true" />
                      {label}
                    </p>
                    <h3 className="text-section text-ink">{challenge.title}</h3>
                    <p className="text-small text-muted flex-1">{challenge.summary}</p>
                    <div className="flex items-center justify-between gap-2">
                      <DifficultyBadge difficulty={challenge.difficulty} />
                      <Button asChild size="sm">
                        <Link to={`/app/challenges/${challenge.slug}`}>Open</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="all-heading">
        <SectionHeader id="all-heading" title="All challenges" />

        <form
          role="search"
          className="border-line bg-surface flex flex-col gap-3 rounded-lg border p-4 lg:flex-row lg:items-end"
          onSubmit={(event) => {
            event.preventDefault()
            update({ q: searchDraft })
          }}
        >
          <div className="flex-1">
            <Input
              label="Search challenges"
              type="search"
              placeholder="Try promises, SQL, accessibility"
              leadingIcon={<Search />}
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 lg:w-auto lg:grid-cols-3">
            <Field label="Technology">
              {(props) => (
                <Select
                  {...props}
                  value={technology}
                  onChange={(event) => update({ technology: event.target.value })}
                >
                  <option value="all">All</option>
                  {(technologies.data ?? []).map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
              )}
            </Field>

            <Field label="Difficulty">
              {(props) => (
                <Select
                  {...props}
                  value={difficulty}
                  onChange={(event) => update({ difficulty: event.target.value })}
                >
                  <option value="">Any</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                  <option value="expert">Expert</option>
                </Select>
              )}
            </Field>

            <Field label="Status">
              {(props) => (
                <Select
                  {...props}
                  value={completion}
                  onChange={(event) => update({ completion: event.target.value })}
                >
                  <option value="all">All</option>
                  <option value="completed">Completed</option>
                  <option value="not-attempted">Not attempted</option>
                </Select>
              )}
            </Field>
          </div>

          <Button type="submit">Apply</Button>
        </form>

        {hasFilters ? (
          <Button
            variant="ghost"
            size="sm"
            className="mt-3"
            onClick={() => {
              setSearchDraft('')
              setSearchParams(new URLSearchParams(), { replace: true })
            }}
          >
            <X aria-hidden="true" />
            Clear filters
          </Button>
        ) : null}

        {challenges.isPending ? (
          <ul className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((key) => (
              <li key={key}>
                <Skeleton className="h-64" />
              </li>
            ))}
          </ul>
        ) : challenges.isError ? (
          <ErrorState
            className="mt-5"
            description={messageFor(challenges.error)}
            onRetry={() => {
              void queryClient.invalidateQueries({ queryKey: queryKeys.assessment.all })
            }}
          />
        ) : challenges.data.length === 0 ? (
          <EmptyState
            className="mt-5"
            icon={<Swords aria-hidden="true" />}
            title="No challenges match those filters"
            description="Try a different technology or difficulty, or clear the filters."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSearchDraft('')
                  setSearchParams(new URLSearchParams(), { replace: true })
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <ul className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {challenges.data.map((challenge) => (
              <li key={challenge.id} className="flex">
                <ChallengeCard challenge={challenge} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export function ChallengeDetailPage() {
  const { slug = '' } = useParams()
  const challenge = useChallenge(slug)
  const submit = useSubmitChallenge(slug)
  const toast = useToast()
  const queryClient = useQueryClient()

  const [revealed, setRevealed] = useState(0)
  const [repositoryUrl, setRepositoryUrl] = useState('')
  const [response, setResponse] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)

  if (challenge.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-96" />
      </div>
    )
  }

  if (challenge.isError) {
    return (
      <>
        <ErrorState
          title="We could not load this challenge"
          description={messageFor(challenge.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.assessment.challenge(slug) })
          }}
        />
        <Button asChild variant="secondary" className="mt-6">
          <Link to="/app/challenges">
            <ArrowLeft aria-hidden="true" />
            All challenges
          </Link>
        </Button>
      </>
    )
  }

  const { challenge: detail, submissions } = challenge.data

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setFieldErrors({})
    setFormError(null)

    const content: SubmissionContent = {
      ...(repositoryUrl.trim() ? { repositoryUrl: repositoryUrl.trim() } : {}),
      ...(response.trim() ? { response: response.trim() } : {}),
    }

    submit.mutate(
      { challengeId: detail.id, content },
      {
        onSuccess: () => {
          setRepositoryUrl('')
          setResponse('')
          toast.success(
            'Solution submitted',
            `A mentor will review it. ${detail.experiencePoints} XP once accepted.`,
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
    <div className="flex flex-col gap-8">
      <PageHeader
        title={detail.title}
        description={detail.summary}
        actions={
          <div className="flex items-center gap-2">
            <DifficultyBadge difficulty={detail.difficulty} />
            <Badge tone="accent">
              <Zap className="size-3" aria-hidden="true" />
              {detail.experiencePoints} XP
            </Badge>
          </div>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="flex min-w-0 flex-col gap-8">
          <section aria-labelledby="description-heading">
            <h2 id="description-heading" className="text-section text-ink">
              The problem
            </h2>
            <p className="text-muted mt-2 leading-relaxed">{detail.description}</p>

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

          {/* FR-804 */}
          <section aria-labelledby="examples-heading">
            <h2 id="examples-heading" className="text-section text-ink">
              Examples
            </h2>
            <ul className="mt-3 flex flex-col gap-3">
              {detail.examples.map((example) => (
                <li key={example.input}>
                  <Card>
                    <CardContent className="flex flex-col gap-2">
                      <dl className="text-small flex flex-col gap-1 font-mono">
                        <div className="flex gap-2">
                          <dt className="text-subtle shrink-0">Input</dt>
                          <dd className="text-ink">{example.input}</dd>
                        </div>
                        <div className="flex gap-2">
                          <dt className="text-subtle shrink-0">Output</dt>
                          <dd className="text-ink">{example.output}</dd>
                        </div>
                      </dl>
                      {example.explanation ? (
                        <p className="text-small text-muted">{example.explanation}</p>
                      ) : null}
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="submit-heading">
            <h2 id="submit-heading" className="text-section text-ink">
              Submit your solution
            </h2>

            <Alert tone="info" title="Your code is read, not run" className="mt-3">
              <p>
                The platform never executes submitted code. A mentor reads it and replies. Automated
                evaluation needs an isolated environment, which is a separate piece of work
                (constraint C-6).
              </p>
            </Alert>

            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4" noValidate>
              {formError ? (
                <Alert tone="danger" live title="We could not submit that">
                  {formError}
                </Alert>
              ) : null}

              <Input
                label="GitHub repository"
                type="url"
                placeholder="https://github.com/you/solution"
                value={repositoryUrl}
                onChange={(event) => setRepositoryUrl(event.target.value)}
                {...(fieldErrors['repositoryUrl'] ? { error: fieldErrors['repositoryUrl'] } : {})}
              />

              <Field
                label="Or paste your solution"
                hint="Explain your approach as well as the code."
                {...(fieldErrors['response'] ? { error: fieldErrors['response'] } : {})}
              >
                {(props) => (
                  <Textarea
                    {...props}
                    rows={8}
                    spellCheck={false}
                    className="text-small font-mono"
                    value={response}
                    onChange={(event) => setResponse(event.target.value)}
                  />
                )}
              </Field>

              <Button type="submit" loading={submit.isPending} loadingLabel="Submitting">
                <Upload aria-hidden="true" />
                Submit solution
              </Button>
            </form>
          </section>

          {/* FR-806 */}
          {submissions.length > 0 ? (
            <section aria-labelledby="history-heading">
              <h2 id="history-heading" className="text-section text-ink">
                Your submissions
              </h2>
              <ul className="mt-3 flex flex-col gap-3">
                {submissions.map((submission) => (
                  <li key={submission.id}>
                    <Card>
                      <CardContent className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-subtle text-caption">
                            {formatRelative(submission.submittedAt)}
                          </p>
                          <Badge
                            tone={submission.status === 'accepted' ? 'success' : 'warning'}
                            icon={
                              submission.status === 'accepted' ? (
                                <CheckCircle2 aria-hidden="true" />
                              ) : (
                                <Clock aria-hidden="true" />
                              )
                            }
                          >
                            {submission.status === 'accepted' ? 'Accepted' : 'Awaiting review'}
                          </Badge>
                        </div>
                        {submission.content.repositoryUrl ? (
                          <a
                            href={submission.content.repositoryUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="text-primary text-small hover:underline"
                          >
                            {submission.content.repositoryUrl}
                          </a>
                        ) : null}
                        {submission.feedback ? (
                          <p className="border-line text-small text-muted border-l-2 pl-3">
                            {submission.feedback}
                          </p>
                        ) : null}
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          <Card>
            <CardContent className="flex flex-col gap-2">
              <h2 className="text-card text-ink">Constraints</h2>
              <ul className="flex flex-col gap-1">
                {detail.constraints.map((constraint) => (
                  <li key={constraint} className="text-small text-muted">
                    · {constraint}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* FR-804: hints on request, one at a time */}
          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">Hints</h2>

              {detail.hints.slice(0, revealed).map((hint) => (
                <p
                  key={hint}
                  className="border-accent/30 bg-accent-subtle text-small text-muted flex gap-2 rounded-md border p-3"
                >
                  <Lightbulb className="text-accent mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {hint}
                </p>
              ))}

              {revealed < detail.hints.length ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setRevealed((value) => value + 1)}
                >
                  <Lightbulb aria-hidden="true" />
                  Show a hint ({detail.hints.length - revealed} left)
                </Button>
              ) : (
                <p className="text-subtle text-caption">No hints left.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-2">
              <h2 className="text-card text-ink">Technologies</h2>
              <ul className="flex flex-wrap gap-1.5">
                {detail.technologies.map((technology) => (
                  <li key={technology}>
                    <Badge>{technology}</Badge>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Button asChild variant="secondary">
            <Link to="/app/challenges">
              <ArrowLeft aria-hidden="true" />
              All challenges
            </Link>
          </Button>
        </aside>
      </div>
    </div>
  )
}
