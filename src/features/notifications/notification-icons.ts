import {
  Bell,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  GraduationCap,
  MessageSquareQuote,
  ShieldCheck,
  Swords,
} from 'lucide-react'

import type { NotificationKind } from '@/types/notification'

/** One icon per notification kind, so the list is scannable without reading every line. */
export const notificationIcon: Record<NotificationKind, typeof Bell> = {
  membership: ShieldCheck,
  material: GraduationCap,
  assignment: ClipboardList,
  deadline: Clock,
  graded: CheckCircle2,
  feedback: MessageSquareQuote,
  challenge: Swords,
  course_complete: CheckCircle2,
  event: CalendarDays,
}
