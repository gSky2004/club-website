import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { Eye, Plus, Trash2 } from 'lucide-react'

import { ErrorState } from '@/components/feedback/states'
import { PageHeader, SectionHeader } from '@/components/shared/page-header'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toast-context'
import { LeaveGuard } from '@/features/instructor/components/leave-guard'
import { ResourceManager } from '@/features/instructor/components/resource-manager'
import {
  useAssignmentEditor,
  useLabEditor,
  useLessonEditor,
  useSaveAssignment,
  useSaveLab,
  useSaveLesson,
} from '@/features/instructor/hooks/use-instructor'
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import { submissionTypeLabel, type SubmissionType } from '@/types/assessment'
import type { ContentBlock, Resource } from '@/types/learning'

/** A heading for the editor, with a way back to the builder and to the student view. */
function EditorHeader({
  slug,
  courseTitle,
  title,
  description,
  studentPath,
  dirty = false,
}: {
  slug: string
  courseTitle: string
  title: string
  description: string
  studentPath: string
  /** Unsaved work: leaving asks first (FR-1016). */
  dirty?: boolean
}) {
  return (
    <div className="flex flex-col gap-2">
      <LeaveGuard to={`/teach/courses/${slug}`} label={courseTitle} dirty={dirty} />
      <PageHeader
        title={title}
        description={description}
        actions={
          <Button asChild variant="secondary">
            <Link to={studentPath}>
              <Eye aria-hidden="true" />
              Student view
            </Link>
          </Button>
        }
      />
    </div>
  )
}

function EditorSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-10 w-72" />
      <Skeleton className="h-64" />
    </div>
  )
}

// --- Lesson -------------------------------------------------------------------

const blockKindLabel: Record<ContentBlock['kind'], string> = {
  paragraph: 'Paragraph',
  heading: 'Heading',
  list: 'List',
  code: 'Code sample',
  callout: 'Callout',
  video: 'Video',
  definitions: 'Definitions',
}

function blankBlock(kind: ContentBlock['kind']): ContentBlock {
  switch (kind) {
    case 'paragraph':
      return { kind, text: '' }
    case 'heading':
      return { kind, text: '' }
    case 'list':
      return { kind, items: [''] }
    case 'code':
      return { kind, language: 'javascript', code: '' }
    case 'callout':
      return { kind, tone: 'tip', title: '', text: '' }
    case 'video':
      return { kind, url: '', title: '', minutes: 5 }
    case 'definitions':
      return { kind, items: [{ term: '', description: '' }] }
  }
}

/** Edits one content block. The learner's renderer reads exactly these shapes. */
function BlockEditor({
  block,
  onChange,
}: {
  block: ContentBlock
  onChange: (block: ContentBlock) => void
}) {
  switch (block.kind) {
    case 'paragraph':
      return (
        <Field label="Text">
          {(props) => (
            <Textarea
              {...props}
              rows={4}
              value={block.text}
              onChange={(event) => onChange({ ...block, text: event.target.value })}
            />
          )}
        </Field>
      )
    case 'heading':
      return (
        <Input
          label="Heading"
          value={block.text}
          onChange={(event) => onChange({ ...block, text: event.target.value })}
        />
      )
    case 'list':
      return (
        <Field label="Items" hint="One per line.">
          {(props) => (
            <Textarea
              {...props}
              rows={4}
              value={block.items.join('\n')}
              onChange={(event) => onChange({ ...block, items: event.target.value.split('\n') })}
            />
          )}
        </Field>
      )
    case 'code':
      return (
        <div className="flex flex-col gap-3">
          <Input
            label="Language"
            value={block.language}
            onChange={(event) => onChange({ ...block, language: event.target.value })}
          />
          <Field label="Code">
            {(props) => (
              <Textarea
                {...props}
                rows={6}
                className="font-mono"
                value={block.code}
                onChange={(event) => onChange({ ...block, code: event.target.value })}
              />
            )}
          </Field>
          <Input
            label="Caption"
            value={block.caption ?? ''}
            onChange={(event) => onChange({ ...block, caption: event.target.value })}
          />
        </div>
      )
    case 'callout':
      return (
        <div className="flex flex-col gap-3">
          <Field label="Tone">
            {(props) => (
              <Select
                {...props}
                value={block.tone}
                onChange={(event) =>
                  onChange({ ...block, tone: event.target.value as 'tip' | 'warning' })
                }
              >
                <option value="tip">Tip</option>
                <option value="warning">Warning</option>
              </Select>
            )}
          </Field>
          <Input
            label="Title"
            value={block.title}
            onChange={(event) => onChange({ ...block, title: event.target.value })}
          />
          <Field label="Text">
            {(props) => (
              <Textarea
                {...props}
                rows={3}
                value={block.text}
                onChange={(event) => onChange({ ...block, text: event.target.value })}
              />
            )}
          </Field>
        </div>
      )
    case 'video':
      return (
        <div className="flex flex-col gap-3">
          <Input
            label="Title"
            value={block.title}
            onChange={(event) => onChange({ ...block, title: event.target.value })}
          />
          <Input
            label="URL"
            type="url"
            value={block.url}
            onChange={(event) => onChange({ ...block, url: event.target.value })}
          />
          <Input
            label="Minutes"
            type="number"
            min={1}
            value={block.minutes}
            onChange={(event) => onChange({ ...block, minutes: Number(event.target.value) })}
          />
        </div>
      )
    case 'definitions':
      return (
        <Field label="Definitions" hint="One per line, as term: description.">
          {(props) => (
            <Textarea
              {...props}
              rows={4}
              value={block.items.map((item) => `${item.term}: ${item.description}`).join('\n')}
              onChange={(event) =>
                onChange({
                  ...block,
                  items: event.target.value.split('\n').map((line) => {
                    const [term, ...rest] = line.split(':')
                    return { term: (term ?? '').trim(), description: rest.join(':').trim() }
                  }),
                })
              }
            />
          )}
        </Field>
      )
  }
}

export function LessonEditorPage() {
  const { slug = '', itemId = '' } = useParams()
  const editor = useLessonEditor(slug, itemId)
  const save = useSaveLesson(slug, itemId)
  const queryClient = useQueryClient()
  const toast = useToast()

  const [draft, setDraft] = useState<{
    summary: string
    blocks: ContentBlock[]
    resources: Resource[]
  } | null>(null)
  const [newKind, setNewKind] = useState<ContentBlock['kind']>('paragraph')
  useUnsavedChanges(draft !== null)

  if (editor.isPending) return <EditorSkeleton />

  if (editor.isError) {
    return (
      <ErrorState
        title="We could not open this lesson"
        description={messageFor(editor.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({
            queryKey: queryKeys.instructor.lesson(slug, itemId),
          })
        }}
      />
    )
  }

  const { lesson, courseTitle } = editor.data
  const values = draft ?? {
    summary: lesson.summary,
    blocks: lesson.blocks,
    resources: lesson.resources,
  }

  return (
    <div className="flex flex-col gap-8">
      <EditorHeader
        slug={slug}
        courseTitle={courseTitle}
        title={lesson.title}
        description={`${values.blocks.length} content blocks · ${lesson.minutes} minutes`}
        studentPath={`/learn/${slug}/lesson/${itemId}`}
        dirty={draft !== null}
      />

      {values.blocks.length === 0 ? (
        <Alert tone="warning" title="This lesson is empty">
          An empty lesson blocks the course from being published.
        </Alert>
      ) : null}

      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault()
          save.mutate(
            { summary: values.summary, blocks: values.blocks, resources: values.resources },
            {
              onSuccess: () => {
                setDraft(null)
                toast.success('Lesson saved', 'Enrolled students have been notified.')
              },
              onError: (error) => toast.error('That did not save', messageFor(error)),
            },
          )
        }}
      >
        <Field label="Summary" hint="One sentence, shown at the top of the lesson.">
          {(props) => (
            <Textarea
              {...props}
              rows={2}
              value={values.summary}
              onChange={(event) => setDraft({ ...values, summary: event.target.value })}
            />
          )}
        </Field>

        <section aria-labelledby="blocks-heading">
          <SectionHeader
            id="blocks-heading"
            title="Content"
            description="Blocks render in this order."
          />
          <ol className="flex flex-col gap-3">
            {values.blocks.map((block, index) => (
              <li key={index}>
                <Card>
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-caption text-subtle font-semibold tracking-wide uppercase">
                        {index + 1}. {blockKindLabel[block.kind]}
                      </p>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Remove block ${index + 1}`}
                        onClick={() =>
                          setDraft({
                            ...values,
                            blocks: values.blocks.filter((_, position) => position !== index),
                          })
                        }
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                    <BlockEditor
                      block={block}
                      onChange={(updated) =>
                        setDraft({
                          ...values,
                          blocks: values.blocks.map((candidate, position) =>
                            position === index ? updated : candidate,
                          ),
                        })
                      }
                    />
                  </CardContent>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="lesson-resources-heading">
          <SectionHeader
            id="lesson-resources-heading"
            title="Resources"
            description="Downloads and links shown beside the lesson."
          />
          <Card>
            <CardContent>
              <ResourceManager
                resources={values.resources}
                onChange={(resources) => setDraft({ ...values, resources })}
              />
            </CardContent>
          </Card>
        </section>

        <div className="flex flex-wrap items-end gap-3">
          <Field label="Block type" className="w-48">
            {(props) => (
              <Select
                {...props}
                value={newKind}
                onChange={(event) => setNewKind(event.target.value as ContentBlock['kind'])}
              >
                {(Object.keys(blockKindLabel) as Array<ContentBlock['kind']>).map((kind) => (
                  <option key={kind} value={kind}>
                    {blockKindLabel[kind]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setDraft({ ...values, blocks: [...values.blocks, blankBlock(newKind)] })}
          >
            <Plus aria-hidden="true" />
            Add block
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Button type="submit" loading={save.isPending} disabled={draft === null}>
            Save lesson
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
    </div>
  )
}

// --- Assignment ------------------------------------------------------------------

export function AssignmentBuilderPage() {
  const { slug = '', itemId = '' } = useParams()
  const editor = useAssignmentEditor(slug, itemId)
  const save = useSaveAssignment(slug, itemId)
  const queryClient = useQueryClient()
  const toast = useToast()

  const [draft, setDraft] = useState<{
    brief: string
    requirements: string
    dueAt: string
    lateAllowed: boolean
    maxScore: number
    types: SubmissionType[]
    rubric: Array<{ id: string; title: string; description: string; weight: number }>
    resources: Resource[]
  } | null>(null)
  useUnsavedChanges(draft !== null)

  if (editor.isPending) return <EditorSkeleton />

  if (editor.isError) {
    return (
      <ErrorState
        title="We could not open this assignment"
        description={messageFor(editor.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({
            queryKey: queryKeys.instructor.assignment(slug, itemId),
          })
        }}
      />
    )
  }

  const { assignment, courseTitle } = editor.data
  const values = draft ?? {
    brief: assignment.brief,
    requirements: assignment.requirements.join('\n'),
    dueAt: assignment.dueAt ? assignment.dueAt.slice(0, 10) : '',
    lateAllowed: assignment.lateAllowed,
    maxScore: assignment.maxScore,
    types: assignment.acceptedSubmissionTypes,
    rubric: assignment.rubric,
    resources: assignment.resources,
  }

  const weight = values.rubric.reduce((sum, criterion) => sum + criterion.weight, 0)

  return (
    <div className="flex flex-col gap-8">
      <EditorHeader
        slug={slug}
        courseTitle={courseTitle}
        title={assignment.title}
        description={`Marked out of ${assignment.maxScore} · ${assignment.rubric.length} rubric criteria`}
        studentPath={`/learn/${slug}/assignment/${itemId}`}
        dirty={draft !== null}
      />

      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault()
          save.mutate(
            {
              title: assignment.title,
              brief: values.brief,
              requirements: values.requirements.split('\n'),
              rubric: values.rubric,
              dueAt: values.dueAt ? new Date(`${values.dueAt}T23:59:00`).toISOString() : null,
              lateAllowed: values.lateAllowed,
              acceptedSubmissionTypes: values.types,
              resources: values.resources,
              maxScore: Number(values.maxScore),
            },
            {
              onSuccess: () => {
                setDraft(null)
                toast.success('Assignment saved')
              },
              onError: (error) => toast.error('That did not save', messageFor(error)),
            },
          )
        }}
      >
        <Field label="Brief" required hint="What the student has to build, and why.">
          {(props) => (
            <Textarea
              {...props}
              rows={5}
              value={values.brief}
              onChange={(event) => setDraft({ ...values, brief: event.target.value })}
            />
          )}
        </Field>

        <Field label="Requirements" hint="One per line. Students see these as a checklist.">
          {(props) => (
            <Textarea
              {...props}
              rows={5}
              value={values.requirements}
              onChange={(event) => setDraft({ ...values, requirements: event.target.value })}
            />
          )}
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Due date"
            type="date"
            value={values.dueAt}
            hint="Leave empty for no deadline."
            onChange={(event) => setDraft({ ...values, dueAt: event.target.value })}
          />
          <Input
            label="Marked out of"
            type="number"
            min={1}
            value={values.maxScore}
            onChange={(event) => setDraft({ ...values, maxScore: Number(event.target.value) })}
          />
          <div className="flex items-end">
            <Checkbox
              label="Accept late work"
              description="Late submissions are flagged, not refused."
              checked={values.lateAllowed}
              onChange={(event) => setDraft({ ...values, lateAllowed: event.target.checked })}
            />
          </div>
        </div>

        <fieldset className="flex flex-col gap-1">
          <legend className="text-small text-ink mb-1 font-medium">How it may be submitted</legend>
          <div className="grid gap-1 sm:grid-cols-2">
            {(Object.keys(submissionTypeLabel) as SubmissionType[]).map((type) => (
              <Checkbox
                key={type}
                label={submissionTypeLabel[type]}
                checked={values.types.includes(type)}
                onChange={(event) =>
                  setDraft({
                    ...values,
                    types: event.target.checked
                      ? [...values.types, type]
                      : values.types.filter((entry) => entry !== type),
                  })
                }
              />
            ))}
          </div>
        </fieldset>

        <section aria-labelledby="assignment-resources-heading">
          <SectionHeader
            id="assignment-resources-heading"
            title="Starter resources"
            description="Templates, data files and reading the student begins from."
          />
          <Card>
            <CardContent>
              <ResourceManager
                resources={values.resources}
                onChange={(resources) => setDraft({ ...values, resources })}
              />
            </CardContent>
          </Card>
        </section>

        <section aria-labelledby="rubric-heading">
          <SectionHeader
            id="rubric-heading"
            title="Marking rubric"
            description="Weights must total 100%. The rubric is what the marker fills in."
            action={
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  setDraft({
                    ...values,
                    rubric: [
                      ...values.rubric,
                      {
                        id: `r${values.rubric.length + 1}-${Date.now().toString(36)}`,
                        title: '',
                        description: '',
                        weight: 0,
                      },
                    ],
                  })
                }
              >
                <Plus aria-hidden="true" />
                Add criterion
              </Button>
            }
          />

          {values.rubric.length === 0 ? (
            <Alert tone="warning" title="No rubric yet">
              An assignment without a rubric blocks publishing, and gives the marker nothing to mark
              against.
            </Alert>
          ) : (
            <div className="flex flex-col gap-3">
              {values.rubric.map((criterion, index) => (
                <Card key={criterion.id}>
                  <CardContent className="flex flex-col gap-3">
                    <div className="grid gap-3 sm:grid-cols-[1fr_7rem_auto]">
                      <Input
                        label={`Criterion ${index + 1}`}
                        value={criterion.title}
                        onChange={(event) =>
                          setDraft({
                            ...values,
                            rubric: values.rubric.map((entry) =>
                              entry.id === criterion.id
                                ? { ...entry, title: event.target.value }
                                : entry,
                            ),
                          })
                        }
                      />
                      <Input
                        label="Weight %"
                        type="number"
                        min={0}
                        max={100}
                        value={criterion.weight}
                        onChange={(event) =>
                          setDraft({
                            ...values,
                            rubric: values.rubric.map((entry) =>
                              entry.id === criterion.id
                                ? { ...entry, weight: Number(event.target.value) }
                                : entry,
                            ),
                          })
                        }
                      />
                      <div className="flex items-end">
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Remove criterion ${index + 1}`}
                          onClick={() =>
                            setDraft({
                              ...values,
                              rubric: values.rubric.filter((entry) => entry.id !== criterion.id),
                            })
                          }
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                    <Input
                      label="What earns the marks"
                      value={criterion.description}
                      onChange={(event) =>
                        setDraft({
                          ...values,
                          rubric: values.rubric.map((entry) =>
                            entry.id === criterion.id
                              ? { ...entry, description: event.target.value }
                              : entry,
                          ),
                        })
                      }
                    />
                  </CardContent>
                </Card>
              ))}
              <p className={weight === 100 ? 'text-small text-success' : 'text-small text-warning'}>
                Weights total {weight}%{weight === 100 ? '.' : ' — they must total 100%.'}
              </p>
            </div>
          )}
        </section>

        <div className="flex items-center gap-3">
          <Button type="submit" loading={save.isPending} disabled={draft === null}>
            Save assignment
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
    </div>
  )
}

// --- Practical lab ------------------------------------------------------------------

export function LabBuilderPage() {
  const { slug = '', itemId = '' } = useParams()
  const editor = useLabEditor(slug, itemId)
  const save = useSaveLab(slug, itemId)
  const queryClient = useQueryClient()
  const toast = useToast()

  const [draft, setDraft] = useState<{
    objectives: string
    tools: string
    deliverables: string
    minutes: number
    difficulty: 'beginner' | 'intermediate' | 'advanced'
    steps: Array<{ id: string; title: string; body: string; expected: string; hints: string }>
    checklist: Array<{ id: string; text: string; mandatory: boolean }>
    types: SubmissionType[]
    resources: Resource[]
  } | null>(null)
  useUnsavedChanges(draft !== null)

  if (editor.isPending) return <EditorSkeleton />

  if (editor.isError) {
    return (
      <ErrorState
        title="We could not open this lab"
        description={messageFor(editor.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.lab(slug, itemId) })
        }}
      />
    )
  }

  const { lab, courseTitle } = editor.data
  const values = draft ?? {
    objectives: lab.objectives.join('\n'),
    tools: lab.tools.join('\n'),
    deliverables: lab.deliverables.join('\n'),
    minutes: lab.minutes,
    difficulty: lab.difficulty,
    steps: lab.steps.map((step) => ({ ...step, hints: step.hints.join('\n') })),
    checklist: lab.checklist,
    types: lab.acceptedSubmissionTypes,
    resources: lab.starterResources,
  }

  return (
    <div className="flex flex-col gap-8">
      <EditorHeader
        slug={slug}
        courseTitle={courseTitle}
        title={lab.title}
        description={`${values.steps.length} steps · ${values.checklist.length} checklist items`}
        studentPath={`/learn/${slug}/lab/${itemId}`}
        dirty={draft !== null}
      />

      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault()
          save.mutate(
            {
              title: lab.title,
              objectives: values.objectives.split('\n'),
              difficulty: values.difficulty,
              minutes: Number(values.minutes),
              tools: values.tools.split('\n'),
              prerequisites: lab.prerequisites,
              starterResources: values.resources,
              steps: values.steps.map((step) => ({
                id: step.id,
                title: step.title,
                body: step.body,
                expected: step.expected,
                hints: step.hints.split('\n').filter(Boolean),
              })),
              checklist: values.checklist,
              deliverables: values.deliverables.split('\n'),
              acceptedSubmissionTypes: values.types,
            },
            {
              onSuccess: () => {
                setDraft(null)
                toast.success('Lab saved')
              },
              onError: (error) => toast.error('That did not save', messageFor(error)),
            },
          )
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Objectives" hint="One per line.">
            {(props) => (
              <Textarea
                {...props}
                rows={4}
                value={values.objectives}
                onChange={(event) => setDraft({ ...values, objectives: event.target.value })}
              />
            )}
          </Field>
          <Field label="Tools required" hint="One per line.">
            {(props) => (
              <Textarea
                {...props}
                rows={4}
                value={values.tools}
                onChange={(event) => setDraft({ ...values, tools: event.target.value })}
              />
            )}
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Difficulty">
            {(props) => (
              <Select
                {...props}
                value={values.difficulty}
                onChange={(event) =>
                  setDraft({
                    ...values,
                    difficulty: event.target.value as 'beginner' | 'intermediate' | 'advanced',
                  })
                }
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </Select>
            )}
          </Field>
          <Input
            label="Estimated minutes"
            type="number"
            min={5}
            value={values.minutes}
            onChange={(event) => setDraft({ ...values, minutes: Number(event.target.value) })}
          />
        </div>

        <section aria-labelledby="steps-heading">
          <SectionHeader
            id="steps-heading"
            title="Steps"
            description="Every step states what the learner should see when it worked."
            action={
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  setDraft({
                    ...values,
                    steps: [
                      ...values.steps,
                      {
                        id: `s${values.steps.length + 1}-${Date.now().toString(36)}`,
                        title: '',
                        body: '',
                        expected: '',
                        hints: '',
                      },
                    ],
                  })
                }
              >
                <Plus aria-hidden="true" />
                Add step
              </Button>
            }
          />
          <ol className="flex flex-col gap-3">
            {values.steps.map((step, index) => (
              <li key={step.id}>
                <Card>
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-caption text-subtle font-semibold tracking-wide uppercase">
                        Step {index + 1}
                      </p>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Remove step ${index + 1}`}
                        onClick={() =>
                          setDraft({
                            ...values,
                            steps: values.steps.filter((entry) => entry.id !== step.id),
                          })
                        }
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                    <Input
                      label="Title"
                      value={step.title}
                      onChange={(event) =>
                        setDraft({
                          ...values,
                          steps: values.steps.map((entry) =>
                            entry.id === step.id ? { ...entry, title: event.target.value } : entry,
                          ),
                        })
                      }
                    />
                    <Field label="Instructions">
                      {(props) => (
                        <Textarea
                          {...props}
                          rows={3}
                          value={step.body}
                          onChange={(event) =>
                            setDraft({
                              ...values,
                              steps: values.steps.map((entry) =>
                                entry.id === step.id
                                  ? { ...entry, body: event.target.value }
                                  : entry,
                              ),
                            })
                          }
                        />
                      )}
                    </Field>
                    <Input
                      label="Expected result"
                      value={step.expected}
                      onChange={(event) =>
                        setDraft({
                          ...values,
                          steps: values.steps.map((entry) =>
                            entry.id === step.id
                              ? { ...entry, expected: event.target.value }
                              : entry,
                          ),
                        })
                      }
                    />
                    <Field label="Hints" hint="One per line, revealed one at a time.">
                      {(props) => (
                        <Textarea
                          {...props}
                          rows={2}
                          value={step.hints}
                          onChange={(event) =>
                            setDraft({
                              ...values,
                              steps: values.steps.map((entry) =>
                                entry.id === step.id
                                  ? { ...entry, hints: event.target.value }
                                  : entry,
                              ),
                            })
                          }
                        />
                      )}
                    </Field>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="lab-resources-heading">
          <SectionHeader
            id="lab-resources-heading"
            title="Starter materials"
            description="What the learner needs before step one."
          />
          <Card>
            <CardContent>
              <ResourceManager
                resources={values.resources}
                onChange={(resources) => setDraft({ ...values, resources })}
              />
            </CardContent>
          </Card>
        </section>

        <section aria-labelledby="checklist-heading">
          <SectionHeader
            id="checklist-heading"
            title="Completion checklist"
            description="Mandatory items must be ticked before the lab can be submitted."
            action={
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  setDraft({
                    ...values,
                    checklist: [
                      ...values.checklist,
                      {
                        id: `c${values.checklist.length + 1}-${Date.now().toString(36)}`,
                        text: '',
                        mandatory: true,
                      },
                    ],
                  })
                }
              >
                <Plus aria-hidden="true" />
                Add item
              </Button>
            }
          />
          <div className="flex flex-col gap-2">
            {values.checklist.map((entry, index) => (
              <div key={entry.id} className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    label={`Checklist item ${index + 1}`}
                    value={entry.text}
                    onChange={(event) =>
                      setDraft({
                        ...values,
                        checklist: values.checklist.map((candidate) =>
                          candidate.id === entry.id
                            ? { ...candidate, text: event.target.value }
                            : candidate,
                        ),
                      })
                    }
                  />
                </div>
                <Checkbox
                  label="Mandatory"
                  checked={entry.mandatory}
                  onChange={(event) =>
                    setDraft({
                      ...values,
                      checklist: values.checklist.map((candidate) =>
                        candidate.id === entry.id
                          ? { ...candidate, mandatory: event.target.checked }
                          : candidate,
                      ),
                    })
                  }
                />
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Remove checklist item ${index + 1}`}
                  onClick={() =>
                    setDraft({
                      ...values,
                      checklist: values.checklist.filter((candidate) => candidate.id !== entry.id),
                    })
                  }
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>
        </section>

        <Field label="Deliverables" hint="One per line. What they hand in.">
          {(props) => (
            <Textarea
              {...props}
              rows={3}
              value={values.deliverables}
              onChange={(event) => setDraft({ ...values, deliverables: event.target.value })}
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
                checked={values.types.includes(type)}
                onChange={(event) =>
                  setDraft({
                    ...values,
                    types: event.target.checked
                      ? [...values.types, type]
                      : values.types.filter((entry) => entry !== type),
                  })
                }
              />
            ))}
          </div>
        </fieldset>

        <div className="flex items-center gap-3">
          <Button type="submit" loading={save.isPending} disabled={draft === null}>
            Save lab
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
    </div>
  )
}
