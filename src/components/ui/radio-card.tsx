import type { InputHTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/cn'

/**
 * A radio presented as a selectable card, for choices that need explaining — skill level,
 * learning path. The native input keeps arrow-key navigation and grouping intact.
 */
export function RadioCard({
  label,
  description,
  icon,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string
  description?: string
  icon?: ReactNode
}) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors',
        'border-line hover:border-control',
        'has-checked:border-primary has-checked:bg-primary-subtle',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--color-focus)]',
        className,
      )}
    >
      <input
        type="radio"
        className="border-control mt-1 size-4 shrink-0 cursor-pointer accent-[var(--color-primary)]"
        {...props}
      />
      <span className="min-w-0 flex-1">
        <span className="text-small text-ink flex items-center gap-2 font-medium">
          {icon ? (
            <span className="text-primary [&_svg]:size-4" aria-hidden="true">
              {icon}
            </span>
          ) : null}
          {label}
        </span>
        {description ? (
          <span className="text-small text-muted mt-1 block">{description}</span>
        ) : null}
      </span>
    </label>
  )
}
