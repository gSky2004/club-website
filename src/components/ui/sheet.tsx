import { Dialog as RadixDialog } from 'radix-ui'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'

import { cn } from '@/lib/cn'

/** Side panel built on the dialog primitive. Used for mobile navigation and curriculum drawers. */
export const Sheet = RadixDialog.Root
export const SheetTrigger = RadixDialog.Trigger
export const SheetClose = RadixDialog.Close

export function SheetContent({
  title,
  side = 'left',
  children,
  className,
}: {
  title: string
  side?: 'left' | 'right'
  children: ReactNode
  className?: string
}) {
  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="fixed inset-0 z-50 animate-[fade-in_var(--duration-enter)_var(--ease-enter)] bg-black/40" />
      <RadixDialog.Content
        className={cn(
          'border-line bg-surface fixed inset-y-0 z-50 flex w-[min(20rem,85vw)] flex-col shadow-[var(--shadow-3)] focus:outline-none',
          side === 'left' ? 'left-0 border-r' : 'right-0 border-l',
          className,
        )}
      >
        <div className="border-line flex items-center justify-between gap-4 border-b px-4 py-3">
          <RadixDialog.Title className="text-card text-ink">{title}</RadixDialog.Title>
          <RadixDialog.Close
            className="text-subtle hover:bg-sunken hover:text-ink -m-1 rounded-md p-1 transition-colors"
            aria-label="Close"
          >
            <X className="size-5" aria-hidden="true" />
          </RadixDialog.Close>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </RadixDialog.Content>
    </RadixDialog.Portal>
  )
}
