import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'

import { cn } from '@/lib/cn'

type AlertTone = 'info' | 'success' | 'warning' | 'danger'

const config: Record<AlertTone, { icon: typeof Info; wrapper: string; icon_: string }> = {
  info: { icon: Info, wrapper: 'border-primary/30 bg-primary-subtle', icon_: 'text-primary' },
  success: {
    icon: CheckCircle2,
    wrapper: 'border-success/30 bg-success-subtle',
    icon_: 'text-success',
  },
  warning: {
    icon: AlertTriangle,
    wrapper: 'border-warning/30 bg-warning-subtle',
    icon_: 'text-warning',
  },
  danger: { icon: XCircle, wrapper: 'border-danger/40 bg-danger-subtle', icon_: 'text-danger' },
}

/**
 * An inline message tied to the content around it. Tone is carried by an icon and the
 * wording as well as colour (NFR-002).
 */
export function Alert({
  tone = 'info',
  title,
  children,
  className,
  live = false,
}: {
  tone?: AlertTone
  title?: string
  children: ReactNode
  className?: string
  /** Set when the alert appears in response to an action, so it is announced. */
  live?: boolean
}) {
  const { icon: Icon, wrapper, icon_ } = config[tone]

  return (
    <div
      role={live ? 'alert' : undefined}
      className={cn('flex items-start gap-3 rounded-md border p-4', wrapper, className)}
    >
      <Icon className={cn('mt-0.5 size-5 shrink-0', icon_)} aria-hidden="true" />
      <div className="text-small text-muted min-w-0 flex-1">
        {title ? <p className="text-ink font-medium">{title}</p> : null}
        {children}
      </div>
    </div>
  )
}
