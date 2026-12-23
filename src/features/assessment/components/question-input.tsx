import { useId } from 'react'

import { Field } from '@/components/ui/field'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/cn'
import type { AnswerValue, DeliveredQuestion } from '@/types/assessment'

/**
 * Renders one question of any supported type (FR-501).
 *
 * Every control is a native input inside a label, so keyboard behaviour, grouping and
 * screen-reader announcement come from the browser rather than from us.
 */
export function QuestionInput({
  question,
  answer,
  onChange,
  onToggleOption,
  disabled,
}: {
  question: DeliveredQuestion
  answer: AnswerValue | undefined
  onChange: (value: AnswerValue) => void
  /** Select-all questions report one option at a time, so quick taps cannot race. */
  onToggleOption?: (optionId: string, checked: boolean) => void
  disabled?: boolean
}) {
  const groupName = useId()

  switch (question.type) {
    case 'multiple_choice': {
      const selected = answer?.kind === 'option' ? answer.optionId : ''

      return (
        <fieldset className="flex flex-col gap-2" disabled={disabled}>
          <legend className="sr-only">Choose one answer</legend>
          {question.options.map((option) => (
            <label
              key={option.id}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors',
                selected === option.id
                  ? 'border-primary bg-primary-subtle'
                  : 'border-line hover:border-control',
              )}
            >
              <input
                type="radio"
                name={groupName}
                value={option.id}
                checked={selected === option.id}
                onChange={() => onChange({ kind: 'option', optionId: option.id })}
                className="border-control mt-0.5 size-4 shrink-0 cursor-pointer accent-[var(--color-primary)]"
              />
              <span className="text-small text-ink">{option.text}</span>
            </label>
          ))}
        </fieldset>
      )
    }

    case 'multiple_select': {
      const selected = answer?.kind === 'options' ? answer.optionIds : []

      return (
        <fieldset className="flex flex-col gap-2" disabled={disabled}>
          <legend className="text-subtle text-caption mb-1">Select all that apply</legend>
          {question.options.map((option) => {
            const checked = selected.includes(option.id)
            return (
              <label
                key={option.id}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors',
                  checked ? 'border-primary bg-primary-subtle' : 'border-line hover:border-control',
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(event) => {
                    if (onToggleOption) {
                      onToggleOption(option.id, event.target.checked)
                      return
                    }
                    onChange({
                      kind: 'options',
                      optionIds: event.target.checked
                        ? [...selected, option.id]
                        : selected.filter((id) => id !== option.id),
                    })
                  }}
                  className="border-control mt-0.5 size-4 shrink-0 cursor-pointer rounded-sm accent-[var(--color-primary)]"
                />
                <span className="text-small text-ink">{option.text}</span>
              </label>
            )
          })}
        </fieldset>
      )
    }

    case 'true_false': {
      const value = answer?.kind === 'boolean' ? answer.value : undefined

      return (
        <fieldset className="flex gap-2" disabled={disabled}>
          <legend className="sr-only">True or false</legend>
          {[
            { label: 'True', boolValue: true },
            { label: 'False', boolValue: false },
          ].map((option) => (
            <label
              key={option.label}
              className={cn(
                'text-small flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border p-3 transition-colors',
                value === option.boolValue
                  ? 'border-primary bg-primary-subtle text-primary font-medium'
                  : 'border-line text-muted hover:border-control',
              )}
            >
              <input
                type="radio"
                name={groupName}
                checked={value === option.boolValue}
                onChange={() => onChange({ kind: 'boolean', value: option.boolValue })}
                className="border-control size-4 cursor-pointer accent-[var(--color-primary)]"
              />
              {option.label}
            </label>
          ))}
        </fieldset>
      )
    }

    case 'fill_blank': {
      const value = answer?.kind === 'text' ? answer.value : ''
      const [before, after] = question.template.split('___')

      return (
        <p className="text-body text-ink flex flex-wrap items-center gap-2">
          <span>{before}</span>
          <input
            type="text"
            value={value}
            disabled={disabled}
            onChange={(event) => onChange({ kind: 'text', value: event.target.value })}
            aria-label="Your answer"
            className="border-control bg-surface text-body text-ink h-10 w-40 rounded-md border px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
          />
          <span>{after}</span>
        </p>
      )
    }

    case 'short_answer': {
      const value = answer?.kind === 'text' ? answer.value : ''

      return (
        <Field label="Your answer" hint={question.guidance}>
          {(props) => (
            <Textarea
              {...props}
              rows={5}
              value={value}
              disabled={disabled}
              onChange={(event) => onChange({ kind: 'text', value: event.target.value })}
            />
          )}
        </Field>
      )
    }

    case 'code': {
      const value = answer?.kind === 'text' ? answer.value : (question.starterCode ?? '')

      return (
        <Field
          label={`Your answer (${question.language})`}
          hint="Your code is read by an instructor. It is never run by the platform."
        >
          {(props) => (
            <Textarea
              {...props}
              rows={10}
              spellCheck={false}
              value={value}
              disabled={disabled}
              onChange={(event) => onChange({ kind: 'text', value: event.target.value })}
              className="text-small font-mono"
            />
          )}
        </Field>
      )
    }

    case 'matching': {
      const pairs = answer?.kind === 'matching' ? answer.pairs : {}

      return (
        <div className="flex flex-col gap-3">
          {question.pairs.map((pair) => (
            <div key={pair.id} className="grid gap-2 sm:grid-cols-[1fr_1.4fr] sm:items-center">
              <p className="text-small text-ink font-medium">{pair.left}</p>
              <Field label={`Match for ${pair.left}`} hideLabel>
                {(props) => (
                  <Select
                    {...props}
                    value={pairs[pair.id] ?? ''}
                    disabled={disabled}
                    onChange={(event) =>
                      onChange({
                        kind: 'matching',
                        pairs: { ...pairs, [pair.id]: event.target.value },
                      })
                    }
                  >
                    <option value="">Choose…</option>
                    {question.choices.map((choice) => (
                      <option key={choice} value={choice}>
                        {choice}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
          ))}
        </div>
      )
    }

    default:
      return null
  }
}
