import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

/**
 * The single H1 of a page, with optional supporting text and one primary action.
 * A page has exactly one primary action (docs/design-system.md §1).
 */
export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title: string
  description?: string
  actions?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn('flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between', className)}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-title text-ink">{title}</h1>
        {description ? <p className="text-small text-muted max-w-prose">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  )
}

/** Heading for a region within a page, with an optional trailing link. */
export function SectionHeader({
  title,
  description,
  action,
  id,
  className,
}: {
  title: string
  description?: string
  action?: ReactNode
  id?: string
  className?: string
}) {
  return (
    <div className={cn('mb-3 flex items-end justify-between gap-4', className)}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 id={id} className="text-section text-ink">
          {title}
        </h2>
        {description ? <p className="text-small text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
