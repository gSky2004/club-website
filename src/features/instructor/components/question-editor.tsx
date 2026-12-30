import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { blankQuestion } from '@/features/instructor/lib/blank-question'
import {
  questionTypeLabel,
  type ChoiceOption,
  type MatchingPair,
  type Question,
  type QuestionType,
} from '@/types/assessment'

function nextOptionId(options: ChoiceOption[]): string {
  return String.fromCharCode(97 + options.length)
}

/**
 * Edits one question of any of the seven supported types.
 *
 * The author always sees the answer key here; the learner never does. Keeping these on
 * separate screens is what makes ADR-019 enforceable rather than a convention.
 */
export function QuestionEditor({
  question,
  saving,
  lessonOptions,
  onSave,
  onCancel,
}: {
  question: Question
  saving: boolean
  lessonOptions: Array<{ itemId: string; title: string }>
  onSave: (question: Question) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = useState<Question>(question)

  function patch(changes: Partial<Question>) {
    setDraft({ ...draft, ...changes } as Question)
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        onSave(draft)
      }}
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <Field label="Type" hint="Changing the type starts the question again.">
          {(props) => (
            <Select
              {...props}
              value={draft.type}
              onChange={(event) =>
                setDraft(blankQuestion(event.target.value as QuestionType, draft.id))
              }
            >
              {(Object.keys(questionTypeLabel) as QuestionType[]).map((type) => (
                <option key={type} value={type}>
                  {questionTypeLabel[type]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Input
          label="Marks"
          type="number"
          min={1}
          value={draft.marks}
          onChange={(event) => patch({ marks: Number(event.target.value) })}
        />
      </div>

      <Field label="Prompt" required>
        {(props) => (
          <Textarea
            {...props}
            rows={2}
            value={draft.prompt}
            onChange={(event) => patch({ prompt: event.target.value })}
          />
        )}
      </Field>

      {draft.type === 'multiple_choice' || draft.type === 'multiple_select' ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-small text-ink font-medium">
            Options
            <span className="text-caption text-subtle ml-2 font-normal">
              {draft.type === 'multiple_choice'
                ? 'Mark the one correct option'
                : 'Mark every correct option'}
            </span>
          </legend>

          {draft.options.map((option, index) => (
            <div key={option.id} className="flex items-end gap-2">
              <div className="flex-1">
                <Input
                  label={`Option ${index + 1}`}
                  value={option.text}
                  onChange={(event) => {
                    const options = draft.options.map((candidate) =>
                      candidate.id === option.id
                        ? { ...candidate, text: event.target.value }
                        : candidate,
                    )
                    patch({ options } as Partial<Question>)
                  }}
                />
              </div>

              {draft.type === 'multiple_choice' ? (
                <label className="flex h-10 items-center gap-2 px-1">
                  <input
                    type="radio"
                    name={`correct-${draft.id}`}
                    className="size-4 accent-[var(--color-primary)]"
                    checked={draft.correctOptionId === option.id}
                    onChange={() => patch({ correctOptionId: option.id } as Partial<Question>)}
                  />
                  <span className="text-caption text-muted">Correct</span>
                </label>
              ) : (
                <label className="flex h-10 items-center gap-2 px-1">
                  <input
                    type="checkbox"
                    className="size-4 accent-[var(--color-primary)]"
                    checked={draft.correctOptionIds.includes(option.id)}
                    onChange={(event) =>
                      patch({
                        correctOptionIds: event.target.checked
                          ? [...draft.correctOptionIds, option.id]
                          : draft.correctOptionIds.filter((entry) => entry !== option.id),
                      } as Partial<Question>)
                    }
                  />
                  <span className="text-caption text-muted">Correct</span>
                </label>
              )}

              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Remove option ${index + 1}`}
                disabled={draft.options.length <= 2}
                onClick={() =>
                  patch({
                    options: draft.options.filter((candidate) => candidate.id !== option.id),
                  } as Partial<Question>)
                }
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          ))}

          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="w-fit"
            onClick={() =>
              patch({
                options: [...draft.options, { id: nextOptionId(draft.options), text: '' }],
              } as Partial<Question>)
            }
          >
            <Plus aria-hidden="true" />
            Add option
          </Button>

          {draft.type === 'multiple_select' ? (
            <Checkbox
              label="Award partial credit"
              description="Off means all or nothing, which is the default (BR-047)."
              checked={draft.partialCredit ?? false}
              onChange={(event) =>
                patch({ partialCredit: event.target.checked } as Partial<Question>)
              }
            />
          ) : null}
        </fieldset>
      ) : null}

      {draft.type === 'true_false' ? (
        <Field label="Correct answer">
          {(props) => (
            <Select
              {...props}
              value={draft.correctAnswer ? 'true' : 'false'}
              onChange={(event) =>
                patch({ correctAnswer: event.target.value === 'true' } as Partial<Question>)
              }
            >
              <option value="true">True</option>
              <option value="false">False</option>
            </Select>
          )}
        </Field>
      ) : null}

      {draft.type === 'fill_blank' ? (
        <>
          <Input
            label="Sentence"
            hint="Use ___ where the gap goes."
            value={draft.template}
            onChange={(event) => patch({ template: event.target.value } as Partial<Question>)}
          />
          <Field label="Accepted answers" hint="One per line. Matching ignores case by default.">
            {(props) => (
              <Textarea
                {...props}
                rows={3}
                value={draft.acceptedAnswers.join('\n')}
                onChange={(event) =>
                  patch({ acceptedAnswers: event.target.value.split('\n') } as Partial<Question>)
                }
              />
            )}
          </Field>
          <Checkbox
            label="Case sensitive"
            checked={draft.caseSensitive ?? false}
            onChange={(event) =>
              patch({ caseSensitive: event.target.checked } as Partial<Question>)
            }
          />
        </>
      ) : null}

      {draft.type === 'short_answer' ? (
        <>
          <Input
            label="Guidance for the student"
            hint="How long an answer you expect."
            value={draft.guidance}
            onChange={(event) => patch({ guidance: event.target.value } as Partial<Question>)}
          />
          <Field
            label="Model answer"
            required
            hint="Whoever marks this reads it beside the student's answer."
          >
            {(props) => (
              <Textarea
                {...props}
                rows={4}
                value={draft.modelAnswer}
                onChange={(event) =>
                  patch({ modelAnswer: event.target.value } as Partial<Question>)
                }
              />
            )}
          </Field>
        </>
      ) : null}

      {draft.type === 'code' ? (
        <>
          <Input
            label="Language"
            value={draft.language}
            onChange={(event) => patch({ language: event.target.value } as Partial<Question>)}
          />
          <Field label="Starter code" hint="Optional. Appears in the editor when they begin.">
            {(props) => (
              <Textarea
                {...props}
                rows={3}
                className="font-mono"
                value={draft.starterCode ?? ''}
                onChange={(event) =>
                  patch({ starterCode: event.target.value } as Partial<Question>)
                }
              />
            )}
          </Field>
          <Field label="Model answer" required hint="Code is read by a human, never executed.">
            {(props) => (
              <Textarea
                {...props}
                rows={5}
                className="font-mono"
                value={draft.modelAnswer}
                onChange={(event) =>
                  patch({ modelAnswer: event.target.value } as Partial<Question>)
                }
              />
            )}
          </Field>
        </>
      ) : null}

      {draft.type === 'matching' ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-small text-ink font-medium">
            Pairs
            <span className="text-caption text-subtle ml-2 font-normal">
              Marked proportionally, one share per pair
            </span>
          </legend>
          {draft.pairs.map((pair, index) => (
            <div key={pair.id} className="flex items-end gap-2">
              <div className="flex-1">
                <Input
                  label={`Left ${index + 1}`}
                  value={pair.left}
                  onChange={(event) => {
                    const pairs: MatchingPair[] = draft.pairs.map((candidate) =>
                      candidate.id === pair.id
                        ? { ...candidate, left: event.target.value }
                        : candidate,
                    )
                    patch({ pairs } as Partial<Question>)
                  }}
                />
              </div>
              <div className="flex-1">
                <Input
                  label={`Right ${index + 1}`}
                  value={pair.right}
                  onChange={(event) => {
                    const pairs: MatchingPair[] = draft.pairs.map((candidate) =>
                      candidate.id === pair.id
                        ? { ...candidate, right: event.target.value }
                        : candidate,
                    )
                    patch({ pairs } as Partial<Question>)
                  }}
                />
              </div>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={`Remove pair ${index + 1}`}
                disabled={draft.pairs.length <= 2}
                onClick={() =>
                  patch({
                    pairs: draft.pairs.filter((candidate) => candidate.id !== pair.id),
                  } as Partial<Question>)
                }
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="w-fit"
            onClick={() =>
              patch({
                pairs: [...draft.pairs, { id: `p${draft.pairs.length + 1}`, left: '', right: '' }],
              } as Partial<Question>)
            }
          >
            <Plus aria-hidden="true" />
            Add pair
          </Button>
        </fieldset>
      ) : null}

      <Field
        label="Explanation"
        hint="Shown after submission, so a wrong answer teaches something (FR-511)."
      >
        {(props) => (
          <Textarea
            {...props}
            rows={2}
            value={draft.explanation}
            onChange={(event) => patch({ explanation: event.target.value })}
          />
        )}
      </Field>

      {lessonOptions.length > 0 ? (
        <fieldset className="flex flex-col gap-1">
          <legend className="text-small text-ink mb-1 font-medium">
            Revision lessons
            <span className="text-caption text-subtle ml-2 font-normal">
              Suggested when this question is answered wrongly
            </span>
          </legend>
          <div className="grid gap-1 sm:grid-cols-2">
            {lessonOptions.map((option) => (
              <Checkbox
                key={option.itemId}
                label={option.title}
                checked={(draft.revisionItemIds ?? []).includes(option.itemId)}
                onChange={(event) =>
                  patch({
                    revisionItemIds: event.target.checked
                      ? [...(draft.revisionItemIds ?? []), option.itemId]
                      : (draft.revisionItemIds ?? []).filter((entry) => entry !== option.itemId),
                  })
                }
              />
            ))}
          </div>
        </fieldset>
      ) : null}

      <div className="flex gap-2">
        <Button type="submit" loading={saving}>
          Save question
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
