import type { ReactNode } from 'react'
import { AlertTriangle, RotateCw } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

/**
 * Empty state: one line of what, one line of why or what next, one action.
 * Never a decorative illustration with no guidance.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'border-line flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-10 text-center',
        className,
      )}
    >
      {icon ? (
        <span className="text-subtle [&_svg]:size-6" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <div className="flex flex-col gap-1">
        <p className="text-card text-ink">{title}</p>
        <p className="text-small text-muted mx-auto max-w-sm">{description}</p>
      </div>
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  )
}

/**
 * Error state: what failed, in plain words, plus a retry action.
 * Technical detail is logged, not shown (docs/frontend-architecture.md §7).
 */
export function ErrorState({
  title = 'Something went wrong',
  description,
  onRetry,
  className,
}: {
  title?: string
  description: string
  onRetry?: () => void
  className?: string
}) {
  return (
    <div
      role="alert"
      className={cn(
        'border-danger/40 bg-danger-subtle flex flex-col items-start gap-3 rounded-lg border p-5',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="text-danger mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <p className="text-card text-ink">{title}</p>
          <p className="text-small text-muted">{description}</p>
        </div>
      </div>
      {onRetry ? (
        <Button variant="secondary" size="sm" onClick={onRetry} className="ml-8">
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
      ) : null}
    </div>
  )
}
