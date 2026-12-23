import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  FileCheck2,
  Folder,
  GraduationCap,
  LayoutDashboard,
  Library,
  Megaphone,
  Route,
  Settings,
  ShieldCheck,
  Swords,
  Users,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  /** Shown as a count beside the label, e.g. the review queue. */
  badge?: number
  /** Marked as arriving in a later phase; rendered but clearly disabled. */
  comingSoon?: boolean
}

export interface NavSection {
  label: string
  items: NavItem[]
}

export type Workspace = 'student' | 'instructor' | 'admin'

export const studentNav: NavSection[] = [
  {
    label: 'Learning',
    items: [
      { label: 'Dashboard', to: '/app', icon: LayoutDashboard },
      { label: 'My courses', to: '/app/courses', icon: BookOpen },
      { label: 'Learning paths', to: '/app/paths', icon: Route },
      { label: 'Catalogue', to: '/app/catalogue', icon: Library },
    ],
  },
  {
    label: 'Practice',
    items: [
      { label: 'Assignments', to: '/app/assignments', icon: ClipboardList },
      { label: 'Challenges', to: '/app/challenges', icon: Swords },
    ],
  },
  {
    label: 'Progress',
    items: [
      { label: 'My progress', to: '/app/progress', icon: BarChart3 },
      { label: 'Notifications', to: '/app/notifications', icon: Bell },
      { label: 'Projects', to: '/app/projects', icon: Folder, comingSoon: true },
      { label: 'Certificates', to: '/app/certificates', icon: GraduationCap, comingSoon: true },
    ],
  },
]

export const instructorNav: NavSection[] = [
  {
    label: 'Teaching',
    items: [
      { label: 'Dashboard', to: '/teach', icon: LayoutDashboard },
      { label: 'My courses', to: '/teach/courses', icon: BookOpen },
      { label: 'Review queue', to: '/teach/review', icon: ClipboardCheck },
    ],
  },
  {
    label: 'Content',
    items: [
      { label: 'Question bank', to: '/teach/questions', icon: Library },
      { label: 'Challenges', to: '/teach/challenges', icon: Swords },
      { label: 'Announcements', to: '/teach/announcements', icon: Megaphone },
    ],
  },
  {
    label: 'People',
    items: [{ label: 'Students', to: '/teach/students', icon: Users }],
  },
]

export const adminNav: NavSection[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
      { label: 'Reports', to: '/admin/reports', icon: FileCheck2 },
      { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'People',
    items: [
      { label: 'Membership', to: '/admin/membership', icon: ShieldCheck },
      { label: 'Members', to: '/admin/members', icon: Users },
      { label: 'Instructors', to: '/admin/instructors', icon: GraduationCap },
    ],
  },
  {
    label: 'Catalogue',
    items: [
      { label: 'Courses', to: '/admin/courses', icon: BookOpen },
      { label: 'Learning paths', to: '/admin/paths', icon: Route },
      { label: 'Announcements', to: '/admin/announcements', icon: Megaphone },
      { label: 'Events', to: '/admin/events', icon: CalendarDays },
    ],
  },
  {
    label: 'Platform',
    items: [{ label: 'Settings', to: '/admin/settings', icon: Settings }],
  },
]

/**
 * Puts the real size of the review queue on the nav item. Phase 4 shipped a hard-coded
 * number here; a count that is not counted is worse than no count.
 */
export function withReviewBadge(sections: NavSection[], count: number | undefined): NavSection[] {
  if (!count) return sections
  return sections.map((section) => ({
    ...section,
    items: section.items.map((item) =>
      item.to === '/teach/review' ? { ...item, badge: count } : item,
    ),
  }))
}

/** The real number of applications waiting, for the administration nav (B-514). */
export function withMembershipBadge(
  sections: NavSection[],
  count: number | undefined,
): NavSection[] {
  if (!count) return sections
  return sections.map((section) => ({
    ...section,
    items: section.items.map((item) =>
      item.to === '/admin/membership' ? { ...item, badge: count } : item,
    ),
  }))
}

export const workspaces: Record<Workspace, { label: string; root: string; nav: NavSection[] }> = {
  student: { label: 'Student', root: '/app', nav: studentNav },
  instructor: { label: 'Instructor', root: '/teach', nav: instructorNav },
  admin: { label: 'Administration', root: '/admin', nav: adminNav },
}
