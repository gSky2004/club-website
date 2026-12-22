import { cn } from '@/lib/cn'

export interface ProgressProps {
  value: number
  /** Short description of what is progressing, for assistive technology. */
  label: string
  /** Rendered beside the bar: "7 of 12 lessons". Progress is never a bare percentage. */
  detail?: string
  showValue?: boolean
  size?: 'sm' | 'md'
  tone?: 'primary' | 'success' | 'accent'
  className?: string
}

const toneClass = {
  primary: 'bg-primary',
  success: 'bg-success',
  accent: 'bg-accent',
} as const

export function Progress({
  value,
  label,
  detail,
  showValue = true,
  size = 'md',
  tone = 'primary',
  className,
}: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(value)))

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {(detail || showValue) && (
        <div className="text-small flex items-baseline justify-between gap-3">
          {detail ? <span className="text-muted">{detail}</span> : <span />}
          {showValue ? <span className="text-ink font-medium tabular-nums">{clamped}%</span> : null}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className={cn(
          'bg-sunken w-full overflow-hidden rounded-full',
          size === 'sm' ? 'h-1.5' : 'h-2',
        )}
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-[var(--duration-layout)]',
            toneClass[tone],
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}
