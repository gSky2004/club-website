import { Separator as RadixSeparator } from 'radix-ui'

import { cn } from '@/lib/cn'

export function Separator({
  orientation = 'horizontal',
  className,
}: {
  orientation?: 'horizontal' | 'vertical'
  className?: string
}) {
  return (
    <RadixSeparator.Root
      orientation={orientation}
      decorative
      className={cn(
        'bg-line',
        orientation === 'horizontal' ? 'h-px w-full' : 'w-px self-stretch',
        className,
      )}
    />
  )
}
