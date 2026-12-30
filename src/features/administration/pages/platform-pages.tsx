import { useState } from 'react'
import { Link } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  BookOpen,
  Download,
  GraduationCap,
  Megaphone,
  Route as RouteIcon,
  ScrollText,
  Trash2,
} from 'lucide-react'

import { EmptyState, ErrorState } from '@/components/feedback/states'
import { PageHeader, SectionHeader } from '@/components/shared/page-header'
import { Alert } from '@/components/ui/alert'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useToast } from '@/components/ui/toast-context'
import {
  useActivityLog,
  useAdminAnnouncements,
  useAdminCourses,
  useAdminPaths,
  useAdministrators,
  useAssignInstructor,
  useDeleteAnnouncement,
  usePlatformAnalytics,
  usePlatformSettings,
  usePublishGlobalAnnouncement,
  useReport,
  useSaveSettings,
  useSetCoursePublication,
  useSetPathCourses,
} from '@/features/administration/hooks/use-administration'
import { formatDateTime, formatRelative } from '@/lib/dates'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import {
  activityActionLabel,
  reportLabel,
  type ActivityAction,
  type PlatformSettings,
  type ReportKind,
} from '@/types/administration'
import { roleLabel } from '@/types/user'

// --- Courses ------------------------------------------------------------------------

export function AdminCoursesPage() {
  const courses = useAdminCourses()
  const assign = useAssignInstructor()
  const publication = useSetCoursePublication()
  const queryClient = useQueryClient()
  const toast = useToast()

  if (courses.isPending) return <Skeleton className="h-64" />

  if (courses.isError) {
    return (
      <ErrorState
        title="We could not load the catalogue"
        description={messageFor(courses.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.administration.courses })
        }}
      />
    )
  }

  const { courses: rows, instructors } = courses.data

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Courses"
        description="Every course, who teaches it, and whether students can see it."
      />

      <Card className="overflow-hidden">
        <Table>
          <TableHead>
            <TableRow>
              <TableHeader>Course</TableHeader>
              <TableHeader>Instructor</TableHeader>
              <TableHeader>Enrolled</TableHeader>
              <TableHeader>Status</TableHeader>
              <TableHeader>
                <span className="sr-only">Actions</span>
              </TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((course) => (
              <TableRow key={course.slug}>
                <TableCell>
                  <Link
                    to={`/app/catalogue/${course.slug}`}
                    className="hover:text-primary font-medium"
                  >
                    {course.title}
                  </Link>
                  <span className="text-caption text-subtle block">
                    {course.category} · {course.moduleCount} modules, {course.itemCount} items
                  </span>
                </TableCell>
                <TableCell>
                  <Field label={`Instructor for ${course.title}`} hideLabel>
                    {(props) => (
                      <Select
                        {...props}
                        value={course.instructorId}
                        onChange={(event) =>
                          assign.mutate(
                            { slug: course.slug, instructorId: event.target.value },
                            {
                              onSuccess: () =>
                                toast.success('Instructor assigned', 'They have been notified.'),
                              onError: (error) =>
                                toast.error('That did not work', messageFor(error)),
                            },
                          )
                        }
                      >
                        {instructors.map((instructor) => (
                          <option key={instructor.userId} value={instructor.userId}>
                            {instructor.fullName} ({instructor.courses})
                          </option>
                        ))}
                      </Select>
                    )}
                  </Field>
                </TableCell>
                <TableCell className="text-muted tabular-nums">{course.enrolledCount}</TableCell>
                <TableCell>
                  <Badge tone={course.status === 'published' ? 'success' : 'neutral'}>
                    {course.status === 'published' ? 'Published' : 'Draft'}
                  </Badge>
                  {course.status === 'draft' && course.publishBlockers.length > 0 ? (
                    <span
                      className="text-caption text-warning mt-1 block"
                      title={course.publishBlockers.join(' ')}
                    >
                      {course.publishBlockers.length} to finish first
                    </span>
                  ) : null}
                </TableCell>
                <TableCell>
                  <span className="flex justify-end">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={course.status === 'draft' && course.publishBlockers.length > 0}
                      loading={publication.isPending}
                      onClick={() =>
                        publication.mutate(
                          { slug: course.slug, published: course.status !== 'published' },
                          {
                            onSuccess: (result) =>
                              toast.success(
                                result.status === 'published'
                                  ? 'Course published'
                                  : 'Course moved to draft',
                              ),
                            onError: (error) => toast.error('That did not work', messageFor(error)),
                          },
                        )
                      }
                    >
                      {course.status === 'published' ? 'Withdraw' : 'Publish'}
                    </Button>
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}

// --- Learning paths ---------------------------------------------------------------

export function AdminPathsPage() {
  const paths = useAdminPaths()
  const save = useSetPathCourses()
  const queryClient = useQueryClient()
  const toast = useToast()
  const [drafts, setDrafts] = useState<Record<string, string[]>>({})

  if (paths.isPending) return <Skeleton className="h-64" />

  if (paths.isError) {
    return (
      <ErrorState
        title="We could not load the learning paths"
        description={messageFor(paths.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.administration.paths })
        }}
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Learning paths"
        description="The order a path teaches its courses in, and whether each one is published."
      />

      {paths.data.paths.map((path) => {
        const selected = drafts[path.slug] ?? path.courseSlugs
        const dirty = drafts[path.slug] !== undefined

        return (
          <section key={path.slug} aria-labelledby={`path-${path.slug}`}>
            <SectionHeader
              id={`path-${path.slug}`}
              title={path.title}
              description={`${path.courseSlugs.length} courses · ${path.enrolledCount} members following it`}
            />
            <Card>
              <CardContent className="flex flex-col gap-3">
                {path.missingCourses.length > 0 ? (
                  <Alert tone="warning" title="This path points at unpublished courses">
                    <span className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      {path.missingCourses.join(', ')} — a learner following the path would reach a
                      course they cannot open.
                    </span>
                  </Alert>
                ) : null}

                <div className="grid gap-1 sm:grid-cols-2">
                  {paths.data.courses.map((course) => (
                    <Checkbox
                      key={course.slug}
                      label={course.title}
                      checked={selected.includes(course.slug)}
                      onChange={(event) =>
                        setDrafts({
                          ...drafts,
                          [path.slug]: event.target.checked
                            ? [...selected, course.slug]
                            : selected.filter((slug) => slug !== course.slug),
                        })
                      }
                    />
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    disabled={!dirty}
                    loading={save.isPending}
                    onClick={() =>
                      save.mutate(
                        { slug: path.slug, courseSlugs: selected },
                        {
                          onSuccess: () => {
                            const next = { ...drafts }
                            delete next[path.slug]
                            setDrafts(next)
                            toast.success('Path updated')
                          },
                          onError: (error) => toast.error('That did not work', messageFor(error)),
                        },
                      )
                    }
                  >
                    Save path
                  </Button>
                  {dirty ? <p className="text-caption text-warning">Unsaved changes</p> : null}
                </div>
              </CardContent>
            </Card>
          </section>
        )
      })}
    </div>
  )
}

// --- Instructors -----------------------------------------------------------------

export function AdminInstructorsPage() {
  const courses = useAdminCourses()
  const queryClient = useQueryClient()

  if (courses.isPending) return <Skeleton className="h-64" />

  if (courses.isError) {
    return (
      <ErrorState
        title="We could not load the instructors"
        description={messageFor(courses.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.administration.courses })
        }}
      />
    )
  }

  const { instructors, courses: rows } = courses.data

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Instructors"
        description="Who teaches what. Grant the instructor role from a member's page."
      />

      {instructors.length === 0 ? (
        <EmptyState
          icon={<GraduationCap aria-hidden="true" />}
          title="No instructors yet"
          description="Open a member and grant them the instructor role."
          action={
            <Button asChild size="sm">
              <Link to="/admin/members">Open members</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {instructors.map((instructor) => {
            const taught = rows.filter((course) => course.instructorId === instructor.userId)
            return (
              <li key={instructor.userId}>
                <Card className="h-full">
                  <CardContent className="flex h-full flex-col gap-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={instructor.fullName} />
                      <div className="min-w-0">
                        <Link
                          to={`/admin/members/${instructor.userId}`}
                          className="text-card text-ink hover:text-primary block truncate"
                        >
                          {instructor.fullName}
                        </Link>
                        <p className="text-caption text-subtle">
                          {taught.length} {taught.length === 1 ? 'course' : 'courses'}
                        </p>
                      </div>
                    </div>

                    {taught.length === 0 ? (
                      <p className="text-small text-muted">No courses assigned.</p>
                    ) : (
                      <ul className="flex flex-col gap-1.5">
                        {taught.map((course) => (
                          <li key={course.slug} className="flex items-center gap-2">
                            <BookOpen className="text-subtle size-4 shrink-0" aria-hidden="true" />
                            <span className="text-small text-muted min-w-0 flex-1 truncate">
                              {course.title}
                            </span>
                            <Badge tone={course.status === 'published' ? 'success' : 'neutral'}>
                              {course.status === 'published' ? 'Published' : 'Draft'}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

// --- Announcements -------------------------------------------------------------------

export function AdminAnnouncementsPage() {
  const announcements = useAdminAnnouncements()
  const publish = usePublishGlobalAnnouncement()
  const remove = useDeleteAnnouncement()
  const queryClient = useQueryClient()
  const toast = useToast()

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Announcements"
        description="Club-wide notices, and the course notices instructors have posted."
        actions={
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Megaphone aria-hidden="true" />
                New announcement
              </Button>
            </DialogTrigger>
            <DialogContent
              title="Announce to the whole club"
              description="Every active member is notified."
              footer={
                <>
                  <DialogClose asChild>
                    <Button variant="secondary">Cancel</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button
                      loading={publish.isPending}
                      onClick={() =>
                        publish.mutate(
                          { title, body },
                          {
                            onSuccess: () => {
                              setTitle('')
                              setBody('')
                              toast.success('Announcement published')
                            },
                            onError: (error) => toast.error('That did not post', messageFor(error)),
                          },
                        )
                      }
                    >
                      Publish
                    </Button>
                  </DialogClose>
                </>
              }
            >
              <div className="flex flex-col gap-4">
                <Input
                  label="Title"
                  required
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
                <Field label="Message" required>
                  {(props) => (
                    <Textarea
                      {...props}
                      rows={5}
                      value={body}
                      onChange={(event) => setBody(event.target.value)}
                    />
                  )}
                </Field>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      {announcements.isPending ? (
        <Skeleton className="h-48" />
      ) : announcements.isError ? (
        <ErrorState
          title="We could not load the announcements"
          description={messageFor(announcements.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({
              queryKey: queryKeys.administration.announcements,
            })
          }}
        />
      ) : announcements.data.length === 0 ? (
        <EmptyState
          icon={<Megaphone aria-hidden="true" />}
          title="Nothing announced yet"
          description="Use announcements for events, deadline changes and anything the whole club needs."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {announcements.data.map((announcement) => (
            <li key={announcement.id}>
              <Card>
                <CardContent className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-card text-ink">{announcement.title}</h2>
                      <p className="text-caption text-subtle">
                        {announcement.authorName} · {formatDateTime(announcement.publishedAt)} ·
                        reached {announcement.reach}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge tone={announcement.scope === 'global' ? 'primary' : 'neutral'}>
                        {announcement.scope === 'global'
                          ? 'Whole club'
                          : (announcement.courseTitle ?? 'Course')}
                      </Badge>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Delete ${announcement.title}`}
                          >
                            <Trash2 aria-hidden="true" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent
                          title={`Delete "${announcement.title}"?`}
                          description="It disappears from the announcement list. Notifications already sent are not recalled."
                          footer={
                            <>
                              <DialogClose asChild>
                                <Button variant="secondary">Keep it</Button>
                              </DialogClose>
                              <DialogClose asChild>
                                <Button
                                  variant="danger"
                                  onClick={() =>
                                    remove.mutate(announcement.id, {
                                      onSuccess: () => toast.success('Announcement deleted'),
                                      onError: (error) =>
                                        toast.error('That did not work', messageFor(error)),
                                    })
                                  }
                                >
                                  Delete
                                </Button>
                              </DialogClose>
                            </>
                          }
                        />
                      </Dialog>
                    </div>
                  </div>
                  <p className="text-small text-muted whitespace-pre-wrap">{announcement.body}</p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// --- Reports -------------------------------------------------------------------------

/** Turns a table into CSV in the browser. Quoting is the part people forget. */
function toCsv(columns: string[], rows: Array<Array<string | number>>): string {
  const escape = (value: string | number) => {
    const text = String(value)
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  return [columns.map(escape).join(','), ...rows.map((row) => row.map(escape).join(','))].join('\n')
}

export function AdminReportsPage() {
  const [kind, setKind] = useState<ReportKind>('membership')
  const report = useReport(kind)
  const queryClient = useQueryClient()
  const toast = useToast()

  function download() {
    if (!report.data) return
    const csv = toCsv(report.data.columns, report.data.rows)
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${kind}-report.csv`
    link.click()
    URL.revokeObjectURL(url)
    toast.success('Report downloaded', `${report.data.rows.length} rows as CSV.`)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Reports"
        description="Generated from the records at the moment you ask for them."
        actions={
          <Button onClick={download} disabled={!report.data || report.data.rows.length === 0}>
            <Download aria-hidden="true" />
            Export CSV
          </Button>
        }
      />

      <Card>
        <CardContent className="sm:max-w-sm">
          <Field label="Report">
            {(props) => (
              <Select
                {...props}
                value={kind}
                onChange={(event) => setKind(event.target.value as ReportKind)}
              >
                {(Object.keys(reportLabel) as ReportKind[]).map((value) => (
                  <option key={value} value={value}>
                    {reportLabel[value]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </CardContent>
      </Card>

      {report.isPending ? (
        <Skeleton className="h-64" />
      ) : report.isError ? (
        <ErrorState
          title="We could not generate that report"
          description={messageFor(report.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.administration.report(kind) })
          }}
        />
      ) : (
        <section aria-labelledby="report-heading">
          <SectionHeader
            id="report-heading"
            title={report.data.title}
            description={report.data.description}
          />
          <Alert tone="info" title={report.data.summary}>
            Generated {formatDateTime(report.data.generatedAt)}.
          </Alert>
          <Card className="mt-4 overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHead>
                  <TableRow>
                    {report.data.columns.map((column) => (
                      <TableHeader key={column}>{column}</TableHeader>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {report.data.rows.slice(0, 50).map((row, index) => (
                    <TableRow key={index}>
                      {row.map((cell, cellIndex) => (
                        <TableCell key={cellIndex} className="text-muted whitespace-nowrap">
                          {cell}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {report.data.rows.length > 50 ? (
              <p className="text-caption text-subtle border-line border-t px-4 py-3">
                Showing the first 50 of {report.data.rows.length} rows. The CSV holds all of them.
              </p>
            ) : null}
          </Card>
        </section>
      )}
    </div>
  )
}

// --- Analytics -----------------------------------------------------------------------

export function AdminAnalyticsPage() {
  const analytics = usePlatformAnalytics()
  const queryClient = useQueryClient()

  if (analytics.isPending) return <Skeleton className="h-64" />

  if (analytics.isError) {
    return (
      <ErrorState
        title="We could not load the analytics"
        description={messageFor(analytics.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.administration.analytics })
        }}
      />
    )
  }

  const data = analytics.data

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Platform analytics"
        description="Counted from membership, learning and assessment records."
      />

      <section aria-labelledby="members-heading">
        <SectionHeader id="members-heading" title="Membership" />
        <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { label: 'Total', value: data.members.total },
            { label: 'Active', value: data.members.active },
            { label: 'Pending', value: data.members.pending },
            { label: 'Suspended', value: data.members.suspended },
            { label: 'Rejected', value: data.members.rejected },
          ].map((item) => (
            <li
              key={item.label}
              className="border-line bg-surface flex flex-col gap-1 rounded-lg border p-4"
            >
              <span className="text-caption text-subtle font-semibold tracking-wide uppercase">
                {item.label}
              </span>
              <span className="text-title text-ink tabular-nums">{item.value}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="learning-heading">
          <SectionHeader id="learning-heading" title="Learning" />
          <Card>
            <CardContent>
              <dl className="grid gap-3 sm:grid-cols-2">
                {[
                  ['Enrolments', data.learning.enrolments],
                  ['Items completed', data.learning.completions],
                  ['Average course progress', `${data.learning.averageCourseProgress}%`],
                  ['Published courses', data.learning.coursesPublished],
                ].map(([term, value]) => (
                  <div key={term}>
                    <dt className="text-caption text-subtle">{term}</dt>
                    <dd className="text-card text-ink tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        </section>

        <section aria-labelledby="assessment-heading">
          <SectionHeader id="assessment-heading" title="Assessment" />
          <Card>
            <CardContent>
              <dl className="grid gap-3 sm:grid-cols-2">
                {[
                  ['Quiz attempts', data.assessment.attempts],
                  ['Pass rate', `${data.assessment.passRate}%`],
                  ['Submissions', data.assessment.submissions],
                  ['Awaiting review', data.assessment.awaitingReview],
                  [
                    'Average marking turnaround',
                    data.assessment.averageTurnaroundDays === null
                      ? '—'
                      : `${data.assessment.averageTurnaroundDays} days`,
                  ],
                ].map(([term, value]) => (
                  <div key={term}>
                    <dt className="text-caption text-subtle">{term}</dt>
                    <dd className="text-card text-ink tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        </section>
      </div>

      <section aria-labelledby="programme-heading">
        <SectionHeader
          id="programme-heading"
          title="By programme"
          description="Where the club's members are studying, and how far they have got."
        />
        <Card>
          <ul className="divide-y divide-[var(--color-line)]">
            {data.byProgramme.map((row) => (
              <li key={row.programme} className="flex flex-col gap-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-small text-ink font-medium">{row.programme}</p>
                  <span className="text-caption text-subtle">
                    {row.members} {row.members === 1 ? 'member' : 'members'}
                  </span>
                </div>
                <Progress
                  value={row.averageProgress}
                  label={`Average progress in ${row.programme}`}
                  size="sm"
                />
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </div>
  )
}

// --- Activity log --------------------------------------------------------------------

export function AdminActivityPage() {
  const [action, setAction] = useState<ActivityAction | ''>('')
  const [actorId, setActorId] = useState('')
  const [search, setSearch] = useState('')

  const query = {
    ...(action ? { action } : {}),
    ...(actorId ? { actorId } : {}),
    ...(search ? { q: search } : {}),
  }
  const log = useActivityLog(query)
  const queryClient = useQueryClient()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Activity log"
        description="Who did what. Membership, roles, publication and marking are all recorded."
      />

      <Card>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Search the log"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Field label="Action">
            {(props) => (
              <Select
                {...props}
                value={action}
                onChange={(event) => setAction(event.target.value as ActivityAction | '')}
              >
                <option value="">Any action</option>
                {(Object.keys(activityActionLabel) as ActivityAction[]).map((value) => (
                  <option key={value} value={value}>
                    {activityActionLabel[value]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Person">
            {(props) => (
              <Select
                {...props}
                value={actorId}
                onChange={(event) => setActorId(event.target.value)}
              >
                <option value="">Anyone</option>
                {(log.data?.actors ?? []).map((actor) => (
                  <option key={actor.id} value={actor.id}>
                    {actor.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </CardContent>
      </Card>

      {log.isPending ? (
        <Skeleton className="h-64" />
      ) : log.isError ? (
        <ErrorState
          title="We could not load the activity log"
          description={messageFor(log.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.administration.all })
          }}
        />
      ) : log.data.entries.length === 0 ? (
        <EmptyState
          icon={<ScrollText aria-hidden="true" />}
          title="Nothing matches"
          description="Clear the filters to see the whole log."
        />
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-[var(--color-line)]">
            {log.data.entries.map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <Badge>{activityActionLabel[entry.action]}</Badge>
                <p className="text-small text-muted min-w-0 flex-1">{entry.summary}</p>
                <span
                  className="text-caption text-subtle shrink-0"
                  title={formatDateTime(entry.at)}
                >
                  {formatRelative(entry.at)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}

// --- Settings -------------------------------------------------------------------------

export function AdminSettingsPage() {
  const settings = usePlatformSettings()
  const save = useSaveSettings()
  const administrators = useAdministrators()
  const queryClient = useQueryClient()
  const toast = useToast()
  const [draft, setDraft] = useState<PlatformSettings | null>(null)

  if (settings.isPending) return <Skeleton className="h-64" />

  if (settings.isError) {
    return (
      <ErrorState
        title="We could not load the settings"
        description={messageFor(settings.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.administration.settings })
        }}
      />
    )
  }

  const values = draft ?? settings.data

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Platform settings"
        description="The club's name, how people join, and when a member counts as inactive."
      />

      <section aria-labelledby="identity-heading">
        <SectionHeader
          id="identity-heading"
          title="Identity"
          description="Used by administration and reporting. The wordmark and page title still read the compiled name (B-618)."
        />
        <Card>
          <CardContent>
            <form
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault()
                save.mutate(values, {
                  onSuccess: () => {
                    setDraft(null)
                    toast.success('Settings saved')
                  },
                  onError: (error) => toast.error('That did not save', messageFor(error)),
                })
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Platform name"
                  required
                  value={values.platformName}
                  onChange={(event) => setDraft({ ...values, platformName: event.target.value })}
                />
                <Input
                  label="Institution"
                  value={values.institution}
                  onChange={(event) => setDraft({ ...values, institution: event.target.value })}
                />
              </div>
              <Input
                label="Tagline"
                value={values.tagline}
                onChange={(event) => setDraft({ ...values, tagline: event.target.value })}
              />
              <Input
                label="Support email"
                type="email"
                required
                value={values.supportEmail}
                onChange={(event) => setDraft({ ...values, supportEmail: event.target.value })}
              />

              <Checkbox
                label="Registration is open"
                description="Closing it refuses new applications; sign-in keeps working."
                checked={values.registrationOpen}
                onChange={(event) =>
                  setDraft({ ...values, registrationOpen: event.target.checked })
                }
              />
              <Checkbox
                label="New members need approval"
                description="Off means a registration becomes active immediately."
                checked={values.requireApproval}
                onChange={(event) => setDraft({ ...values, requireApproval: event.target.checked })}
              />

              <Input
                label="Days of silence before a member is flagged"
                type="number"
                min={7}
                max={120}
                value={values.inactivityDays}
                hint="Between 7 and 120. Used by the dashboards and the monitoring rules."
                onChange={(event) =>
                  setDraft({ ...values, inactivityDays: Number(event.target.value) })
                }
              />

              <div className="flex items-center gap-3">
                <Button type="submit" loading={save.isPending} disabled={draft === null}>
                  Save settings
                </Button>
                {draft !== null ? (
                  <>
                    <Button type="button" variant="ghost" onClick={() => setDraft(null)}>
                      Discard
                    </Button>
                    <p className="text-caption text-warning">Unsaved changes</p>
                  </>
                ) : null}
              </div>
            </form>
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="admins-heading">
        <SectionHeader
          id="admins-heading"
          title="Administrators"
          description="Who can administer the club. The super administrator role is granted outside this interface."
        />
        {administrators.isPending ? (
          <Skeleton className="h-32" />
        ) : administrators.isError ? (
          <Alert tone="info" title="Only a super administrator can see this list">
            Your account can change settings but not manage administrators.
          </Alert>
        ) : (
          <Card className="overflow-hidden">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Administrator</TableHeader>
                  <TableHeader>Roles</TableHeader>
                  <TableHeader>Permissions</TableHeader>
                  <TableHeader>Last active</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {administrators.data.map((admin) => (
                  <TableRow key={admin.userId}>
                    <TableCell>
                      <Link
                        to={`/admin/members/${admin.userId}`}
                        className="hover:text-primary font-medium"
                      >
                        {admin.fullName}
                      </Link>
                      <span className="text-caption text-subtle block">{admin.email}</span>
                    </TableCell>
                    <TableCell className="text-muted">
                      {admin.roles.map((role) => roleLabel[role]).join(', ')}
                    </TableCell>
                    <TableCell className="text-muted tabular-nums">{admin.permissions}</TableCell>
                    <TableCell className="text-muted whitespace-nowrap">
                      {admin.lastActiveAt ? formatRelative(admin.lastActiveAt) : 'Never'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </section>

      <Alert tone="info" title="Branding">
        <span className="flex items-start gap-2">
          <RouteIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Colours and typography are design tokens in one file, so official branding can be applied
          without touching a component. The club has not supplied it yet, so the palette and
          wordmark here are temporary.
        </span>
      </Alert>
    </div>
  )
}
