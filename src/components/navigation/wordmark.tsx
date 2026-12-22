import { platform } from '@/config/platform'
import { cn } from '@/lib/cn'

/**
 * Temporary wordmark. This is deliberately not an institutional logo (constraint C-5) —
 * it is replaced when official club branding is supplied, and the name comes from
 * configuration so it is never hard-coded.
 */
export function Wordmark({
  showName = true,
  className,
}: {
  showName?: boolean
  className?: string
}) {
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-2.5', className)}>
      <span
        aria-hidden="true"
        className="bg-primary text-small text-on-primary inline-flex size-8 shrink-0 items-center justify-center rounded-md font-mono font-bold"
      >
        {'</>'}
      </span>
      {showName ? (
        <span className="flex min-w-0 flex-col leading-none">
          <span className="font-display text-ink truncate text-[0.95rem] font-bold tracking-tight">
            {platform.name}
          </span>
          <span className="text-subtle mt-0.5 truncate text-[0.6875rem]">
            {platform.institution}
          </span>
        </span>
      ) : (
        <span className="sr-only">{platform.name}</span>
      )}
    </span>
  )
}
