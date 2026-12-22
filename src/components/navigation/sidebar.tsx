import { NavLink } from 'react-router'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'

import type { NavSection } from '@/app/router/navigation'
import { Wordmark } from '@/components/navigation/wordmark'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { cn } from '@/lib/cn'

export function SidebarNav({
  sections,
  collapsed = false,
  onNavigate,
}: {
  sections: NavSection[]
  collapsed?: boolean
  onNavigate?: () => void
}) {
  return (
    <nav aria-label="Workspace" className="flex flex-col gap-5 px-3 py-4">
      {sections.map((section) => (
        <div key={section.label} className="flex flex-col gap-1">
          {!collapsed && (
            <p className="text-caption text-subtle px-2 pb-1 font-semibold tracking-wide uppercase">
              {section.label}
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item) => {
              const Icon = item.icon
              const link = (
                <NavLink
                  to={item.to}
                  end={item.to.split('/').length <= 2}
                  onClick={onNavigate}
                  aria-disabled={item.comingSoon || undefined}
                  className={({ isActive }) =>
                    cn(
                      'group text-small flex items-center gap-3 rounded-md px-2 py-2 font-medium',
                      'transition-colors duration-[var(--duration-state)]',
                      collapsed && 'justify-center px-0',
                      item.comingSoon
                        ? 'text-subtle pointer-events-none'
                        : isActive
                          ? 'bg-primary-subtle text-primary'
                          : 'text-muted hover:bg-sunken hover:text-ink',
                    )
                  }
                >
                  <Icon className="size-[1.125rem] shrink-0" aria-hidden="true" />
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge !== undefined && (
                        <span className="bg-primary text-on-primary rounded-full px-1.5 py-0.5 text-[0.6875rem] font-semibold tabular-nums">
                          {item.badge}
                        </span>
                      )}
                      {item.comingSoon && (
                        <span className="text-subtle text-[0.6875rem] font-normal">Soon</span>
                      )}
                    </>
                  )}
                </NavLink>
              )

              return (
                <li key={item.to}>
                  {collapsed ? <Tooltip content={item.label}>{link}</Tooltip> : link}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export function Sidebar({
  sections,
  collapsed,
  onToggleCollapsed,
}: {
  sections: NavSection[]
  collapsed: boolean
  onToggleCollapsed: () => void
}) {
  return (
    <aside
      className={cn(
        'border-line bg-surface hidden shrink-0 flex-col border-r lg:flex',
        'transition-[width] duration-[var(--duration-layout)]',
        collapsed ? 'w-[4.5rem]' : 'w-[16.5rem]',
      )}
    >
      <div
        className={cn(
          'border-line flex h-16 items-center border-b px-3',
          collapsed ? 'justify-center' : 'justify-between',
        )}
      >
        <Wordmark showName={!collapsed} />
      </div>

      <div className="flex-1 overflow-y-auto">
        <SidebarNav sections={sections} collapsed={collapsed} />
      </div>

      <div className={cn('border-line border-t p-2', collapsed && 'flex justify-center')}>
        <Button
          variant="ghost"
          size={collapsed ? 'icon-sm' : 'sm'}
          onClick={onToggleCollapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(!collapsed && 'w-full justify-start')}
        >
          {collapsed ? (
            <PanelLeftOpen aria-hidden="true" />
          ) : (
            <>
              <PanelLeftClose aria-hidden="true" />
              Collapse
            </>
          )}
        </Button>
      </div>
    </aside>
  )
}
