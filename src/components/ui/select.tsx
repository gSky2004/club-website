import type { SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'

import { controlClass } from '@/components/ui/field'
import { cn } from '@/lib/cn'

/**
 * A native select. On Android this opens the system picker, which is faster and more
 * familiar than a custom listbox and costs nothing in JavaScript (NFR-005).
 */
export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        className={cn(controlClass, 'h-10 appearance-none pr-9', 'border-control', className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="text-subtle pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
        aria-hidden="true"
      />
    </div>
  )
}
