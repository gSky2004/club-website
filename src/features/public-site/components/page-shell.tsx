import type { ReactNode } from 'react'

/** Standard width and rhythm for a public content page. */
export function PublicPage({
  title,
  lead,
  children,
  actions,
}: {
  title: string
  lead?: string
  children: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="mx-auto w-full max-w-[var(--width-app)] px-4 py-10 sm:px-6 lg:px-8">
      <header className="border-line flex flex-col gap-3 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-title text-ink">{title}</h1>
          {lead ? <p className="text-muted max-w-2xl">{lead}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 gap-2">{actions}</div> : null}
      </header>

      <div className="pt-8">{children}</div>
    </div>
  )
}
