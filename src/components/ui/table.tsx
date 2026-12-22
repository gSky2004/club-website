import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

/**
 * The default presentation for member, submission and review data.
 * On narrow viewports a caller stacks rows instead of scrolling the page (docs/design-system.md §5).
 */
export function Table({ className, ...props }: HTMLAttributes<HTMLTableElement>) {
  // `relative` on the scroll container is load-bearing: screen-reader-only text inside cells
  // is absolutely positioned, and without a positioned ancestor its containing block is the
  // viewport, so it escapes the container and stretches the whole page (NFR-001).
  return (
    <div className="relative w-full max-w-full min-w-0 overflow-x-auto">
      <table className={cn('text-small w-full border-collapse', className)} {...props} />
    </div>
  )
}

export function TableHead({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn('border-line border-b text-left', className)} {...props} />
}

export function TableBody({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn('divide-y divide-[var(--color-line)]', className)} {...props} />
}

export function TableRow({ className, ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={cn('hover:bg-sunken/60 transition-colors', className)} {...props} />
}

export function TableHeader({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      scope="col"
      className={cn(
        'text-caption text-subtle px-4 py-2.5 font-semibold tracking-wide uppercase',
        className,
      )}
      {...props}
    />
  )
}

export function TableCell({ className, ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn('text-ink px-4 py-3 align-middle', className)} {...props} />
}
