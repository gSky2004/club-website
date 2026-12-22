import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'

import { cn } from '@/lib/cn'

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  /** Hide the label visually but keep it for assistive technology. */
  hideLabel?: boolean
  hint?: string
  /** Replaces the hint and marks the field invalid. */
  error?: string
  leadingIcon?: ReactNode
  id?: string
}

export function Input({
  label,
  hideLabel = false,
  hint,
  error,
  leadingIcon,
  className,
  id,
  required,
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const describedById = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className={cn('text-small text-ink font-medium', hideLabel && 'sr-only')}
      >
        {label}
        {required ? (
          <span className="text-danger" aria-hidden="true">
            {' '}
            *
          </span>
        ) : null}
      </label>

      <div className="relative">
        {leadingIcon ? (
          <span
            className="text-subtle pointer-events-none absolute inset-y-0 left-3 flex items-center [&_svg]:size-4"
            aria-hidden="true"
          >
            {leadingIcon}
          </span>
        ) : null}
        <input
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedById}
          className={cn(
            'bg-surface text-body text-ink h-10 w-full rounded-md border px-3',
            'placeholder:text-subtle',
            'transition-colors duration-[var(--duration-state)]',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]',
            'disabled:bg-sunken disabled:text-subtle disabled:cursor-not-allowed',
            error ? 'border-danger' : 'border-control',
            leadingIcon && 'pl-9',
            className,
          )}
          {...props}
        />
      </div>

      {error ? (
        <p id={`${inputId}-error`} className="text-small text-danger flex items-center gap-1.5">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-small text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
