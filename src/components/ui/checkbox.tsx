import type { InputHTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/cn'

/**
 * A native checkbox with a generous hit area. Native keeps the control familiar to screen
 * readers and to the browser's own form handling.
 */
export function Checkbox({
  label,
  description,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode; description?: string }) {
  return (
    <label
      className={cn(
        'hover:bg-sunken flex cursor-pointer items-start gap-3 rounded-md p-2 transition-colors',
        props.disabled && 'cursor-not-allowed opacity-60 hover:bg-transparent',
        className,
      )}
    >
      <input
        type="checkbox"
        className="border-control mt-0.5 size-4 shrink-0 cursor-pointer rounded-sm accent-[var(--color-primary)]"
        {...props}
      />
      <span className="min-w-0">
        <span className="text-small text-ink block">{label}</span>
        {description ? <span className="text-caption text-muted block">{description}</span> : null}
      </span>
    </label>
  )
}

/** A checkbox styled as a selectable chip, for multi-select lists such as interests. */
export function CheckboxChip({
  label,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label
      className={cn(
        'text-small inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 transition-colors',
        'border-line text-muted hover:border-control hover:text-ink',
        'has-checked:border-primary has-checked:bg-primary-subtle has-checked:text-primary',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--color-focus)]',
        className,
      )}
    >
      <input
        type="checkbox"
        className="border-control size-4 cursor-pointer rounded-sm accent-[var(--color-primary)]"
        {...props}
      />
      {label}
    </label>
  )
}
