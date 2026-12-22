import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Menu, X } from 'lucide-react'

import { ThemeToggle } from '@/components/navigation/theme-toggle'
import { Wordmark } from '@/components/navigation/wordmark'
import { Button } from '@/components/ui/button'
import { platform } from '@/config/platform'

const currentYear = new Date().getFullYear()

const primaryLinks = [
  { label: 'Learning paths', to: '/paths' },
  { label: 'Courses', to: '/courses' },
  { label: 'Projects', to: '/projects' },
  { label: 'Events', to: '/events' },
  { label: 'About', to: '/about' },
]

const footerGroups = [
  {
    heading: 'Learn',
    links: [
      { label: 'Learning paths', to: '/paths' },
      { label: 'Course catalogue', to: '/courses' },
      { label: 'Practical labs', to: '/courses' },
      { label: 'Coding challenges', to: '/courses' },
    ],
  },
  {
    heading: 'Club',
    links: [
      { label: 'About the club', to: '/about' },
      { label: 'Student projects', to: '/projects' },
      { label: 'Events', to: '/events' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Verify a certificate', to: '/verify' },
      { label: 'Join the club', to: '/register' },
      { label: 'Sign in', to: '/login' },
    ],
  },
]

export function PublicLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="bg-canvas flex min-h-dvh flex-col">
      <a
        href="#main"
        className="focus:bg-primary focus:text-small focus:text-on-primary sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      <header className="border-line bg-surface/90 sticky top-0 z-40 border-b backdrop-blur-sm">
        <div className="mx-auto flex h-16 w-full max-w-[var(--width-app)] items-center gap-3 px-4 sm:gap-6 sm:px-6 lg:px-8">
          <Link to="/" className="min-w-0 shrink" aria-label={`${platform.name} home`}>
            <Wordmark />
          </Link>

          <nav aria-label="Main" className="hidden flex-1 lg:block">
            <ul className="flex items-center gap-1">
              {primaryLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-small text-muted hover:bg-sunken hover:text-ink rounded-md px-3 py-2 font-medium transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link to="/login">Sign in</Link>
            </Button>
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link to="/register">Join the club</Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-expanded={mobileOpen}
              aria-controls="public-mobile-menu"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen((open) => !open)}
            >
              {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </Button>
          </div>
        </div>

        {mobileOpen ? (
          <div id="public-mobile-menu" className="border-line bg-surface border-t lg:hidden">
            <nav aria-label="Main" className="mx-auto w-full max-w-[var(--width-app)] px-4 py-3">
              <ul className="flex flex-col gap-0.5">
                {primaryLinks.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      onClick={() => setMobileOpen(false)}
                      className="text-small text-muted hover:bg-sunken hover:text-ink block rounded-md px-3 py-2.5 font-medium"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="border-line mt-3 flex gap-2 border-t pt-3">
                <Button asChild variant="secondary" size="md" className="flex-1">
                  <Link to="/login">Sign in</Link>
                </Button>
                <Button asChild size="md" className="flex-1">
                  <Link to="/register">Join the club</Link>
                </Button>
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="border-line bg-surface border-t">
        <div className="mx-auto w-full max-w-[var(--width-app)] px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-[1.5fr_repeat(3,1fr)]">
            <div className="flex flex-col gap-3">
              <Wordmark />
              <p className="text-small text-muted max-w-xs">
                A student technology community at {platform.institution}, training members through
                structured courses, practical labs and real projects.
              </p>
            </div>

            {footerGroups.map((group) => (
              <div key={group.heading} className="flex flex-col gap-2">
                <p className="text-caption text-subtle font-semibold tracking-wide uppercase">
                  {group.heading}
                </p>
                <ul className="flex flex-col gap-1.5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-small text-muted hover:text-ink hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-line text-caption text-subtle mt-8 flex flex-col gap-2 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {currentYear} {platform.name}. Student-run.
            </p>
            <p>
              Demonstration build — all people, courses and figures shown are fictional sample data.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
