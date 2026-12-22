import { Link } from 'react-router'
import { ArrowRight, BookOpen, ClipboardCheck, FlaskConical, GraduationCap } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { PublicPage } from '@/features/public-site/components/page-shell'
import { platform } from '@/config/platform'

const steps = [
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

export function AboutPage() {
  return (
    <PublicPage
      title={`About ${platform.name}`}
      lead="A student-run technology community at Dar es Salaam Institute of Technology."
    >
      <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="flex min-w-0 flex-col gap-8">
          <section className="flex flex-col gap-3">
            <h2 className="text-section text-ink">Why the club exists</h2>
            <p className="text-muted max-w-prose leading-relaxed">
              Students arrive wanting to build software and find that the gap between a lecture and
              a working application is wide. Training happened in person, material lived in
              scattered folders, and nobody could see who was struggling until it was too late to
              help.
            </p>
            <p className="text-muted max-w-prose leading-relaxed">
              The club exists to close that gap with structure: a sequence of courses that build on
              each other, practical work at every step, and a person who reads what you submit and
              tells you what is wrong with it.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-section text-ink">How a module runs</h2>
            <ol className="grid gap-5 sm:grid-cols-2">
              {steps.map((step, index) => {
                const Icon = step.icon
                return (
                  <li key={step.title} className="flex flex-col gap-2">
                    <div className="flex items-center gap-3">
                      <span className="border-line bg-surface text-primary flex size-9 items-center justify-center rounded-md border">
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
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-section text-ink">What we ask of members</h2>
            <ul className="text-muted flex list-inside list-disc flex-col gap-2">
              <li>
                Submit your own work. Learning from someone else's code is fine; passing it off as
                yours is not.
              </li>
              <li>
                Four to six hours a week. Less than that and a path takes longer than a degree.
              </li>
              <li>
                Ask when you are stuck, early. Nobody here expects you to know things you have not
                been taught.
              </li>
              <li>
                Help the member behind you. Explaining something is how you find out whether you
                understand it.
              </li>
            </ul>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-section text-ink">What we do not claim</h2>
            <p className="text-muted max-w-prose leading-relaxed">
              The club is run by students. Our certificates record club training and are not an
              institutional qualification. We have no corporate partnerships to advertise and no
              accreditation to point at. What we have is a curriculum, instructors who review work,
              and projects members have actually finished.
            </p>
          </section>
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">Who can join</h2>
              <p className="text-small text-muted">
                Any registered student of the institute. You apply with your registration number and
                an administrator confirms it before your account is activated.
              </p>
              <Button asChild size="sm">
                <Link to="/register">
                  Apply for membership
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">The two paths</h2>
              <p className="text-small text-muted">
                Software Development covers web and backend engineering. Artificial Intelligence
                covers Python, the ideas behind AI, and learning from data.
              </p>
              <Button asChild variant="secondary" size="sm">
                <Link to="/paths">See both paths</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-card text-ink">Cost</h2>
              <p className="text-small text-muted">
                Free. You need a device and some way to get online. Lessons are written so they are
                readable on a phone and light on data.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </PublicPage>
  )
}
