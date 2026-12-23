import { useState } from 'react'
import { Link } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, Library, Megaphone, Plus, Swords, Trash2, Users } from 'lucide-react'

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toast-context'
import {
  useAuthoredChallenges,
  useCourseAnnouncements,
  useDeleteBankEntry,
  useMonitoredStudents,
  usePublishAnnouncement,
  useQuestionBank,
  useSaveChallenge,
} from '@/features/instructor/hooks/use-instructor'
import { formatDateTime, formatRelative } from '@/lib/dates'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import {
  challengeDifficultyLabel,
  questionTypeLabel,
  submissionTypeLabel,
  type Challenge,
  type ChallengeDifficulty,
  type QuestionType,
  type SubmissionType,
} from '@/types/assessment'

// --- Question bank ---------------------------------------------------------------

export function QuestionBankPage() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState<QuestionType | ''>('')

  const query = { ...(search ? { q: search } : {}), ...(type ? { type } : {}) }
  const bank = useQuestionBank(query)
  const remove = useDeleteBankEntry()
  const queryClient = useQueryClient()
  const toast = useToast()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Question bank"
        description="Questions saved for reuse. Importing one copies it, so a quiz already sat never changes."
      />

      <Card>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Search prompts and tags"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Field label="Type">
            {(props) => (
              <Select
                {...props}
                value={type}
                onChange={(event) => setType(event.target.value as QuestionType | '')}
              >
                <option value="">All types</option>
                {(Object.keys(questionTypeLabel) as QuestionType[]).map((option) => (
                  <option key={option} value={option}>
                    {questionTypeLabel[option]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </CardContent>
      </Card>

      {bank.isPending ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-20" />
          ))}
        </div>
      ) : bank.isError ? (
        <ErrorState
          title="We could not load the bank"
          description={messageFor(bank.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.all })
          }}
        />
      ) : bank.data.length === 0 ? (
        <EmptyState
          icon={<Library aria-hidden="true" />}
          title="Nothing banked yet"
          description="Open a quiz and use Save to the bank on any question to reuse it elsewhere."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {bank.data.map((entry) => (
            <li key={entry.id}>
              <Card>
                <CardContent className="flex flex-wrap items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-small text-ink">{entry.question.prompt}</p>
                    <p className="text-caption text-subtle">
                      {questionTypeLabel[entry.question.type]} · {entry.question.marks} marks ·{' '}
                      {entry.courseTitle} · {entry.authorName} · added{' '}
                      {formatRelative(entry.createdAt)}
                    </p>
                    {entry.tags.length > 0 ? (
                      <p className="mt-2 flex flex-wrap gap-1.5">
                        {entry.tags.map((tag) => (
                          <Badge key={tag}>{tag}</Badge>
                        ))}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {entry.usedInQuizIds.length > 0 ? (
                      <Badge tone="primary">
                        Used in {entry.usedInQuizIds.length}{' '}
                        {entry.usedInQuizIds.length === 1 ? 'quiz' : 'quizzes'}
                      </Badge>
                    ) : null}
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Remove from the bank: ${entry.question.prompt}`}
                      onClick={() =>
                        remove.mutate(entry.id, {
                          onSuccess: () => toast.success('Removed from the bank'),
                          onError: (error) => toast.error('That did not work', messageFor(error)),
                        })
                      }
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// --- Challenge builder --------------------------------------------------------------

const emptyChallenge: Challenge = {
  id: '',
  slug: '',
  title: '',
  summary: '',
  description: '',
  difficulty: 'easy',
  technologies: [],
  requirements: [],
  examples: [],
  constraints: [],
  hints: [],
  experiencePoints: 50,
  acceptedSubmissionTypes: ['repository'],
}

export function ChallengeBuilderPage() {
  const challenges = useAuthoredChallenges()
  const save = useSaveChallenge()
  const queryClient = useQueryClient()
  const toast = useToast()
  const [editing, setEditing] = useState<Challenge | null>(null)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Coding challenges"
        description="Club-wide practice. Submissions are read by a mentor; code is never executed."
        actions={
          <Button onClick={() => setEditing(emptyChallenge)}>
            <Plus aria-hidden="true" />
            New challenge
          </Button>
        }
      />

      <Alert tone="info" title="Automated evaluation is out of scope">
        Running submitted code needs an approved isolated environment (constraint C-6). Until then
        every challenge is accepted by a human.
      </Alert>

      {challenges.isPending ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-20" />
          ))}
        </div>
      ) : challenges.isError ? (
        <ErrorState
          title="We could not load the challenges"
          description={messageFor(challenges.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.challenges })
          }}
        />
      ) : challenges.data.length === 0 ? (
        <EmptyState
          icon={<Swords aria-hidden="true" />}
          title="No challenges yet"
          description="Write one and it appears in the student challenge list immediately."
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {challenges.data.map((challenge) => (
            <li key={challenge.id}>
              <Card className="h-full">
                <CardContent className="flex h-full flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-card text-ink min-w-0 truncate">{challenge.title}</h2>
                    <Badge
                      tone={
                        challenge.difficulty === 'easy'
                          ? 'success'
                          : challenge.difficulty === 'medium'
                            ? 'primary'
                            : challenge.difficulty === 'hard'
                              ? 'warning'
                              : 'danger'
                      }
                    >
                      {challengeDifficultyLabel[challenge.difficulty]}
                    </Badge>
                  </div>
                  <p className="text-small text-muted">{challenge.summary}</p>
                  <p className="text-caption text-subtle">
                    {challenge.experiencePoints} XP · {challenge.technologies.join(', ')}
                  </p>
                  <div className="mt-auto flex gap-2 pt-2">
                    <Button size="sm" variant="secondary" onClick={() => setEditing(challenge)}>
                      Edit
                    </Button>
                    <Button asChild size="sm" variant="ghost">
                      <Link to={`/app/challenges/${challenge.slug}`}>Student view</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {editing ? (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setEditing(null)
          }}
        >
          <DialogContent title={editing.id ? 'Edit challenge' : 'New challenge'}>
            <ChallengeForm
              challenge={editing}
              saving={save.isPending}
              onCancel={() => setEditing(null)}
              onSave={(next) =>
                save.mutate(next, {
                  onSuccess: () => {
                    setEditing(null)
                    toast.success(next.id ? 'Challenge saved' : 'Challenge published')
                  },
                  onError: (error) => toast.error('That did not save', messageFor(error)),
                })
              }
            />
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  )
}

function ChallengeForm({
  challenge,
  saving,
  onSave,
  onCancel,
}: {
  challenge: Challenge
  saving: boolean
  onSave: (challenge: Challenge) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = useState(challenge)

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        onSave(draft)
      }}
    >
      <Input
        label="Title"
        required
        value={draft.title}
        onChange={(event) => setDraft({ ...draft, title: event.target.value })}
      />
      <Input
        label="Summary"
        hint="One line, shown in the list."
        value={draft.summary}
        onChange={(event) => setDraft({ ...draft, summary: event.target.value })}
      />
      <Field label="Description" required hint="The problem, in full.">
        {(props) => (
          <Textarea
            {...props}
            rows={5}
            value={draft.description}
            onChange={(event) => setDraft({ ...draft, description: event.target.value })}
          />
        )}
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Difficulty">
          {(props) => (
            <Select
              {...props}
              value={draft.difficulty}
              onChange={(event) =>
                setDraft({ ...draft, difficulty: event.target.value as ChallengeDifficulty })
              }
            >
              {(Object.keys(challengeDifficultyLabel) as ChallengeDifficulty[]).map((option) => (
                <option key={option} value={option}>
                  {challengeDifficultyLabel[option]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Input
          label="Experience points"
          type="number"
          min={0}
          value={draft.experiencePoints}
          onChange={(event) => setDraft({ ...draft, experiencePoints: Number(event.target.value) })}
        />
      </div>

      <Input
        label="Technologies"
        hint="Comma separated."
        value={draft.technologies.join(', ')}
        onChange={(event) =>
          setDraft({
            ...draft,
            technologies: event.target.value
              .split(',')
              .map((entry) => entry.trim())
              .filter(Boolean),
          })
        }
      />

      <Field label="Requirements" hint="One per line.">
        {(props) => (
          <Textarea
            {...props}
            rows={3}
            value={draft.requirements.join('\n')}
            onChange={(event) =>
              setDraft({ ...draft, requirements: event.target.value.split('\n') })
            }
          />
        )}
      </Field>

      <Field label="Constraints" hint="One per line.">
        {(props) => (
          <Textarea
            {...props}
            rows={2}
            value={draft.constraints.join('\n')}
            onChange={(event) =>
              setDraft({ ...draft, constraints: event.target.value.split('\n') })
            }
          />
        )}
      </Field>

      <Field label="Hints" hint="One per line, revealed one at a time.">
        {(props) => (
          <Textarea
            {...props}
            rows={2}
            value={draft.hints.join('\n')}
            onChange={(event) => setDraft({ ...draft, hints: event.target.value.split('\n') })}
          />
        )}
      </Field>

      <fieldset className="flex flex-col gap-1">
        <legend className="text-small text-ink mb-1 font-medium">How it may be submitted</legend>
        <div className="grid gap-1 sm:grid-cols-2">
          {(Object.keys(submissionTypeLabel) as SubmissionType[]).map((type) => (
            <Checkbox
              key={type}
              label={submissionTypeLabel[type]}
              checked={draft.acceptedSubmissionTypes.includes(type)}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  acceptedSubmissionTypes: event.target.checked
                    ? [...draft.acceptedSubmissionTypes, type]
                    : draft.acceptedSubmissionTypes.filter((entry) => entry !== type),
                })
              }
            />
          ))}
        </div>
      </fieldset>

      <div className="flex gap-2">
        <Button type="submit" loading={saving}>
          {draft.id ? 'Save challenge' : 'Publish challenge'}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

// --- Students ----------------------------------------------------------------------

export function StudentsPage() {
  const [courseSlug, setCourseSlug] = useState<string>('')
  const students = useMonitoredStudents(courseSlug || undefined)
  const queryClient = useQueryClient()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Students"
        description="Progress is computed from their records, never stored as a number."
      />

      <Card>
        <CardContent className="sm:max-w-sm">
          <Field label="Course">
            {(props) => (
              <Select
                {...props}
                value={courseSlug}
                onChange={(event) => setCourseSlug(event.target.value)}
              >
                <option value="">All my courses</option>
                {(students.data?.courses ?? []).map((course) => (
                  <option key={course.slug} value={course.slug}>
                    {course.title}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </CardContent>
      </Card>

      {students.isPending ? (
        <Skeleton className="h-64" />
      ) : students.isError ? (
        <ErrorState
          title="We could not load your students"
          description={messageFor(students.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.all })
          }}
        />
      ) : students.data.rows.length === 0 ? (
        <EmptyState
          icon={<Users aria-hidden="true" />}
          title="No enrolments yet"
          description="Students appear here once they enrol in a course you teach."
        />
      ) : (
        <>
          <Card className="hidden overflow-hidden md:block">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Student</TableHeader>
                  <TableHeader>Course</TableHeader>
                  <TableHeader>Progress</TableHeader>
                  <TableHeader>Average</TableHeader>
                  <TableHeader>Last active</TableHeader>
                  <TableHeader>Flag</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {students.data.rows.map((row) => (
                  <TableRow key={`${row.userId}-${row.courseSlug}`}>
                    <TableCell>
                      <span className="flex items-center gap-2.5">
                        <Avatar name={row.fullName} size="sm" />
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{row.fullName}</span>
                          <span className="text-caption text-subtle block truncate">
                            {row.programme}, year {row.yearOfStudy}
                          </span>
                        </span>
                      </span>
                    </TableCell>
                    <TableCell className="text-muted">{row.courseTitle}</TableCell>
                    <TableCell className="min-w-40">
                      <Progress
                        value={row.progressPercent}
                        label={`${row.fullName} progress`}
                        detail={`${row.completedItems} of ${row.totalItems} items`}
                        size="sm"
                      />
                    </TableCell>
                    <TableCell className="text-muted tabular-nums">
                      {row.averageScore === null ? '—' : `${row.averageScore}%`}
                    </TableCell>
                    <TableCell className="text-muted whitespace-nowrap">
                      {row.lastActiveAt ? formatRelative(row.lastActiveAt) : 'Never'}
                    </TableCell>
                    <TableCell>
                      {row.needsAttention ? (
                        <Badge tone="warning" icon={<AlertTriangle aria-hidden="true" />}>
                          {row.attentionReason}
                        </Badge>
                      ) : (
                        <span className="text-caption text-subtle">On track</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <ul className="flex flex-col gap-3 md:hidden">
            {students.data.rows.map((row) => (
              <li key={`${row.userId}-${row.courseSlug}`}>
                <Card>
                  <CardContent className="flex flex-col gap-2">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={row.fullName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="text-small text-ink truncate font-medium">{row.fullName}</p>
                        <p className="text-caption text-subtle truncate">{row.courseTitle}</p>
                      </div>
                    </div>
                    <Progress
                      value={row.progressPercent}
                      label={`${row.fullName} progress`}
                      detail={`${row.completedItems} of ${row.totalItems} items`}
                      size="sm"
                    />
                    <p className="text-caption text-subtle">
                      Average {row.averageScore === null ? '—' : `${row.averageScore}%`} · last
                      active {row.lastActiveAt ? formatRelative(row.lastActiveAt) : 'never'}
                    </p>
                    {row.needsAttention ? (
                      <Badge tone="warning" icon={<AlertTriangle aria-hidden="true" />}>
                        {row.attentionReason}
                      </Badge>
                    ) : null}
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

// --- Course announcements --------------------------------------------------------

export function CourseAnnouncementsPage() {
  const announcements = useCourseAnnouncements()
  const publish = usePublishAnnouncement()
  const queryClient = useQueryClient()
  const toast = useToast()

  const [slug, setSlug] = useState('')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  const courses = announcements.data?.courses ?? []
  const target = slug || courses[0]?.slug || ''

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Course announcements"
        description="Everyone enrolled gets a notification linking back to the course."
        actions={
          <Dialog>
            <DialogTrigger asChild>
              <Button disabled={courses.length === 0}>
                <Plus aria-hidden="true" />
                New announcement
              </Button>
            </DialogTrigger>
            <DialogContent
              title="Post an announcement"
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
                          { slug: target, title, body },
                          {
                            onSuccess: () => {
                              setTitle('')
                              setBody('')
                              toast.success('Announcement posted', 'Enrolled students notified.')
                            },
                            onError: (error) => toast.error('That did not post', messageFor(error)),
                          },
                        )
                      }
                    >
                      Post
                    </Button>
                  </DialogClose>
                </>
              }
            >
              <div className="flex flex-col gap-4">
                <Field label="Course">
                  {(props) => (
                    <Select
                      {...props}
                      value={target}
                      onChange={(event) => setSlug(event.target.value)}
                    >
                      {courses.map((course) => (
                        <option key={course.slug} value={course.slug}>
                          {course.title}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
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
          title="We could not load announcements"
          description={messageFor(announcements.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.announcements })
          }}
        />
      ) : announcements.data.announcements.length === 0 ? (
        <EmptyState
          icon={<Megaphone aria-hidden="true" />}
          title="Nothing announced yet"
          description="Use announcements for deadline changes, clinics and anything a whole class needs."
        />
      ) : (
        <section aria-labelledby="posted-heading">
          <SectionHeader id="posted-heading" title="Posted" description="Newest first." />
          <ul className="flex flex-col gap-3">
            {announcements.data.announcements.map((announcement) => (
              <li key={announcement.id}>
                <Card>
                  <CardContent className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-card text-ink">{announcement.title}</h2>
                      <Badge>
                        {courses.find((course) => course.slug === announcement.courseSlug)?.title ??
                          announcement.courseSlug}
                      </Badge>
                    </div>
                    <p className="text-caption text-subtle">
                      {announcement.authorName} · {formatDateTime(announcement.publishedAt)}
                    </p>
                    <p className="text-small text-muted whitespace-pre-wrap">{announcement.body}</p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
