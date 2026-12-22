import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import {
  CalendarDays,
  CheckCircle2,
  GitBranch,
  Mail,
  MapPin,
  Search,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react'

import { ErrorState } from '@/components/feedback/states'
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
  useEventRegistration,
  useEvents,
  useProjects,
} from '@/features/catalogue/hooks/use-catalogue'
import { PublicPage } from '@/features/public-site/components/page-shell'
import { platform } from '@/config/platform'
import { formatDateTime } from '@/lib/dates'
import {
  certificateCodeSchema,
  contactSchema,
  type CertificateCodeInput,
  type ContactInput,
} from '@/schemas/auth.schema'
import { ApiError, messageFor } from '@/services/api/error'
import { catalogueService } from '@/services/catalogue.service'
import { queryKeys } from '@/services/query-keys'
import type { CertificateRecord } from '@/types/catalogue'

export function EventsPage() {
  const events = useEvents()
  const register = useEventRegistration()
  const toast = useToast()
  const queryClient = useQueryClient()

  return (
    <PublicPage
      title="Events"
      lead={`Workshops, hackathons and clinics. Times are shown in ${platform.timezone.replace('_', ' ')}.`}
    >
      {events.isPending ? (
        <div className="flex flex-col gap-4">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-32" />
          ))}
        </div>
      ) : events.isError ? (
        <ErrorState
          description={messageFor(events.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.events.all })
          }}
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {events.data.map((event) => {
            const full = event.registered >= event.capacity
            return (
              <li key={event.id}>
                <Card>
                  <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="accent">{event.kind}</Badge>
                        {full ? <Badge tone="warning">Full</Badge> : null}
                      </div>
                      <h2 className="text-section text-ink">{event.title}</h2>
                      <p className="text-small text-muted max-w-prose">{event.summary}</p>
                      <dl className="text-small text-muted flex flex-wrap gap-x-5 gap-y-1">
                        <div className="flex items-center gap-1.5">
                          <CalendarDays className="text-subtle size-4" aria-hidden="true" />
                          <dt className="sr-only">Starts</dt>
                          <dd>{formatDateTime(event.startsAt)}</dd>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="text-subtle size-4" aria-hidden="true" />
                          <dt className="sr-only">Location</dt>
                          <dd>{event.location}</dd>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="text-subtle size-4" aria-hidden="true" />
                          <dt className="sr-only">Places</dt>
                          <dd>
                            {event.registered} of {event.capacity} places taken
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <Button
                      className="shrink-0"
                      disabled={full}
                      loading={register.isPending && register.variables === event.id}
                      loadingLabel="Registering"
                      onClick={() => {
                        register.mutate(event.id, {
                          onSuccess: () =>
                            toast.success(
                              'You are registered',
                              `We will remind you before ${event.title} starts.`,
                            ),
                          onError: (error) =>
                            toast.error('We could not register you', messageFor(error)),
                        })
                      }}
                    >
                      {full ? 'Event full' : 'Register'}
                    </Button>
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </PublicPage>
  )
}

export function ProjectsPage() {
  const projects = useProjects()
  const queryClient = useQueryClient()

  return (
    <PublicPage
      title="Student projects"
      lead="Projects come from problems on campus. Teams get a mentor, a repository and a milestone plan."
    >
      {projects.isPending ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-56" />
          ))}
        </div>
      ) : projects.isError ? (
        <ErrorState
          description={messageFor(projects.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.projects.all })
          }}
        />
      ) : (
        <>
          <ul className="grid gap-5 md:grid-cols-2">
            {projects.data.map((project) => (
              <li key={project.id} className="flex">
                <Card className="flex flex-1 flex-col">
                  <CardContent className="flex flex-1 flex-col gap-3">
                    <h2 className="text-card text-ink">{project.title}</h2>
                    <p className="text-small text-muted">{project.summary}</p>

                    <div className="bg-sunken rounded-md p-3">
                      <p className="text-caption text-subtle font-semibold tracking-wide uppercase">
                        The problem
                      </p>
                      <p className="text-small text-muted mt-1">{project.problem}</p>
                    </div>

                    <ul className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <li key={tech}>
                          <Badge>{tech}</Badge>
                        </li>
                      ))}
                    </ul>

                    <dl className="border-line text-caption text-subtle mt-auto flex flex-col gap-1 border-t pt-3">
                      <div className="flex gap-1.5">
                        <dt>Team:</dt>
                        <dd className="text-muted">{project.team.join(', ')}</dd>
                      </div>
                      <div className="flex gap-1.5">
                        <dt>Mentor:</dt>
                        <dd className="text-muted">{project.mentor}</dd>
                      </div>
                      <p className="flex items-center gap-1.5">
                        <GitBranch className="size-3.5" aria-hidden="true" />
                        Repository shared with members on completion
                      </p>
                    </dl>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
          <p className="text-caption text-subtle mt-6">
            Sample projects shown for demonstration while the club builds its public showcase.
          </p>
        </>
      )}
    </PublicPage>
  )
}

export function VerifyCertificatePage() {
  const [result, setResult] = useState<
    | { state: 'idle' }
    | { state: 'found'; certificate: CertificateRecord }
    | { state: 'missing'; code: string }
  >({ state: 'idle' })
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CertificateCodeInput>({
    resolver: zodResolver(certificateCodeSchema),
    mode: 'onBlur',
  })

  async function onSubmit(values: CertificateCodeInput) {
    setFormError(null)
    try {
      const response = await catalogueService.verifyCertificate(values.code)
      setResult(
        response.found && response.certificate
          ? { state: 'found', certificate: response.certificate }
          : { state: 'missing', code: values.code },
      )
    } catch (error) {
      setFormError(messageFor(error))
    }
  }

  return (
    <PublicPage
      title="Verify a certificate"
      lead="Check a club certificate code against our records."
    >
      <div className="max-w-[var(--width-form)]">
        <Alert tone="warning" title="This is a demonstration" className="mb-6">
          <p>
            There is no backend behind this check yet, so it proves nothing. Codes are matched
            against sample records only. Real verification needs the production service (constraint
            C-7).
          </p>
        </Alert>

        <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {formError ? (
            <Alert tone="danger" live title="We could not check that code">
              {formError}
            </Alert>
          ) : null}

          <Input
            label="Certificate code"
            placeholder="DSC-2026-HTML-0042"
            leadingIcon={<Search />}
            hint="Printed at the foot of the certificate."
            required
            {...register('code')}
            {...(errors.code?.message ? { error: errors.code.message } : {})}
          />

          <Button type="submit" loading={isSubmitting} loadingLabel="Checking">
            <ShieldCheck aria-hidden="true" />
            Check this code
          </Button>
        </form>

        {result.state === 'found' ? (
          <Card className="border-success/40 mt-6">
            <CardContent className="flex flex-col gap-3">
              <p className="text-card text-ink flex items-center gap-2">
                <CheckCircle2 className="text-success size-5" aria-hidden="true" />
                Code found in sample records
              </p>
              <dl className="text-small grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                <dt className="text-subtle">Holder</dt>
                <dd className="text-ink">{result.certificate.holderName}</dd>
                <dt className="text-subtle">Course</dt>
                <dd className="text-ink">{result.certificate.courseTitle}</dd>
                <dt className="text-subtle">Issued</dt>
                <dd className="text-ink">
                  {new Date(result.certificate.issuedAt).toLocaleDateString('en-GB')}
                </dd>
                <dt className="text-subtle">Code</dt>
                <dd className="text-ink font-mono">{result.certificate.code}</dd>
              </dl>
              <Badge tone="warning" className="self-start">
                Sample certificate — not a verified qualification
              </Badge>
            </CardContent>
          </Card>
        ) : null}

        {result.state === 'missing' ? (
          <Card className="mt-6">
            <CardContent className="flex flex-col gap-2">
              <p className="text-card text-ink flex items-center gap-2">
                <XCircle className="text-muted size-5" aria-hidden="true" />
                No record for that code
              </p>
              <p className="text-small text-muted">
                We found nothing matching <span className="text-ink font-mono">{result.code}</span>.
                Check for typing mistakes, or ask the holder to confirm the code. Try{' '}
                <span className="font-mono">DSC-2026-HTML-0042</span> to see a successful result.
              </p>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </PublicPage>
  )
}

export function ContactPage() {
  const [sent, setSent] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const toast = useToast()

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    mode: 'onBlur',
  })

  async function onSubmit(values: ContactInput) {
    setFormError(null)
    try {
      await catalogueService.sendContactMessage(values)
      setSent(true)
      reset()
      toast.success('Message sent', 'A club leader will reply to your email address.')
    } catch (error) {
      if (ApiError.is(error) && error.fieldErrors) {
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          setError(field as keyof ContactInput, { message })
        }
      }
      setFormError(messageFor(error))
    }
  }

  return (
    <PublicPage
      title="Contact the club"
      lead="Questions about membership, courses or partnering with us on a project."
    >
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="max-w-[var(--width-form)]">
          {sent ? (
            <Alert tone="success" title="Message received" className="mb-6">
              <p>
                Thank you. A club leader will reply to the address you gave, usually within two
                working days.
              </p>
            </Alert>
          ) : null}

          <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {formError ? (
              <Alert tone="danger" live title="We could not send your message">
                {formError}
              </Alert>
            ) : null}

            <Input
              label="Your name"
              autoComplete="name"
              required
              {...register('name')}
              {...(errors.name?.message ? { error: errors.name.message } : {})}
            />

            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              required
              {...register('email')}
              {...(errors.email?.message ? { error: errors.email.message } : {})}
            />

            <Input
              label="Subject"
              required
              {...register('subject')}
              {...(errors.subject?.message ? { error: errors.subject.message } : {})}
            />

            <Field
              label="Message"
              required
              hint="Tell us what you need. The more specific, the faster we can help."
              {...(errors.message?.message ? { error: errors.message.message } : {})}
            >
              {(props) => <Textarea {...props} rows={6} {...register('message')} />}
            </Field>

            <Button type="submit" size="lg" loading={isSubmitting} loadingLabel="Sending">
              <Mail aria-hidden="true" />
              Send message
            </Button>
          </form>
        </div>

        <aside className="flex flex-col gap-4">
          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">Before you write</h2>
              <ul className="text-small text-muted flex flex-col gap-2">
                <li>
                  Applying to join? Use the{' '}
                  <Link to="/register" className="text-primary hover:underline">
                    membership form
                  </Link>{' '}
                  instead — it reaches the right people faster.
                </li>
                <li>
                  Checking a certificate? Use{' '}
                  <Link to="/verify" className="text-primary hover:underline">
                    certificate verification
                  </Link>
                  .
                </li>
                <li>
                  Wondering what we teach? The{' '}
                  <Link to="/paths" className="text-primary hover:underline">
                    learning paths
                  </Link>{' '}
                  answer most questions.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-2">
              <h2 className="text-card text-ink">Where we are</h2>
              <p className="text-small text-muted">
                {platform.institution}
                <br />
                Student-run. Meetings are held on campus and announced on this platform.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </PublicPage>
  )
}
