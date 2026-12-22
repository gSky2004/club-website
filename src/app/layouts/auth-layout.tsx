import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'

import { ThemeToggle } from '@/components/navigation/theme-toggle'
import { Wordmark } from '@/components/navigation/wordmark'
import { platform } from '@/config/platform'

/**
 * Shell for sign-in, registration and account recovery: a single column, no navigation to
 * distract from the one task, and a way back to the public site.
 */
export function AuthLayout({
  title,
  description,
  children,
  footer,
  aside,
}: {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  aside?: ReactNode
}) {
  return (
    <div className="bg-canvas flex min-h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link to="/" aria-label={`${platform.name} home`}>
          <Wordmark />
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            to="/"
            className="text-small text-muted hover:bg-sunken hover:text-ink hidden items-center gap-1.5 rounded-md px-2 py-1.5 transition-colors sm:inline-flex"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to site
          </Link>
        </div>
      </header>

      <main id="main" className="flex flex-1 items-start justify-center px-4 py-6 sm:px-6 sm:py-10">
        <div
          className={
            aside
              ? 'grid w-full max-w-5xl gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12'
              : 'w-full max-w-[var(--width-form)]'
          }
        >
          <div className="min-w-0">
            <div className="mb-6 flex flex-col gap-1.5">
              <h1 className="text-title text-ink">{title}</h1>
              {description ? <p className="text-muted">{description}</p> : null}
            </div>

            {children}

            {footer ? <div className="text-small text-muted mt-6">{footer}</div> : null}
          </div>

          {aside ? <aside className="min-w-0">{aside}</aside> : null}
        </div>
      </main>
    </div>
  )
}
