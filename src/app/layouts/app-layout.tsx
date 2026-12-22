import type { ReactNode } from 'react'

import type { NavSection, Workspace } from '@/app/router/navigation'
import { MobileNav } from '@/components/navigation/mobile-nav'
import { Sidebar } from '@/components/navigation/sidebar'
import { TopBar, type Crumb } from '@/components/navigation/top-bar'
import { useLocalStorage } from '@/hooks/use-local-storage'

/**
 * Shell for every authenticated workspace: collapsible sidebar, top bar with breadcrumbs,
 * main content area, and bottom navigation below the lg breakpoint.
 */
export function AppLayout({
  sections,
  workspace,
  user,
  crumbs,
  unreadCount,
  showMobileNav = true,
  children,
}: {
  sections: NavSection[]
  workspace: Workspace
  user: { fullName: string; role: string }
  crumbs: Crumb[]
  unreadCount?: number
  showMobileNav?: boolean
  children: ReactNode
}) {
  const [collapsed, setCollapsed] = useLocalStorage('dsc.sidebar.collapsed', false)

  return (
    <div className="bg-canvas flex min-h-dvh">
      <a
        href="#main"
        className="focus:bg-primary focus:text-small focus:text-on-primary sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      <Sidebar
        sections={sections}
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((value) => !value)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          crumbs={crumbs}
          sections={sections}
          workspace={workspace}
          user={user}
          {...(unreadCount === undefined ? {} : { unreadCount })}
        />

        <main id="main" className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[var(--width-app)]">{children}</div>
        </main>

        {showMobileNav ? <MobileNav /> : null}
      </div>
    </div>
  )
}
