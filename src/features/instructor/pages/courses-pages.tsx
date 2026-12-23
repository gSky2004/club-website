import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  ClipboardList,
  Eye,
  FileText,
  FlaskConical,
  HelpCircle,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'

import { EmptyState, ErrorState } from '@/components/feedback/states'
import { PageHeader, SectionHeader } from '@/components/shared/page-header'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toast-context'
import {
  useCourseBuilder,
  useCreateCourse,
  useCreateItem,
  useCreateModule,
  useDeleteItem,
  useDeleteModule,
  useInstructorCourses,
  useMoveItem,
  useMoveModule,
  useSetPublication,
  useUpdateCourseMeta,
  useUpdateItem,
} from '@/features/instructor/hooks/use-instructor'
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes'
import { formatRelative } from '@/lib/dates'
import { ApiError, messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import type { CurriculumItemType } from '@/types/catalogue'
import type { Difficulty } from '@/types/common'
import type { BuilderItem } from '@/types/instructor'

const itemIcon: Record<CurriculumItemType, typeof FileText> = {
  lesson: FileText,
  quiz: HelpCircle,
  lab: FlaskConical,
  assignment: ClipboardList,
}

const itemTypeLabel: Record<CurriculumItemType, string> = {
  lesson: 'Lesson',
  quiz: 'Quiz',
  lab: 'Practical lab',
  assignment: 'Assignment',
}

/** Where the editor for an item lives, by type. */
function editorPath(slug: string, item: BuilderItem): string {
  const area =
    item.type === 'lesson'
      ? 'lessons'
      : item.type === 'quiz'
        ? 'quizzes'
        : item.type === 'lab'
          ? 'labs'
          : 'assignments'
  return `/teach/courses/${slug}/${area}/${item.id}`
}

// --- My courses ---------------------------------------------------------------

export function InstructorCoursesPage() {
  const courses = useInstructorCourses()
  const createCourse = useCreateCourse()
  const queryClient = useQueryClient()
  const toast = useToast()

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Web development')
  const [error, setError] = useState<string>()

  if (courses.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-56" />
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} className="h-20" />
        ))}
      </div>
    )
  }

  if (courses.isError) {
    return (
      <ErrorState
        title="We could not load your courses"
        description={messageFor(courses.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.courses })
        }}
      />
    )
  }

  const newCourseDialog = (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <Plus aria-hidden="true" />
          New course
        </Button>
      </DialogTrigger>
      <DialogContent
        title="Start a course"
        description="It begins as a draft. Nothing reaches students until you publish it."
        footer={
          <>
            <DialogClose asChild>
              <Button variant="secondary">Cancel</Button>
            </DialogClose>
            <Button
              loading={createCourse.isPending}
              onClick={() => {
                setError(undefined)
                createCourse.mutate(
                  { title, category },
                  {
                    onSuccess: (result) => {
                      toast.success('Draft created', 'Add modules and content, then publish.')
                      setTitle('')
                      window.location.assign(`/teach/courses/${result.slug}`)
                    },
                    onError: (mutationError) => {
                      setError(
                        ApiError.is(mutationError)
                          ? (mutationError.fieldErrors?.['title'] ?? mutationError.message)
                          : messageFor(mutationError),
                      )
                    },
                  },
                )
              }}
            >
              Create draft
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Course title"
            required
            {...(error ? { error } : {})}
            value={title}
            placeholder="Introduction to TypeScript"
            onChange={(event) => setTitle(event.target.value)}
          />
          <Field label="Category" hint="Used for filtering in the catalogue.">
            {(props) => (
              <Select
                {...props}
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {[
                  'Web development',
                  'Programming',
                  'Version control',
                  'Databases',
                  'Artificial intelligence',
                  'Mobile development',
                ].map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
      </DialogContent>
    </Dialog>
  )

  if (courses.data.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="My courses" actions={newCourseDialog} />
        <EmptyState
          icon={<BookOpen aria-hidden="true" />}
          title="No courses yet"
          description="Start a draft, build its curriculum, then publish it to the catalogue."
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My courses"
        description={`${courses.data.filter((course) => course.status === 'published').length} published · ${courses.data.filter((course) => course.status === 'draft').length} in draft`}
        actions={newCourseDialog}
      />

      <ul className="grid gap-4 md:grid-cols-2">
        {courses.data.map((course) => (
          <li key={course.slug}>
            <Card className="h-full">
              <CardContent className="flex h-full flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-card text-ink truncate">{course.title}</h2>
                    <p className="text-caption text-subtle">
                      {course.category} · updated {formatRelative(course.updatedAt)}
                    </p>
                  </div>
                  <Badge tone={course.status === 'published' ? 'success' : 'neutral'}>
                    {course.status === 'published' ? 'Published' : 'Draft'}
                  </Badge>
                </div>

                <dl className="text-caption text-muted grid grid-cols-3 gap-2">
                  <div>
                    <dt className="text-subtle">Modules</dt>
                    <dd className="text-ink tabular-nums">{course.moduleCount}</dd>
                  </div>
                  <div>
                    <dt className="text-subtle">Items</dt>
                    <dd className="text-ink tabular-nums">{course.itemCount}</dd>
                  </div>
                  <div>
                    <dt className="text-subtle">Enrolled</dt>
                    <dd className="text-ink tabular-nums">{course.enrolledCount}</dd>
                  </div>
                </dl>

                {course.pendingReviews > 0 ? (
                  <p className="text-caption text-warning">
                    {course.pendingReviews} submission
                    {course.pendingReviews === 1 ? '' : 's'} waiting for review
                  </p>
                ) : null}

                <div className="mt-auto flex gap-2 pt-1">
                  <Button asChild size="sm">
                    <Link to={`/teach/courses/${course.slug}`}>
                      <Pencil aria-hidden="true" />
                      Build
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="secondary">
                    <Link to={`/app/catalogue/${course.slug}`}>
                      <Eye aria-hidden="true" />
                      Student view
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}

// --- Course builder ------------------------------------------------------------

export function CourseBuilderPage() {
  const { slug = '' } = useParams()
  const builder = useCourseBuilder(slug)
  const queryClient = useQueryClient()

  if (builder.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-40" />
        <Skeleton className="h-64" />
      </div>
    )
  }

  if (builder.isError) {
    return (
      <ErrorState
        title="We could not open this course"
        description={messageFor(builder.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.builder(slug) })
        }}
      />
    )
  }

  const course = builder.data

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link
          to="/teach/courses"
          className="text-caption text-subtle hover:text-ink inline-flex w-fit items-center gap-1"
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          My courses
        </Link>
        <PageHeader
          title={course.title}
          description={`${course.modules.length} modules · ${course.enrolledCount} enrolled · updated ${formatRelative(course.updatedAt)}`}
          actions={<PublishControl slug={slug} />}
        />
      </div>

      <PublishChecklist slug={slug} />
      <CourseMetaForm slug={slug} />
      <CurriculumBuilder slug={slug} />
    </div>
  )
}

function PublishControl({ slug }: { slug: string }) {
  const builder = useCourseBuilder(slug)
  const publication = useSetPublication(slug)
  const toast = useToast()

  if (!builder.data) return null
  const published = builder.data.status === 'published'
  const blocked = builder.data.publishBlockers.length > 0

  return (
    <div className="flex items-center gap-2">
      <Badge tone={published ? 'success' : 'neutral'}>{published ? 'Published' : 'Draft'}</Badge>
      <Button
        variant={published ? 'secondary' : 'primary'}
        loading={publication.isPending}
        disabled={!published && blocked}
        onClick={() => {
          publication.mutate(!published, {
            onSuccess: (result) => {
              toast.success(
                result.status === 'published' ? 'Course published' : 'Course moved to draft',
                result.status === 'published'
                  ? 'Students can now find it in the catalogue.'
                  : 'It is hidden from the catalogue. Enrolled students keep their records.',
              )
            },
            onError: (error) => toast.error('That did not work', messageFor(error)),
          })
        }}
      >
        {published ? 'Move to draft' : 'Publish'}
      </Button>
    </div>
  )
}

function PublishChecklist({ slug }: { slug: string }) {
  const builder = useCourseBuilder(slug)
  if (!builder.data) return null

  const { publishBlockers, status } = builder.data

  if (publishBlockers.length === 0) {
    return (
      <Alert tone="success" title="Ready to publish">
        {status === 'published'
          ? 'Every item has content and the curriculum is complete.'
          : 'Every item has content. Publishing puts this course in the student catalogue.'}
      </Alert>
    )
  }

  return (
    <Alert tone="warning" title={`${publishBlockers.length} things to finish before publishing`}>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        {publishBlockers.map((blocker) => (
          <li key={blocker}>{blocker}</li>
        ))}
      </ul>
    </Alert>
  )
}

function CourseMetaForm({ slug }: { slug: string }) {
  const builder = useCourseBuilder(slug)
  const update = useUpdateCourseMeta(slug)
  const toast = useToast()
  const course = builder.data

  const [draft, setDraft] = useState<{
    title: string
    summary: string
    category: string
    difficulty: Difficulty
    hours: number
    objectives: string
    prerequisiteSlugs: string[]
  } | null>(null)

  useUnsavedChanges(draft !== null)

  if (!course) return null

  const values = draft ?? {
    title: course.title,
    summary: course.summary,
    category: course.category,
    difficulty: course.difficulty,
    hours: course.hours,
    objectives: course.objectives.join('\n'),
    prerequisiteSlugs: course.prerequisiteSlugs,
  }

  const dirty = draft !== null

  return (
    <section aria-labelledby="meta-heading">
      <SectionHeader
        id="meta-heading"
        title="Course details"
        description="What students see in the catalogue before they enrol."
      />
      <Card>
        <CardContent>
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              update.mutate(
                {
                  title: values.title,
                  summary: values.summary,
                  category: values.category,
                  difficulty: values.difficulty,
                  hours: Number(values.hours),
                  objectives: values.objectives.split('\n'),
                  prerequisiteSlugs: values.prerequisiteSlugs,
                },
                {
                  onSuccess: () => {
                    setDraft(null)
                    toast.success('Details saved')
                  },
                  onError: (error) => toast.error('That did not save', messageFor(error)),
                },
              )
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Title"
                required
                value={values.title}
                onChange={(event) => setDraft({ ...values, title: event.target.value })}
              />
              <Input
                label="Category"
                value={values.category}
                onChange={(event) => setDraft({ ...values, category: event.target.value })}
              />
            </div>

            <Field label="Summary" hint="One or two sentences. Shown on the course card.">
              {(props) => (
                <Textarea
                  {...props}
                  rows={3}
                  value={values.summary}
                  onChange={(event) => setDraft({ ...values, summary: event.target.value })}
                />
              )}
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Difficulty">
                {(props) => (
                  <Select
                    {...props}
                    value={values.difficulty}
                    onChange={(event) =>
                      setDraft({ ...values, difficulty: event.target.value as Difficulty })
                    }
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </Select>
                )}
              </Field>
              <Input
                label="Estimated hours"
                type="number"
                min={0}
                value={values.hours}
                onChange={(event) => setDraft({ ...values, hours: Number(event.target.value) })}
              />
            </div>

            <Field label="Learning objectives" hint="One per line.">
              {(props) => (
                <Textarea
                  {...props}
                  rows={4}
                  value={values.objectives}
                  onChange={(event) => setDraft({ ...values, objectives: event.target.value })}
                />
              )}
            </Field>

            {course.prerequisiteOptions.length > 0 ? (
              <fieldset className="flex flex-col gap-1">
                <legend className="text-small text-ink mb-1 font-medium">
                  Prerequisites
                  <span className="text-caption text-subtle ml-2 font-normal">
                    Students must finish these first
                  </span>
                </legend>
                <div className="grid gap-1 sm:grid-cols-2">
                  {course.prerequisiteOptions.map((option) => (
                    <Checkbox
                      key={option.slug}
                      label={option.title}
                      checked={values.prerequisiteSlugs.includes(option.slug)}
                      onChange={(event) =>
                        setDraft({
                          ...values,
                          prerequisiteSlugs: event.target.checked
                            ? [...values.prerequisiteSlugs, option.slug]
                            : values.prerequisiteSlugs.filter((entry) => entry !== option.slug),
                        })
                      }
                    />
                  ))}
                </div>
              </fieldset>
            ) : null}

            <div className="flex items-center gap-3">
              <Button type="submit" loading={update.isPending} disabled={!dirty}>
                Save details
              </Button>
              {dirty ? (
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
  )
}

function CurriculumBuilder({ slug }: { slug: string }) {
  const builder = useCourseBuilder(slug)
  const createModule = useCreateModule(slug)
  const deleteModule = useDeleteModule(slug)
  const moveModule = useMoveModule(slug)
  const toast = useToast()

  const [moduleTitle, setModuleTitle] = useState('')

  if (!builder.data) return null
  const modules = builder.data.modules

  return (
    <section aria-labelledby="curriculum-heading">
      <SectionHeader
        id="curriculum-heading"
        title="Curriculum"
        description="Modules unlock in order. An item with no content blocks publishing."
        action={
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus aria-hidden="true" />
                Add module
              </Button>
            </DialogTrigger>
            <DialogContent
              title="Add a module"
              footer={
                <>
                  <DialogClose asChild>
                    <Button variant="secondary">Cancel</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button
                      loading={createModule.isPending}
                      onClick={() => {
                        createModule.mutate(
                          { title: moduleTitle, summary: '' },
                          {
                            onSuccess: () => {
                              setModuleTitle('')
                              toast.success('Module added')
                            },
                            onError: (error) => toast.error('That did not work', messageFor(error)),
                          },
                        )
                      }}
                    >
                      Add module
                    </Button>
                  </DialogClose>
                </>
              }
            >
              <Input
                label="Module title"
                required
                value={moduleTitle}
                placeholder="Working with the DOM"
                onChange={(event) => setModuleTitle(event.target.value)}
              />
            </DialogContent>
          </Dialog>
        }
      />

      {modules.length === 0 ? (
        <EmptyState
          icon={<BookOpen aria-hidden="true" />}
          title="No modules yet"
          description="A course is a sequence of modules, each holding lessons and assessments."
        />
      ) : (
        <ol className="flex flex-col gap-4">
          {modules.map((module, index) => (
            <li key={module.id}>
              <Card>
                <CardContent className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-card text-ink">
                        <span className="text-subtle">{module.position}.</span> {module.title}
                      </h3>
                      {module.summary ? (
                        <p className="text-caption text-muted">{module.summary}</p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Move ${module.title} up`}
                        disabled={index === 0 || moveModule.isPending}
                        onClick={() => moveModule.mutate({ moduleId: module.id, direction: 'up' })}
                      >
                        <ChevronUp aria-hidden="true" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Move ${module.title} down`}
                        disabled={index === modules.length - 1 || moveModule.isPending}
                        onClick={() =>
                          moveModule.mutate({ moduleId: module.id, direction: 'down' })
                        }
                      >
                        <ChevronDown aria-hidden="true" />
                      </Button>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Delete ${module.title}`}
                          >
                            <Trash2 aria-hidden="true" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent
                          title={`Delete ${module.title}?`}
                          description="Its items go with it. A module containing work students have already completed cannot be deleted."
                          footer={
                            <>
                              <DialogClose asChild>
                                <Button variant="secondary">Keep it</Button>
                              </DialogClose>
                              <DialogClose asChild>
                                <Button
                                  variant="danger"
                                  onClick={() =>
                                    deleteModule.mutate(module.id, {
                                      onSuccess: () => toast.success('Module deleted'),
                                      onError: (error) =>
                                        toast.error('That did not work', messageFor(error)),
                                    })
                                  }
                                >
                                  Delete module
                                </Button>
                              </DialogClose>
                            </>
                          }
                        />
                      </Dialog>
                    </div>
                  </div>

                  <ModuleItems slug={slug} moduleId={module.id} items={module.items} />
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function ModuleItems({
  slug,
  moduleId,
  items,
}: {
  slug: string
  moduleId: string
  items: BuilderItem[]
}) {
  const createItem = useCreateItem(slug)
  const updateItem = useUpdateItem(slug)
  const deleteItem = useDeleteItem(slug)
  const moveItem = useMoveItem(slug)
  const toast = useToast()

  const [title, setTitle] = useState('')
  const [type, setType] = useState<CurriculumItemType>('lesson')
  const [minutes, setMinutes] = useState(15)

  return (
    <div className="flex flex-col gap-2">
      {items.length > 0 ? (
        <ul className="border-line divide-y divide-[var(--color-line)] rounded-md border">
          {items.map((item, index) => {
            const Icon = itemIcon[item.type]
            return (
              <li key={item.id} className="flex flex-wrap items-center gap-2 px-3 py-2">
                <Icon className="text-subtle size-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <Link
                    to={editorPath(slug, item)}
                    className="text-small text-ink hover:text-primary block truncate font-medium"
                  >
                    {item.title}
                  </Link>
                  <span className="text-caption text-subtle">
                    {itemTypeLabel[item.type]} · {item.minutes} min
                    {item.mandatory ? ' · mandatory' : ' · optional'}
                  </span>
                </span>

                {item.hasContent ? (
                  <Badge tone="success" icon={<CheckCircle2 aria-hidden="true" />}>
                    Ready
                  </Badge>
                ) : (
                  <Badge
                    tone="warning"
                    icon={<AlertTriangle aria-hidden="true" />}
                    title={item.contentWarning}
                  >
                    Needs content
                  </Badge>
                )}

                <span className="flex shrink-0 items-center gap-1">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Move ${item.title} up`}
                    disabled={index === 0 || moveItem.isPending}
                    onClick={() => moveItem.mutate({ itemId: item.id, direction: 'up' })}
                  >
                    <ChevronUp aria-hidden="true" />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Move ${item.title} down`}
                    disabled={index === items.length - 1 || moveItem.isPending}
                    onClick={() => moveItem.mutate({ itemId: item.id, direction: 'down' })}
                  >
                    <ChevronDown aria-hidden="true" />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`${item.mandatory ? 'Make optional' : 'Make mandatory'}: ${item.title}`}
                    title={item.mandatory ? 'Make optional' : 'Make mandatory'}
                    onClick={() =>
                      updateItem.mutate({ itemId: item.id, mandatory: !item.mandatory })
                    }
                  >
                    {item.mandatory ? (
                      <CheckCircle2 aria-hidden="true" />
                    ) : (
                      <HelpCircle aria-hidden="true" />
                    )}
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Delete ${item.title}`}
                    onClick={() =>
                      deleteItem.mutate(item.id, {
                        onSuccess: () => toast.success('Item deleted'),
                        onError: (error) => toast.error('That did not work', messageFor(error)),
                      })
                    }
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </span>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="text-caption text-subtle px-1">No items in this module yet.</p>
      )}

      <Dialog>
        <DialogTrigger asChild>
          <Button size="sm" variant="secondary" className="w-fit">
            <Plus aria-hidden="true" />
            Add item
          </Button>
        </DialogTrigger>
        <DialogContent
          title="Add a curriculum item"
          description="The content behind it is created empty, ready to edit."
          footer={
            <>
              <DialogClose asChild>
                <Button variant="secondary">Cancel</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button
                  loading={createItem.isPending}
                  onClick={() =>
                    createItem.mutate(
                      { moduleId, title, type, minutes, mandatory: true },
                      {
                        onSuccess: () => {
                          setTitle('')
                          toast.success('Item added', 'Open it to write the content.')
                        },
                        onError: (error) => toast.error('That did not work', messageFor(error)),
                      },
                    )
                  }
                >
                  Add item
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
              placeholder="Selecting and changing elements"
              onChange={(event) => setTitle(event.target.value)}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Type">
                {(props) => (
                  <Select
                    {...props}
                    value={type}
                    onChange={(event) => setType(event.target.value as CurriculumItemType)}
                  >
                    {(Object.keys(itemTypeLabel) as CurriculumItemType[]).map((option) => (
                      <option key={option} value={option}>
                        {itemTypeLabel[option]}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Input
                label="Minutes"
                type="number"
                min={1}
                value={minutes}
                onChange={(event) => setMinutes(Number(event.target.value))}
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
