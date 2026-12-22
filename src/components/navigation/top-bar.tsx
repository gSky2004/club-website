import { Link, useLocation } from 'react-router'
import { Bell, ChevronRight, LogOut, Menu, Search } from 'lucide-react'

import type { NavSection, Workspace } from '@/app/router/navigation'
import { workspaces } from '@/app/router/navigation'
import { ThemeToggle } from '@/components/navigation/theme-toggle'
import { SidebarNav } from '@/components/navigation/sidebar'
import { Wordmark } from '@/components/navigation/wordmark'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { useAuth } from '@/features/auth/auth-context'
import { useNotifications } from '@/features/assessment/hooks/use-assessment'
import { cn } from '@/lib/cn'

export interface Crumb {
  label: string
  to?: string
}

function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  if (crumbs.length === 0) return null

  return (
    <nav aria-label="Breadcrumb" className="hidden min-w-0 md:block">
      <ol className="text-small text-muted flex items-center gap-1.5">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1
          return (
            <li key={crumb.label} className="flex min-w-0 items-center gap-1.5">
              {index > 0 && (
                <ChevronRight className="text-subtle size-3.5 shrink-0" aria-hidden="true" />
              )}
              {isLast || !crumb.to ? (
                <span className="text-ink truncate" aria-current={isLast ? 'page' : undefined}>
                  {crumb.label}
                </span>
              ) : (
                <Link to={crumb.to} className="hover:text-ink truncate hover:underline">
                  {crumb.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/**
 * Workspace switcher for users holding more than one role (FR-113).
 * In Phase 1 it reflects the demonstration roles; Phase 2 drives it from the session.
 */
function WorkspaceSwitcher({ current }: { current: Workspace }) {
  const { hasRole } = useAuth()

  const available = (
    Object.entries(workspaces) as Array<[Workspace, (typeof workspaces)[Workspace]]>
  ).filter(
    ([key]) =>
      key === 'student' ||
      (key === 'instructor' && hasRole('instructor')) ||
      (key === 'admin' && (hasRole('admin') || hasRole('superadmin'))),
  )

  // One workspace is no choice, so no switcher.
  if (available.length < 2) return null

  return (
    <div
      role="group"
      aria-label="Switch workspace"
      className="border-line bg-sunken hidden items-center gap-0.5 rounded-md border p-0.5 sm:flex"
    >
      {available.map(([key, workspace]) => (
        <Button
          key={key}
          asChild
          variant="ghost"
          size="sm"
          className={cn(
            'text-caption h-7 px-2.5',
            key === current
              ? 'bg-surface text-ink shadow-[var(--shadow-1)]'
              : 'text-muted hover:text-ink hover:bg-transparent',
          )}
        >
          <Link to={workspace.root} aria-current={key === current ? 'true' : undefined}>
            {workspace.label}
          </Link>
        </Button>
      ))}
    </div>
  )
}

export function TopBar({
  crumbs,
  sections,
  workspace,
  user,
}: {
  crumbs: Crumb[]
  sections: NavSection[]
  workspace: Workspace
  user: { fullName: string; role: string }
}) {
  const location = useLocation()
  const { signOut, isActiveMember } = useAuth()
  // Only an approved member has notifications to fetch.
  const notifications = useNotifications()
  const unreadCount = isActiveMember ? (notifications.data?.unread ?? 0) : 0

  return (
    <header className="border-line bg-surface/95 sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b px-4 backdrop-blur-sm">
      <Sheet key={location.pathname}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation">
            <Menu aria-hidden="true" />
          </Button>
        </SheetTrigger>
        <SheetContent title="Navigation">
          <SidebarNav sections={sections} />
        </SheetContent>
      </Sheet>

      <Wordmark showName={false} className="lg:hidden" />

      <Breadcrumbs crumbs={crumbs} />

      <div className="ml-auto flex items-center gap-1.5">
        <WorkspaceSwitcher current={workspace} />

        <Button variant="ghost" size="icon" aria-label="Search" className="hidden sm:inline-flex">
          <Search aria-hidden="true" />
        </Button>

        <Button
          asChild
          variant="ghost"
          size="icon"
          aria-label={
            unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications, none unread'
          }
          className="relative"
        >
          <Link to="/app/notifications">
            <Bell aria-hidden="true" />
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="bg-danger absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full text-[0.5625rem] font-bold text-white"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>
        </Button>

        <ThemeToggle />

        <span className="ml-1 flex items-center gap-2 rounded-md px-1 py-1">
          <Avatar name={user.fullName} size="sm" />
          <span className="hidden flex-col leading-tight xl:flex">
            <span className="text-caption text-ink font-semibold">{user.fullName}</span>
            <span className="text-subtle text-[0.6875rem]">{user.role}</span>
          </span>
        </span>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => void signOut()}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut aria-hidden="true" />
        </Button>
      </div>
    </header>
  )
}
