import { Tooltip as RadixTooltip } from 'radix-ui'
import type { ReactNode } from 'react'

export const TooltipProvider = RadixTooltip.Provider

/**
 * Supplementary hint only. A tooltip never carries information required to use a control —
 * it is unavailable to touch users.
 */
export function Tooltip({ content, children }: { content: string; children: ReactNode }) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          sideOffset={6}
          className="border-line bg-raised text-caption text-ink z-50 max-w-[16rem] rounded-md border px-2.5 py-1.5 shadow-[var(--shadow-2)]"
        >
          {content}
          <RadixTooltip.Arrow className="fill-[var(--color-line)]" />
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  )
}
