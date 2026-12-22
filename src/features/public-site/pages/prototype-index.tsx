import { Link } from 'react-router'
import { ArrowRight, LayoutDashboard, Monitor, Smartphone } from 'lucide-react'

import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const screens = [
  {
    to: '/',
    name: 'Public home page',
    requirement: 'FR-001',
    notes: 'Hero, both learning paths, how a module runs, featured courses, projects, events, FAQ.',
  },
  {
    to: '/app',
    name: 'Student dashboard',
    requirement: 'FR-201 – FR-210',
    notes:
      'Resume card, deadlines ordered with overdue first, active courses, instructor feedback, weekly activity.',
  },
  {
    to: '/learn/javascript-programming/lesson/i-js-8',
    name: 'Learning workspace',
    requirement: 'FR-407, FR-413',
    notes:
      'Curriculum rail, reading column, notes and resources panel, focus mode, copy code, mark complete.',
  },
  {
    to: '/teach',
    name: 'Instructor dashboard',
    requirement: 'FR-1001',
    notes:
      'Review queue as a table on desktop and stacked rows on mobile, course health, students needing help.',
  },
  {
    to: '/admin',
    name: 'Admin dashboard',
    requirement: 'FR-1101',
    notes:
      'Operational signals, membership queue with bulk approval and a confirmation dialog, workload, activity log.',
  },
]

/**
 * Review aid for the Phase 1 visual direction. Not part of the product information
 * architecture; it is removed once the real routes exist.
 */
export function PrototypeIndex() {
  return (
    <div className="mx-auto w-full max-w-[var(--width-app)] px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        title="Phase 1 prototypes"
        description="Five screens demonstrating the design system. Interactive, with mock content."
      />

      <div className="text-caption text-subtle mt-6 flex flex-wrap gap-2">
        <Badge icon={<Monitor aria-hidden="true" />}>Verified at 1440, 1366, 1024 and 768px</Badge>
        <Badge icon={<Smartphone aria-hidden="true" />}>Verified at 390 and 360px</Badge>
        <Badge icon={<LayoutDashboard aria-hidden="true" />}>Light and dark themes</Badge>
      </div>

      <ul className="mt-8 flex flex-col gap-4">
        {screens.map((screen) => (
          <li key={screen.to}>
            <Card>
              <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-card text-ink">{screen.name}</h2>
                    <Badge tone="primary">{screen.requirement}</Badge>
                  </div>
                  <p className="text-small text-muted mt-1">{screen.notes}</p>
                  <p className="text-caption text-subtle mt-1 font-mono">{screen.to}</p>
                </div>
                <Button asChild className="shrink-0">
                  <Link to={screen.to}>
                    Open
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}
