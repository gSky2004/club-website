/**
 * Types for the Phase 1 prototype content only.
 *
 * Phase 2 replaces these with the full domain models in `src/types/` and serves the data
 * through the mock service layer. Nothing here is imported by a component directly —
 * prototype pages read from `src/mocks/preview/index.ts`.
 */

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'

export interface PreviewCourse {
  slug: string
  title: string
  category: string
  instructor: string
  difficulty: Difficulty
  hours: number
  lessons: number
  enrolled: number
  summary: string
}

export interface PreviewEnrolledCourse {
  slug: string
  title: string
  instructor: string
  completedItems: number
  totalItems: number
  nextItem: string
  nextItemType: 'Lesson' | 'Quiz' | 'Lab' | 'Assignment'
}

export type DeadlineKind = 'Assignment' | 'Quiz' | 'Lab' | 'Project'
export type DeadlineState = 'overdue' | 'due-soon' | 'upcoming'

export interface PreviewDeadline {
  id: string
  title: string
  course: string
  kind: DeadlineKind
  dueLabel: string
  state: DeadlineState
}

export interface PreviewFeedback {
  id: string
  item: string
  course: string
  instructor: string
  grade: string
  outcome: 'graded' | 'changes-requested' | 'approved'
  comment: string
  when: string
}

export interface PreviewPathStage {
  id: string
  title: string
  state: 'complete' | 'current' | 'locked'
  detail: string
  lockedReason?: string
}

export interface PreviewCurriculumItem {
  id: string
  title: string
  type: 'Lesson' | 'Quiz' | 'Lab' | 'Assignment'
  minutes: number
  state: 'complete' | 'current' | 'available' | 'locked'
}

export interface PreviewModule {
  id: string
  title: string
  items: PreviewCurriculumItem[]
}

export interface PreviewReviewItem {
  id: string
  student: string
  item: string
  course: string
  kind: 'Assignment' | 'Quiz' | 'Lab' | 'Challenge'
  submitted: string
  state: 'awaiting-review' | 'resubmission' | 'late'
}

export interface PreviewMembershipRequest {
  id: string
  name: string
  registrationNumber: string
  programme: string
  year: number
  interests: string
  requested: string
}

export interface PreviewActivity {
  day: string
  minutes: number
}

export interface PreviewCompletionPoint {
  month: string
  completed: number
  enrolled: number
}
