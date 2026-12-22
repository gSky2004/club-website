import { useId, type ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'

import { cn } from '@/lib/cn'

/**
 * Wraps a control with its label, hint and error, wiring aria-describedby and
 * aria-invalid so the relationship is real and not just visual (NFR-002).
 */
export function Field({
  label,
  hint,
  error,
  required,
  hideLabel,
  className,
  children,
}: {
  label: string
  hint?: string
  error?: string | undefined
  required?: boolean
  hideLabel?: boolean
  className?: string
  children: (props: {
    id: string
    'aria-describedby': string | undefined
    'aria-invalid': true | undefined
    required: boolean | undefined
  }) => ReactNode
}) {
  const id = useId()
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className={cn('text-small text-ink font-medium', hideLabel && 'sr-only')}>
        {label}
        {required ? (
          <span className="text-danger" aria-hidden="true">
            {' '}
            *
          </span>
        ) : null}
      </label>

      {children({
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
        required: required || undefined,
      })}

      {error ? (
        <p id={`${id}-error`} className="text-small text-danger flex items-start gap-1.5">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-small text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export const controlClass =
  'w-full rounded-md border bg-surface px-3 text-body text-ink placeholder:text-subtle transition-colors duration-[var(--duration-state)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] disabled:cursor-not-allowed disabled:bg-sunken disabled:text-subtle aria-[invalid]:border-danger'
