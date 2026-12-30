import { Link } from 'react-router'
import { ClipboardList, Clock, FlaskConical, HelpCircle, Swords } from 'lucide-react'

import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { reviewLinkFor } from '@/features/instructor/lib/review-links'
import { formatRelative } from '@/lib/dates'
import { reviewKindLabel, type ReviewKind, type ReviewQueueItem } from '@/types/instructor'

const kindIcon: Record<ReviewKind, typeof ClipboardList> = {
  assignment: ClipboardList,
  lab: FlaskConical,
  challenge: Swords,
  quiz: HelpCircle,
}

/**
 * One row of the review queue, used on the dashboard and in the queue itself.
 * Waiting time is stated in words as well as shown, so it is never colour alone (NFR-002).
 */
export function ReviewRow({ item }: { item: ReviewQueueItem }) {
  const Icon = kindIcon[item.kind]
  const overdue = item.waitingDays >= 5

  return (
    <li className="hover:bg-sunken/50 transition-colors">
      <Link
        to={reviewLinkFor(item)}
        className="flex flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap"
      >
        <Avatar name={item.studentName} size="sm" />

        <span className="min-w-0 flex-1">
          <span className="text-small text-ink block truncate font-medium">{item.title}</span>
          <span className="text-caption text-subtle block truncate">
            {item.studentName} · {item.courseTitle}
          </span>
        </span>

        <span className="flex shrink-0 flex-wrap items-center gap-1.5">
          <Badge icon={<Icon aria-hidden="true" />}>{reviewKindLabel[item.kind]}</Badge>
          {item.resubmission ? <Badge tone="primary">Version {item.version}</Badge> : null}
          {item.late ? <Badge tone="warning">Late</Badge> : null}
          <Badge
            tone={overdue ? 'danger' : 'neutral'}
            icon={<Clock aria-hidden="true" />}
            title={`Submitted ${formatRelative(item.submittedAt)}`}
          >
            {item.waitingDays === 0
              ? 'Today'
              : `${item.waitingDays} ${item.waitingDays === 1 ? 'day' : 'days'}`}
          </Badge>
        </span>
      </Link>
    </li>
  )
}
