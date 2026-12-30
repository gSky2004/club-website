import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import {
  BookmarkPlus,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  HelpCircle,
  Library,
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
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toast-context'
import { QuestionEditor } from '@/features/instructor/components/question-editor'
import { blankQuestion } from '@/features/instructor/lib/blank-question'
import {
  useAddToBank,
  useDeleteQuestion,
  useImportQuestion,
  useMoveQuestion,
  useQuestionBank,
  useQuizEditor,
  useSaveQuestion,
  useSaveQuizSettings,
} from '@/features/instructor/hooks/use-instructor'
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes'
import { messageFor } from '@/services/api/error'
import { queryKeys } from '@/services/query-keys'
import { questionTypeLabel, type Question } from '@/types/assessment'

export function QuizBuilderPage() {
  const { slug = '', itemId = '' } = useParams()
  const editor = useQuizEditor(slug, itemId)
  const queryClient = useQueryClient()

  if (editor.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-40" />
        <Skeleton className="h-64" />
      </div>
    )
  }

  if (editor.isError) {
    return (
      <ErrorState
        title="We could not open this quiz"
        description={messageFor(editor.error)}
        onRetry={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.instructor.quiz(slug, itemId) })
        }}
      />
    )
  }

  const { quiz, courseTitle, lessonOptions } = editor.data
  const totalMarks = quiz.questions.reduce((sum, question) => sum + question.marks, 0)

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link
          to={`/teach/courses/${slug}`}
          className="text-caption text-subtle hover:text-ink inline-flex w-fit items-center gap-1"
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          {courseTitle}
        </Link>
        <PageHeader
          title={quiz.title}
          description={`${quiz.questions.length} questions · ${totalMarks} marks · pass at ${quiz.passingScore}%`}
          actions={
            <Button asChild variant="secondary">
              <Link to={`/learn/${slug}/quiz/${itemId}`}>Student view</Link>
            </Button>
          }
        />
      </div>

      {quiz.questions.length === 0 ? (
        <Alert tone="warning" title="This quiz has no questions">
          A quiz with no questions blocks the course from being published.
        </Alert>
      ) : null}

      <QuizSettingsForm slug={slug} itemId={itemId} />

      <section aria-labelledby="questions-heading">
        <SectionHeader
          id="questions-heading"
          title="Questions"
          description="Order is the order the learner sees. Answer keys never leave this screen."
          action={<QuestionActions slug={slug} itemId={itemId} />}
        />

        {quiz.questions.length === 0 ? (
          <EmptyState
            icon={<HelpCircle aria-hidden="true" />}
            title="No questions yet"
            description="Write one, or import a question from the bank."
          />
        ) : (
          <ol className="flex flex-col gap-3">
            {quiz.questions.map((question, index) => (
              <li key={question.id}>
                <QuestionCard
                  slug={slug}
                  itemId={itemId}
                  question={question}
                  index={index}
                  total={quiz.questions.length}
                  lessonOptions={lessonOptions}
                  courseSlug={quiz.courseSlug}
                />
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}

function QuizSettingsForm({ slug, itemId }: { slug: string; itemId: string }) {
  const editor = useQuizEditor(slug, itemId)
  const save = useSaveQuizSettings(slug, itemId)
  const toast = useToast()
  const [draft, setDraft] = useState<{
    title: string
    instructions: string
    timeLimitMinutes: string
    attemptLimit: number
    passingScore: number
  } | null>(null)

  useUnsavedChanges(draft !== null)

  if (!editor.data) return null
  const quiz = editor.data.quiz

  const values = draft ?? {
    title: quiz.title,
    instructions: quiz.instructions,
    timeLimitMinutes: quiz.timeLimitMinutes === null ? '' : String(quiz.timeLimitMinutes),
    attemptLimit: quiz.attemptLimit,
    passingScore: quiz.passingScore,
  }

  return (
    <section aria-labelledby="settings-heading">
      <SectionHeader
        id="settings-heading"
        title="Quiz settings"
        description="Shown on the instructions screen before a learner starts."
      />
      <Card>
        <CardContent>
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              save.mutate(
                {
                  title: values.title,
                  instructions: values.instructions,
                  timeLimitMinutes:
                    values.timeLimitMinutes === '' ? null : Number(values.timeLimitMinutes),
                  attemptLimit: Number(values.attemptLimit),
                  passingScore: Number(values.passingScore),
                },
                {
                  onSuccess: () => {
                    setDraft(null)
                    toast.success('Settings saved')
                  },
                  onError: (error) => toast.error('That did not save', messageFor(error)),
                },
              )
            }}
          >
            <Input
              label="Title"
              value={values.title}
              onChange={(event) => setDraft({ ...values, title: event.target.value })}
            />

            <Field label="Instructions" hint="What the learner should know before starting.">
              {(props) => (
                <Textarea
                  {...props}
                  rows={3}
                  value={values.instructions}
                  onChange={(event) => setDraft({ ...values, instructions: event.target.value })}
                />
              )}
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Time limit, minutes"
                type="number"
                min={0}
                hint="Leave empty for no limit."
                value={values.timeLimitMinutes}
                onChange={(event) => setDraft({ ...values, timeLimitMinutes: event.target.value })}
              />
              <Input
                label="Attempts allowed"
                type="number"
                min={1}
                value={values.attemptLimit}
                onChange={(event) =>
                  setDraft({ ...values, attemptLimit: Number(event.target.value) })
                }
              />
              <Input
                label="Pass mark, percent"
                type="number"
                min={0}
                max={100}
                value={values.passingScore}
                onChange={(event) =>
                  setDraft({ ...values, passingScore: Number(event.target.value) })
                }
              />
            </div>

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
  )
}

function QuestionActions({ slug, itemId }: { slug: string; itemId: string }) {
  const editor = useQuizEditor(slug, itemId)
  const save = useSaveQuestion(slug, itemId)
  const importQuestion = useImportQuestion(slug, itemId)
  const bank = useQuestionBank({})
  const toast = useToast()
  const [adding, setAdding] = useState(false)

  if (!editor.data) return null

  return (
    <div className="flex gap-2">
      <Dialog>
        <DialogTrigger asChild>
          <Button size="sm" variant="secondary">
            <Library aria-hidden="true" />
            From bank
          </Button>
        </DialogTrigger>
        <DialogContent
          title="Import from the question bank"
          description="A copy is added, so editing it here never changes the banked original."
        >
          {bank.isPending ? (
            <Skeleton className="h-32" />
          ) : bank.isError ? (
            <ErrorState description={messageFor(bank.error)} />
          ) : bank.data.length === 0 ? (
            <EmptyState
              title="The bank is empty"
              description="Save a question to the bank from any quiz to reuse it later."
            />
          ) : (
            <ul className="divide-y divide-[var(--color-line)]">
              {bank.data.map((entry) => (
                <li key={entry.id} className="flex items-start gap-3 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="text-small text-ink block">{entry.question.prompt}</span>
                    <span className="text-caption text-subtle block">
                      {questionTypeLabel[entry.question.type]} · {entry.question.marks} marks ·{' '}
                      {entry.courseTitle}
                    </span>
                  </span>
                  <DialogClose asChild>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        importQuestion.mutate(entry.id, {
                          onSuccess: () => toast.success('Question imported'),
                          onError: (error) => toast.error('That did not work', messageFor(error)),
                        })
                      }
                    >
                      Add
                    </Button>
                  </DialogClose>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>

      {adding ? null : (
        <Button size="sm" onClick={() => setAdding(true)}>
          <Plus aria-hidden="true" />
          New question
        </Button>
      )}

      {adding ? (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setAdding(false)
          }}
        >
          <DialogContent title="New question">
            <QuestionEditor
              question={blankQuestion('multiple_choice', '')}
              saving={save.isPending}
              lessonOptions={editor.data.lessonOptions}
              onCancel={() => setAdding(false)}
              onSave={(question) =>
                save.mutate(question, {
                  onSuccess: () => {
                    setAdding(false)
                    toast.success('Question added')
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

function QuestionCard({
  slug,
  itemId,
  question,
  index,
  total,
  lessonOptions,
  courseSlug,
}: {
  slug: string
  itemId: string
  question: Question
  index: number
  total: number
  lessonOptions: Array<{ itemId: string; title: string }>
  courseSlug: string
}) {
  const save = useSaveQuestion(slug, itemId)
  const remove = useDeleteQuestion(slug, itemId)
  const move = useMoveQuestion(slug, itemId)
  const addToBank = useAddToBank()
  const toast = useToast()
  const [editing, setEditing] = useState(false)

  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-small text-ink font-medium">
              <span className="text-subtle">{index + 1}.</span>{' '}
              {question.prompt || 'Untitled question'}
            </p>
            <p className="text-caption text-subtle">
              {questionTypeLabel[question.type]} · {question.marks} marks
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Badge>{questionTypeLabel[question.type]}</Badge>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Move question ${index + 1} up`}
              disabled={index === 0 || move.isPending}
              onClick={() => move.mutate({ questionId: question.id, direction: 'up' })}
            >
              <ChevronUp aria-hidden="true" />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Move question ${index + 1} down`}
              disabled={index === total - 1 || move.isPending}
              onClick={() => move.mutate({ questionId: question.id, direction: 'down' })}
            >
              <ChevronDown aria-hidden="true" />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Save question ${index + 1} to the bank`}
              title="Save to the question bank"
              loading={addToBank.isPending}
              onClick={() =>
                addToBank.mutate(
                  { courseSlug, question, tags: [] },
                  {
                    onSuccess: () => toast.success('Saved to the bank'),
                    onError: (error) => toast.error('That did not work', messageFor(error)),
                  },
                )
              }
            >
              <BookmarkPlus aria-hidden="true" />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Edit question ${index + 1}`}
              onClick={() => setEditing(true)}
            >
              <Pencil aria-hidden="true" />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Delete question ${index + 1}`}
              onClick={() =>
                remove.mutate(question.id, {
                  onSuccess: () => toast.success('Question deleted'),
                  onError: (error) => toast.error('That did not work', messageFor(error)),
                })
              }
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </div>
        </div>

        {editing ? (
          <Dialog
            open
            onOpenChange={(open) => {
              if (!open) setEditing(false)
            }}
          >
            <DialogContent title={`Edit question ${index + 1}`}>
              <QuestionEditor
                question={question}
                saving={save.isPending}
                lessonOptions={lessonOptions}
                onCancel={() => setEditing(false)}
                onSave={(updated) =>
                  save.mutate(updated, {
                    onSuccess: () => {
                      setEditing(false)
                      toast.success('Question saved')
                    },
                    onError: (error) => toast.error('That did not save', messageFor(error)),
                  })
                }
              />
            </DialogContent>
          </Dialog>
        ) : null}
      </CardContent>
    </Card>
  )
}
