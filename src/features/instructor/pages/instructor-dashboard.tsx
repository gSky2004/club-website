import { Link } from 'react-router'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Clock,
  FileText,
  FlaskConical,
  Paperclip,
  Plus,
  RotateCcw,
  Users,
} from 'lucide-react'

import { PageHeader, SectionHeader } from '@/components/shared/page-header'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { reviewQueue } from '@/mocks/preview'

const kindIcon = {
  Assignment: Paperclip,
  Quiz: FileText,
  Lab: FlaskConical,
  Challenge: ClipboardCheck,
} as const

const stateBadge = {
  'awaiting-review': { tone: 'warning' as const, label: 'Awaiting review', icon: Clock },
  resubmission: { tone: 'primary' as const, label: 'Resubmission', icon: RotateCcw },
  late: { tone: 'danger' as const, label: 'Late', icon: AlertTriangle },
}

const courses = [
  {
    slug: 'html-css-fundamentals',
    title: 'HTML and CSS Fundamentals',
    students: 86,
    published: true,
    avgCompletion: 71,
    pending: 5,
  },
  {
    slug: 'javascript-programming',
    title: 'JavaScript Programming',
    students: 74,
    published: true,
    avgCompletion: 48,
    pending: 9,
  },
  {
    slug: 'react-development',
    title: 'React Development',
    students: 0,
    published: false,
    avgCompletion: 0,
    pending: 0,
  },
]

const needHelp = [
  {
    name: 'Said Mbwana',
    reason: 'Failed the module 2 quiz twice, no attempt since',
    course: 'JavaScript Programming',
  },
  {
    name: 'Grace Mollel',
    reason: 'No activity for 16 days, 3 items from completion',
    course: 'HTML and CSS Fundamentals',
  },
  {
    name: 'Emanuel Chuwa',
    reason: 'Two assignments overdue',
    course: 'JavaScript Programming',
  },
]

export function InstructorDashboard() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Teaching"
        description="Work waiting on you, and how your courses are running."
        actions={
          <Button asChild>
            <Link to="/teach/courses/new">
              <Plus aria-hidden="true" />
              New course
            </Link>
          </Button>
        }
      />

      {/* Operational signals — counts that lead somewhere, not vanity metrics */}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Awaiting review',
            value: 14,
            hint: '4 over 48 hours',
            tone: 'warning' as const,
            to: '/teach/review',
          },
          {
            label: 'Enrolled students',
            value: 160,
            hint: 'across 2 published courses',
            tone: 'neutral' as const,
            to: '/teach/students',
          },
          {
            label: 'Need attention',
            value: 3,
            hint: 'inactive or failing',
            tone: 'danger' as const,
            to: '/teach/students',
          },
          {
            label: 'Draft courses',
            value: 1,
            hint: 'React Development',
            tone: 'neutral' as const,
            to: '/teach/courses',
          },
        ].map((stat) => (
          <li key={stat.label}>
            <Link
              to={stat.to}
              className="border-line bg-surface hover:bg-sunken/60 flex h-full flex-col gap-1 rounded-lg border p-4 transition-colors"
            >
              <span className="text-caption text-subtle font-semibold tracking-wide uppercase">
                {stat.label}
              </span>
              <span className="flex items-baseline gap-2">
                <span className="text-title text-ink tabular-nums">{stat.value}</span>
                {stat.tone !== 'neutral' && (
                  <Badge tone={stat.tone}>{stat.tone === 'danger' ? 'Action' : 'Queue'}</Badge>
                )}
              </span>
              <span className="text-caption text-subtle">{stat.hint}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="queue-heading" className="min-w-0">
        <SectionHeader
          id="queue-heading"
          title="Review queue"
          description="Oldest first. Resubmissions keep their earlier versions."
          action={
            <Button asChild variant="secondary" size="sm">
              <Link to="/teach/review">Open queue</Link>
            </Button>
          }
        />

        {/* Table on desktop, stacked rows on mobile — never a horizontally scrolling page */}
        <Card className="overflow-hidden">
          <div className="hidden sm:block">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Student</TableHeader>
                  <TableHeader>Submission</TableHeader>
                  <TableHeader>Course</TableHeader>
                  <TableHeader>Submitted</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader>
                    <span className="sr-only">Action</span>
                  </TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {reviewQueue.map((item) => {
                  const Icon = kindIcon[item.kind]
                  const badge = stateBadge[item.state]
                  const BadgeIcon = badge.icon

                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <span className="flex items-center gap-2.5">
                          <Avatar name={item.student} size="sm" />
                          <span className="truncate font-medium">{item.student}</span>
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-2">
                          <Icon className="text-subtle size-4 shrink-0" aria-hidden="true" />
                          <span className="truncate">{item.item}</span>
                        </span>
                      </TableCell>
                      <TableCell className="text-muted">{item.course}</TableCell>
                      <TableCell className="text-muted whitespace-nowrap">
                        {item.submitted}
                      </TableCell>
                      <TableCell>
                        <Badge tone={badge.tone} icon={<BadgeIcon aria-hidden="true" />}>
                          {badge.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="secondary" size="sm">
                          <Link to={`/teach/review/${item.id}`}>
                            Review
                            <span className="sr-only">
                              {' '}
                              {item.item} by {item.student}
                            </span>
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <ul className="divide-y divide-[var(--color-line)] sm:hidden">
            {reviewQueue.map((item) => {
              const badge = stateBadge[item.state]
              const BadgeIcon = badge.icon
              return (
                <li key={item.id} className="flex flex-col gap-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <Avatar name={item.student} size="sm" />
                      <span className="text-small text-ink truncate font-medium">
                        {item.student}
                      </span>
                    </span>
                    <Badge tone={badge.tone} icon={<BadgeIcon aria-hidden="true" />}>
                      {badge.label}
                    </Badge>
                  </div>
                  <p className="text-small text-ink">{item.item}</p>
                  <p className="text-caption text-subtle">
                    {item.course} · {item.submitted}
                  </p>
                  <Button asChild variant="secondary" size="sm" className="mt-1">
                    <Link to={`/teach/review/${item.id}`}>Review submission</Link>
                  </Button>
                </li>
              )
            })}
          </ul>
        </Card>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="courses-heading">
          <SectionHeader id="courses-heading" title="My courses" />
          <ul className="flex flex-col gap-4">
            {courses.map((course) => (
              <li key={course.slug}>
                <Card>
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-card text-ink truncate">{course.title}</h3>
                        <p className="text-caption text-subtle mt-0.5 flex items-center gap-1.5">
                          <Users className="size-3.5" aria-hidden="true" />
                          {course.students} enrolled
                          {course.pending > 0 ? ` · ${course.pending} to review` : ''}
                        </p>
                      </div>
                      <Badge tone={course.published ? 'success' : 'neutral'}>
                        {course.published ? 'Published' : 'Draft'}
                      </Badge>
                    </div>

                    {course.published ? (
                      <Progress
                        value={course.avgCompletion}
                        label={`Average completion for ${course.title}`}
                        detail="Average student completion"
                      />
                    ) : (
                      <p className="text-small text-muted">
                        Not visible to students. Validation runs before publishing.
                      </p>
                    )}

                    <div className="flex gap-2">
                      <Button asChild variant="secondary" size="sm">
                        <Link to={`/teach/courses/${course.slug}`}>
                          <BookOpen aria-hidden="true" />
                          Edit content
                        </Link>
                      </Button>
                      <Button asChild variant="ghost" size="sm">
                        <Link to={`/teach/courses/${course.slug}/preview`}>Student preview</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="attention-heading">
          <SectionHeader
            id="attention-heading"
            title="Students who need help"
            description="Flagged from activity, not guesswork."
          />
          <Card>
            <ul className="divide-y divide-[var(--color-line)]">
              {needHelp.map((student) => (
                <li key={student.name} className="flex items-start gap-3 p-4">
                  <Avatar name={student.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-small text-ink truncate font-medium">{student.name}</p>
                    <p className="text-caption text-muted">{student.reason}</p>
                    <p className="text-caption text-subtle mt-0.5">{student.course}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-line border-t px-5 py-3">
              <Button asChild variant="link" size="sm" className="px-0">
                <Link to="/teach/students">
                  All students
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Card>
        </section>
      </div>
    </div>
  )
}
