/** In-app notifications (FR-1201 to FR-1205). */

export type NotificationKind =
  | 'membership'
  | 'material'
  | 'assignment'
  | 'deadline'
  | 'graded'
  | 'feedback'
  | 'challenge'
  | 'course_complete'
  | 'event'

export const notificationKindLabel: Record<NotificationKind, string> = {
  membership: 'Membership',
  material: 'New material',
  assignment: 'Assignment',
  deadline: 'Deadline',
  graded: 'Graded',
  feedback: 'Feedback',
  challenge: 'Challenge',
  course_complete: 'Course complete',
  event: 'Event',
}

export interface AppNotification {
  id: string
  userId: string
  kind: NotificationKind
  title: string
  body: string
  /** Every notification links to the thing it is about (BR-081). */
  link: string
  createdAt: string
  read: boolean
}
