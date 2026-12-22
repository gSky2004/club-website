/**
 * Enrolment, lesson content and recorded learning activity.
 *
 * Progress is never stored as a percentage (ADR-010, BR-030): it is derived from the
 * completion records below every time it is read.
 */

import type { CurriculumItemType, PublicationStatus } from '@/types/catalogue'

export interface Enrolment {
  id: string
  userId: string
  courseSlug: string
  enrolledAt: string
  completedAt?: string
  /** Where to resume: the last item opened, and how far down it the member had read. */
  lastItemId?: string
  lastScrollRatio?: number
  lastActiveAt?: string
}

export interface ItemCompletion {
  id: string
  userId: string
  courseSlug: string
  itemId: string
  type: CurriculumItemType
  completedAt: string
  /** Present for assessed items. Progress counts a quiz only once it is passed (BR-035). */
  score?: number
  passed?: boolean
}

export interface Bookmark {
  userId: string
  courseSlug: string
  itemId: string
  createdAt: string
}

export interface LessonNote {
  userId: string
  itemId: string
  body: string
  updatedAt: string
}

export type ResourceKind = 'pdf' | 'zip' | 'doc' | 'slides' | 'link' | 'repo' | 'image'

export interface Resource {
  id: string
  label: string
  kind: ResourceKind
  /** Human-readable size or source, shown beside the label. */
  meta: string
  url: string
}

export type ContentBlock =
  | { kind: 'paragraph'; text: string }
  | { kind: 'heading'; text: string }
  | { kind: 'list'; items: string[]; ordered?: boolean }
  | { kind: 'code'; language: string; code: string; caption?: string }
  | { kind: 'callout'; tone: 'tip' | 'warning'; title: string; text: string }
  | { kind: 'video'; url: string; title: string; minutes: number }
  | { kind: 'definitions'; items: Array<{ term: string; description: string }> }

export interface Lesson {
  id: string
  courseSlug: string
  moduleId: string
  title: string
  minutes: number
  summary: string
  blocks: ContentBlock[]
  resources: Resource[]
}

/** A curriculum item as the learner sees it, with their own state attached. */
export interface LearnerCurriculumItem {
  id: string
  title: string
  type: CurriculumItemType
  minutes: number
  mandatory: boolean
  state: 'complete' | 'current' | 'available' | 'locked'
  /** Why a locked item is locked, in words the learner can act on (FR-304, FR-406). */
  lockedReason?: string
  bookmarked: boolean
  dueAt?: string
  score?: number
}

export interface LearnerModule {
  id: string
  title: string
  summary: string
  position: number
  items: LearnerCurriculumItem[]
  state: 'complete' | 'current' | 'locked'
  lockedReason?: string
}

export type ProgressComponent = 'lessons' | 'quizzes' | 'labs' | 'assignments' | 'project'

export interface ComponentProgress {
  component: ProgressComponent
  /** Weight after renormalisation across the components this course actually has (BR-032). */
  weight: number
  completed: number
  total: number
  percent: number
}

export interface CourseProgress {
  courseSlug: string
  components: ComponentProgress[]
  /** 0–100, computed from the components above. */
  overall: number
  itemsCompleted: number
  itemsTotal: number
  /** Mandatory items still outstanding, by title (FR-909). */
  mandatoryOutstanding: string[]
  complete: boolean
}

export interface EnrolledCourse {
  slug: string
  title: string
  summary: string
  category: string
  instructorName: string
  status: PublicationStatus
  hours: number
  progress: CourseProgress
  nextItem?: { id: string; title: string; type: CurriculumItemType }
  enrolledAt: string
  lastActiveAt?: string
}

export interface PathStage {
  courseSlug: string
  title: string
  summary: string
  hours: number
  state: 'complete' | 'current' | 'available' | 'locked'
  lockedReason?: string
  enrolled: boolean
  progress?: CourseProgress
}

export interface LearningPathProgress {
  pathSlug: string
  title: string
  stages: PathStage[]
  coursesComplete: number
  coursesTotal: number
  overall: number
  finalProject: string
  finalProjectUnlocked: boolean
}

/**
 * A graded submission. Phase 3 reads these to show feedback on the dashboard; creating and
 * resubmitting them is Phase 4.
 */
export interface Submission {
  id: string
  userId: string
  courseSlug: string
  itemId: string
  itemTitle: string
  submittedAt: string
  status: 'submitted' | 'under_review' | 'changes_requested' | 'approved' | 'graded'
  score?: number
  maxScore?: number
  feedback?: string
  reviewerName?: string
  reviewedAt?: string
}

export interface Announcement {
  id: string
  title: string
  body: string
  scope: 'global' | 'course'
  courseSlug?: string
  authorName: string
  publishedAt: string
}

export interface DashboardPayload {
  resume: {
    courseSlug: string
    courseTitle: string
    itemId: string
    itemTitle: string
    itemType: CurriculumItemType
    progress: CourseProgress
  } | null
  courses: EnrolledCourse[]
  deadlines: Array<{
    id: string
    courseSlug: string
    itemId: string
    title: string
    courseTitle: string
    type: CurriculumItemType
    dueAt: string
    state: 'overdue' | 'due-soon' | 'upcoming'
  }>
  feedback: Submission[]
  announcements: Announcement[]
  activity: Array<{ day: string; minutes: number }>
  totals: {
    itemsCompleted: number
    itemsTotal: number
    overall: number
    coursesComplete: number
    quizzesPassed: number
    labsComplete: number
    awaitingReview: number
  }
}
