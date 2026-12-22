import { NavLink } from 'react-router'
import { BarChart3, BookOpen, LayoutDashboard, Swords, User } from 'lucide-react'

import { cn } from '@/lib/cn'

const items = [
  { label: 'Dashboard', to: '/app', icon: LayoutDashboard, end: true },
  { label: 'Courses', to: '/app/courses', icon: BookOpen, end: false },
  { label: 'Challenges', to: '/app/challenges', icon: Swords, end: false },
  { label: 'Progress', to: '/app/progress', icon: BarChart3, end: false },
  { label: 'Profile', to: '/app/profile', icon: User, end: false },
]

/**
 * Bottom navigation for small viewports. Five primary destinations; the rest live in the
 * drawer opened from the top bar (docs/information-architecture.md §4).
 */
export function MobileNav() {
  return (
    <nav
      aria-label="Primary"
      className="border-line bg-surface sticky bottom-0 z-30 border-t lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[3.25rem] flex-col items-center justify-center gap-1 px-1 py-2 text-[0.6875rem] font-medium',
                    isActive ? 'text-primary' : 'text-muted',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn('size-5', isActive && 'stroke-[2.25]')}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
