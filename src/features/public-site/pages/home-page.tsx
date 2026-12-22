import { Link } from 'react-router'
import {
  ArrowRight,
  BookOpen,
  Boxes,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  FlaskConical,
  GitBranch,
  GraduationCap,
  MapPin,
  Users,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { platform } from '@/config/platform'
import { CourseCard } from '@/features/catalogue/components/course-card'
import {
  useCourses,
  useEvents,
  usePaths,
  useProjects,
} from '@/features/catalogue/hooks/use-catalogue'
import { formatDateTime } from '@/lib/dates'
import { difficultyLabel } from '@/types/common'

const practiceSteps = [
  {
    icon: BookOpen,
    title: 'Read the lesson',
    body: 'Short, focused written lessons with runnable code — not an hour of video you cannot skim on mobile data.',
  },
  {
    icon: FlaskConical,
    title: 'Do the lab',
    body: 'Step-by-step practical work on your own machine, with expected results at each step and hints when you are stuck.',
  },
  {
    icon: ClipboardCheck,
    title: 'Submit for review',
    body: 'A real instructor reads your repository and comments against the rubric. Changes requested means changes, not a failing grade.',
  },
  {
    icon: GraduationCap,
    title: 'Build the project',
    body: 'Every path ends in a project a mentor reviews — the thing you put in front of an employer.',
  },
]

const faqs = [
  {
    question: 'Who can join the club?',
    answer:
      'Any registered student of the institute. You apply with your registration number and a club administrator reviews the request before your account is activated.',
  },
  {
    question: 'Do I need to know how to program already?',
    answer:
      'No. Both learning paths start from the beginning. If you already code, say so during onboarding and you can skip ahead once you pass the prerequisite assessments.',
  },
  {
    question: 'How much time does a path take?',
    answer:
      'The Software Development path is roughly 112 hours of study and practical work. Most members cover it over two semesters at four to six hours a week.',
  },
  {
    question: 'Is there a fee?',
    answer:
      'No. The club is student-run and the platform is free for members. You only need a device and some way to get online.',
  },
  {
    question: 'Will this work on my phone?',
    answer:
      'Yes. Lessons, quizzes and assignment submission are all built to work on a small Android screen and on limited data.',
  },
  {
    question: 'What do I get at the end?',
    answer:
      'A reviewed project in your portfolio, a record of everything you completed, and a club certificate. The certificate records club training; it is not an institutional qualification.',
  },
]

const curriculumPreview = [
  { title: 'The event loop', meta: 'Lesson · 16 min', done: true },
  { title: 'Promises', meta: 'Lesson · 26 min', done: true },
  {
    title: 'Lab 3: fetching real data',
    meta: 'Practical lab · 45 min',
    done: false,
    current: true,
  },
  { title: 'Module 3 quiz', meta: 'Quiz · 20 min · 70% to pass', done: false },
  { title: 'Create a student registration form', meta: 'Assignment · reviewed', done: false },
]

export function HomePage() {
  const paths = usePaths()
  const featured = useCourses({ sort: 'popular', pageSize: 3, page: 1 })
  const events = useEvents()
  const projects = useProjects()

  return (
    <>
      {/* Hero */}
      <section className="border-line bg-surface border-b">
        <div className="mx-auto grid w-full max-w-[var(--width-app)] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:px-8 lg:py-20">
          <div className="flex flex-col items-start gap-6">
            <Badge tone="accent" icon={<Users aria-hidden="true" />}>
              Student-run technology community
            </Badge>

            <h1 className="font-display text-ink text-[2.25rem] leading-[1.1] font-bold tracking-tight sm:text-[3rem] sm:leading-[1.08]">
              Learn to build software,
              <br />
              <span className="text-primary">properly.</span>
            </h1>

            <p className="text-muted max-w-xl text-[1.0625rem] leading-relaxed">
              {platform.name} trains members through structured learning paths, practical labs and
              real projects reviewed by instructors — not a folder of slides and a WhatsApp group.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg">
                <Link to="/register">
                  Join the club
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link to="/paths">See the learning paths</Link>
              </Button>
            </div>

            <ul className="text-small text-muted flex flex-col gap-2">
              {[
                'Two structured paths: software development and artificial intelligence',
                'Every assignment reviewed by a human against a published rubric',
                'Free for registered students of the institute',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2
                    className="text-success mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Illustrative curriculum preview, not a screenshot */}
          <div className="relative">
            <Card className="overflow-hidden">
              <div className="border-line bg-sunken flex items-center gap-2 border-b px-4 py-2.5">
                <span className="flex gap-1.5" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-[var(--color-control)]" />
                  <span className="size-2.5 rounded-full bg-[var(--color-control)]" />
                  <span className="size-2.5 rounded-full bg-[var(--color-control)]" />
                </span>
                <p className="text-caption text-subtle ml-1 font-mono">
                  software-development / module 3
                </p>
              </div>
              <CardContent className="flex flex-col gap-3 p-4">
                {curriculumPreview.map((item) => (
                  <div
                    key={item.title}
                    className={
                      item.current
                        ? 'border-primary/40 bg-primary-subtle flex items-center gap-3 rounded-md border px-3 py-2.5'
                        : 'border-line flex items-center gap-3 rounded-md border px-3 py-2.5'
                    }
                  >
                    {item.done ? (
                      <CheckCircle2 className="text-success size-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <span
                        className="size-4 shrink-0 rounded-full border-2 border-[var(--color-control)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="text-small text-ink block truncate font-medium">
                        {item.title}
                      </span>
                      <span className="text-caption text-subtle block truncate">{item.meta}</span>
                    </span>
                    {item.current ? <Badge tone="primary">Now</Badge> : null}
                  </div>
                ))}
              </CardContent>
            </Card>
            <p className="text-caption text-subtle mt-3 text-center">
              Illustration of a course module. Sample content.
            </p>
          </div>
        </div>
      </section>

      {/* Learning paths */}
      <section aria-labelledby="paths-heading" className="border-line border-b">
        <div className="mx-auto w-full max-w-[var(--width-app)] px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2">
            <h2 id="paths-heading" className="text-title text-ink">
              Two paths, in a deliberate order
            </h2>
            <p className="text-muted max-w-2xl">
              A path is a sequence, not a playlist. Each course unlocks when you have the skills the
              next one assumes, so you are never dropped into something you cannot follow.
            </p>
          </div>

          {paths.isPending ? (
            <div className="mt-8 grid gap-5 lg:grid-cols-2">
              <Skeleton className="h-80" />
              <Skeleton className="h-80" />
            </div>
          ) : paths.isError ? (
            <p className="text-small text-muted mt-8">
              The learning paths could not be loaded.{' '}
              <Link to="/paths" className="text-primary hover:underline">
                Open the paths page
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-8 grid gap-5 lg:grid-cols-2">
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
                          <div className="flex min-w-0 flex-col gap-1">
                            <h3 className="text-section text-ink">{path.title}</h3>
                            <p className="text-small text-muted">{path.summary}</p>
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

                        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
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
        </div>
      </section>

      {/* How practical learning works */}
      <section aria-labelledby="practice-heading" className="border-line bg-surface border-b">
        <div className="mx-auto w-full max-w-[var(--width-app)] px-4 py-14 sm:px-6 lg:px-8">
          <h2 id="practice-heading" className="text-title text-ink">
            How a module actually runs
          </h2>
          <p className="text-muted mt-2 max-w-2xl">
            Reading is the smallest part. Most of your time is spent building something and having
            it read by someone who will tell you what is wrong with it.
          </p>

          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {practiceSteps.map((step, index) => {
              const Icon = step.icon
              return (
                <li key={step.title} className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className="border-line bg-canvas text-primary flex size-9 items-center justify-center rounded-md border">
                      <Icon className="size-[1.125rem]" aria-hidden="true" />
                    </span>
                    <span className="text-caption text-subtle font-mono">Step {index + 1}</span>
                  </div>
                  <h3 className="text-card text-ink">{step.title}</h3>
                  <p className="text-small text-muted">{step.body}</p>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      {/* Featured courses */}
      <section aria-labelledby="courses-heading" className="border-line border-b">
        <div className="mx-auto w-full max-w-[var(--width-app)] px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="courses-heading" className="text-title text-ink">
                Start here
              </h2>
              <p className="text-muted mt-2">The courses most members begin with.</p>
            </div>
            <Button
              asChild
              variant="secondary"
              size="sm"
              className="hidden shrink-0 sm:inline-flex"
            >
              <Link to="/courses">All courses</Link>
            </Button>
          </div>

          {featured.isPending ? (
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((key) => (
                <Skeleton key={key} className="h-60" />
              ))}
            </div>
          ) : featured.isError ? (
            <p className="text-small text-muted mt-8">
              The catalogue could not be loaded.{' '}
              <Link to="/courses" className="text-primary hover:underline">
                Open the catalogue
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featured.data.data.map((course) => (
                <li key={course.id} className="flex">
                  <CourseCard course={course} />
                </li>
              ))}
            </ul>
          )}

          <Button asChild variant="secondary" size="md" className="mt-6 w-full sm:hidden">
            <Link to="/courses">All courses</Link>
          </Button>
        </div>
      </section>

      {/* Projects */}
      <section aria-labelledby="projects-heading" className="border-line bg-surface border-b">
        <div className="mx-auto w-full max-w-[var(--width-app)] px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="projects-heading" className="text-title text-ink">
                What members build
              </h2>
              <p className="text-muted mt-2 max-w-2xl">
                Projects come from problems on campus. Teams get a mentor, a repository and a
                milestone plan.
              </p>
            </div>
          </div>

          {projects.isPending ? (
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {[0, 1, 2].map((key) => (
                <Skeleton key={key} className="h-48" />
              ))}
            </div>
          ) : projects.isError ? (
            <p className="text-small text-muted mt-8">The project showcase could not be loaded.</p>
          ) : (
            <ul className="mt-8 grid gap-5 md:grid-cols-3">
              {projects.data.slice(0, 3).map((project) => (
                <li key={project.id}>
                  <Card className="h-full">
                    <CardContent className="flex h-full flex-col gap-3">
                      <h3 className="text-card text-ink">{project.title}</h3>
                      <p className="text-small text-muted flex-1">{project.summary}</p>
                      <ul className="flex flex-wrap gap-1.5">
                        {project.stack.map((tech) => (
                          <li key={tech}>
                            <Badge>{tech}</Badge>
                          </li>
                        ))}
                      </ul>
                      <p className="text-caption text-subtle flex items-center gap-1.5">
                        <GitBranch className="size-3.5" aria-hidden="true" />
                        Repository shared on completion
                      </p>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          )}

          <p className="text-caption text-subtle mt-4">
            Sample projects shown for demonstration while the club builds its public showcase.
          </p>
        </div>
      </section>

      {/* Events */}
      <section aria-labelledby="events-heading" className="border-line border-b">
        <div className="mx-auto w-full max-w-[var(--width-app)] px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <h2 id="events-heading" className="text-title text-ink">
              Coming up
            </h2>
            <Button asChild variant="link" size="sm" className="shrink-0 px-0">
              <Link to="/events">
                All events
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>

          {events.isPending ? (
            <div className="mt-6 flex flex-col gap-3">
              {[0, 1, 2].map((key) => (
                <Skeleton key={key} className="h-20" />
              ))}
            </div>
          ) : events.isError ? (
            <p className="text-small text-muted mt-6">Upcoming events could not be loaded.</p>
          ) : (
            <ul className="border-line bg-surface mt-6 divide-y divide-[var(--color-line)] rounded-lg border">
              {events.data.slice(0, 3).map((event) => (
                <li
                  key={event.id}
                  className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <Badge tone="accent">{event.kind}</Badge>
                    </div>
                    <p className="text-card text-ink truncate">{event.title}</p>
                  </div>
                  <dl className="text-small text-muted flex shrink-0 flex-col gap-1 sm:items-end">
                    <div className="flex items-center gap-1.5">
                      <CalendarDays className="text-subtle size-4" aria-hidden="true" />
                      <dt className="sr-only">Date</dt>
                      <dd>{formatDateTime(event.startsAt)}</dd>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="text-subtle size-4" aria-hidden="true" />
                      <dt className="sr-only">Location</dt>
                      <dd>{event.location}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          )}

          <p className="text-caption text-subtle mt-3">
            Times shown in {platform.timezone.replace('_', ' ')}. Sample schedule.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="bg-surface">
        <div className="mx-auto w-full max-w-[var(--width-app)] px-4 py-14 sm:px-6 lg:px-8">
          <h2 id="faq-heading" className="text-title text-ink">
            Questions members ask
          </h2>

          <dl className="mt-8 grid gap-x-10 gap-y-6 lg:grid-cols-2">
            {faqs.map((faq) => (
              <div key={faq.question} className="flex flex-col gap-1.5">
                <dt className="text-card text-ink">{faq.question}</dt>
                <dd className="text-small text-muted">{faq.answer}</dd>
              </div>
            ))}
          </dl>

          <div className="border-line bg-canvas mt-10 flex flex-col items-start gap-4 rounded-lg border p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-section text-ink">Ready to start?</p>
              <p className="text-small text-muted mt-1">
                Apply with your registration number. An administrator reviews new members.
              </p>
            </div>
            <Button asChild size="lg" className="shrink-0">
              <Link to="/register">
                Join the club
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
