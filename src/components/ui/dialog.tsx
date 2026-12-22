import { Dialog as RadixDialog } from 'radix-ui'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'

import { cn } from '@/lib/cn'

/**
 * Accessible modal dialog: focus is trapped, Escape closes, focus returns to the trigger.
 * Radix handles the behaviour; the styling and structure are ours.
 */
export const Dialog = RadixDialog.Root
export const DialogTrigger = RadixDialog.Trigger
export const DialogClose = RadixDialog.Close

export function DialogContent({
  title,
  description,
  children,
  footer,
  className,
}: {
  title: string
  description?: string
  children?: ReactNode
  footer?: ReactNode
  className?: string
}) {
  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="fixed inset-0 z-50 animate-[fade-in_var(--duration-enter)_var(--ease-enter)] bg-black/40" />
      <RadixDialog.Content
        className={cn(
          'fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-[32rem] -translate-x-1/2 -translate-y-1/2',
          'border-line bg-raised rounded-lg border p-6 shadow-[var(--shadow-3)]',
          'focus:outline-none',
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <RadixDialog.Title className="text-section text-ink">{title}</RadixDialog.Title>
            {description ? (
              <RadixDialog.Description className="text-small text-muted">
                {description}
              </RadixDialog.Description>
            ) : null}
          </div>
          <RadixDialog.Close
            className="text-subtle hover:bg-sunken hover:text-ink -m-1 rounded-md p-1 transition-colors"
            aria-label="Close dialog"
          >
            <X className="size-5" aria-hidden="true" />
          </RadixDialog.Close>
        </div>

        {children ? <div className="mt-4">{children}</div> : null}
        {footer ? <div className="mt-6 flex justify-end gap-3">{footer}</div> : null}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  )
}
