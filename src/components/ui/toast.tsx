import { Toast as RadixToast } from 'radix-ui'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'

import { ToastContext, type ToastMessage, type ToastTone } from '@/components/ui/toast-context'
import { cn } from '@/lib/cn'

const toneIcon: Record<ToastTone, typeof Info> = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
}

const toneClass: Record<ToastTone, string> = {
  success: 'text-success',
  error: 'text-danger',
  info: 'text-primary',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ToastMessage[]>([])

  const dismiss = useCallback((id: string) => {
    setMessages((current) => current.filter((message) => message.id !== id))
  }, [])

  const toast = useCallback((message: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).slice(2)
    setMessages((current) => [...current, { ...message, id }])
  }, [])

  const value = useMemo(
    () => ({
      toast,
      dismiss,
      success: (title: string, description?: string) =>
        toast({ title, tone: 'success', ...(description ? { description } : {}) }),
      error: (title: string, description?: string) =>
        toast({ title, tone: 'error', ...(description ? { description } : {}) }),
    }),
    [toast, dismiss],
  )

  return (
    <ToastContext.Provider value={value}>
      <RadixToast.Provider swipeDirection="right" duration={6000}>
        {children}

        {messages.map((message) => {
          const Icon = toneIcon[message.tone]
          return (
            <RadixToast.Root
              key={message.id}
              onOpenChange={(open) => {
                if (!open) dismiss(message.id)
              }}
              className={cn(
                'border-line bg-raised flex items-start gap-3 rounded-lg border p-4 shadow-[var(--shadow-3)]',
                'data-[state=open]:animate-[fade-in_var(--duration-enter)_var(--ease-enter)]',
              )}
            >
              <Icon
                className={cn('mt-0.5 size-5 shrink-0', toneClass[message.tone])}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <RadixToast.Title className="text-small text-ink font-medium">
                  {message.title}
                </RadixToast.Title>
                {message.description ? (
                  <RadixToast.Description className="text-small text-muted mt-0.5">
                    {message.description}
                  </RadixToast.Description>
                ) : null}
                {message.action ? (
                  <RadixToast.Action asChild altText={message.action.label}>
                    <button
                      type="button"
                      onClick={message.action.onClick}
                      className="text-small text-primary mt-2 font-medium underline-offset-4 hover:underline"
                    >
                      {message.action.label}
                    </button>
                  </RadixToast.Action>
                ) : null}
              </div>
              <RadixToast.Close
                aria-label="Dismiss notification"
                className="text-subtle hover:bg-sunken hover:text-ink -m-1 rounded-md p-1 transition-colors"
              >
                <X className="size-4" aria-hidden="true" />
              </RadixToast.Close>
            </RadixToast.Root>
          )
        })}

        <RadixToast.Viewport className="fixed right-0 bottom-0 z-[60] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2 p-4" />
      </RadixToast.Provider>
    </ToastContext.Provider>
  )
}
