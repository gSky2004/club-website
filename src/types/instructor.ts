/**
 * The instructor workspace: authoring, review and monitoring (Phase 5).
 *
 * Authoring types describe what an instructor edits; review types describe what they mark.
 * Both are separate from the learner-facing types in `assessment.ts` on purpose — an author
 * sees answer keys and rubric weights, a learner never does (ADR-019).
 */

import type {
  Assignment,
  AssignmentSubmission,
  ChallengeSubmission,
  Lab,
  Question,
  QuestionType,
  Quiz,
  RubricScore,
  SubmissionType,
} from '@/types/assessment'
import type { CurriculumItemType, PublicationStatus } from '@/types/catalogue'
import type { Difficulty } from '@/types/common'
import type { Lesson } from '@/types/learning'

// --- Authoring ---------------------------------------------------------------

export interface InstructorCourseSummary {
  slug: string
  title: string
  status: PublicationStatus
  category: string
  difficulty: Difficulty
  enrolledCount: number
  moduleCount: number
  itemCount: number
  /** Submissions and attempts waiting on this instructor for this course. */
  pendingReviews: number
  updatedAt: string
}

/** One curriculum item as the builder shows it, with whether its content exists yet. */
export interface BuilderItem {
  id: string
  title: string
  type: CurriculumItemType
  minutes: number
  mandatory: boolean
  /** False when the item is listed in the curriculum but has no content behind it. */
  hasContent: boolean
  /** Short description of what is missing, for the publish checklist. */
  contentWarning?: string
}

export interface BuilderModule {
  id: string
  title: string
  summary: string
  position: number
  items: BuilderItem[]
}

/** Everything the course builder needs in one request. */
export interface CourseBuilderView {
  slug: string
  title: string
  summary: string
  category: string
  difficulty: Difficulty
  hours: number
  status: PublicationStatus
  objectives: string[]
  prerequisiteSlugs: string[]
  instructorName: string
  enrolledCount: number
  updatedAt: string
  modules: BuilderModule[]
  /** Courses that may be set as prerequisites (published, not this one). */
  prerequisiteOptions: Array<{ slug: string; title: string }>
  /** Empty when the course is ready to publish (BR-073). */
  publishBlockers: string[]
}

export interface CourseMetaPayload {
  title: string
  summary: string
  category: string
  difficulty: Difficulty
  hours: number
  objectives: string[]
  prerequisiteSlugs: string[]
}

export interface ModulePayload {
  title: string
  summary: string
}

export interface ItemPayload {
  title: string
  type: CurriculumItemType
  minutes: number
  mandatory: boolean
}

export interface LessonEditorView {
  courseSlug: string
  courseTitle: string
  itemId: string
  lesson: Lesson
}

export interface QuizEditorView {
  courseSlug: string
  courseTitle: string
  itemId: string
  quiz: Quiz
  /** Lessons in this course, for revision recommendations (FR-512). */
  lessonOptions: Array<{ itemId: string; title: string }>
}

export interface AssignmentEditorView {
  courseSlug: string
  courseTitle: string
  itemId: string
  assignment: Assignment
}

export interface LabEditorView {
  courseSlug: string
  courseTitle: string
  itemId: string
  lab: Lab
}

export interface QuizSettingsPayload {
  title: string
  instructions: string
  timeLimitMinutes: number | null
  attemptLimit: number
  passingScore: number
}

export interface QuestionBankEntry {
  id: string
  /** The course the question was written for; shown so it is reused in context. */
  courseSlug: string
  courseTitle: string
  authorId: string
  authorName: string
  tags: string[]
  createdAt: string
  question: Question
  /** Quizzes currently using a copy of this question. */
  usedInQuizIds: string[]
}

export interface QuestionBankQuery {
  q?: string
  type?: QuestionType | undefined
  courseSlug?: string | undefined
}

// --- Review and grading ------------------------------------------------------

export type ReviewKind = 'assignment' | 'lab' | 'challenge' | 'quiz'

export const reviewKindLabel: Record<ReviewKind, string> = {
  assignment: 'Assignment',
  lab: 'Practical lab',
  challenge: 'Coding challenge',
  quiz: 'Quiz',
}

/** One row of the review queue (FR-1012). */
export interface ReviewQueueItem {
  /** Submission id, or attempt id for a quiz. */
  id: string
  kind: ReviewKind
  title: string
  courseSlug: string | null
  courseTitle: string
  studentId: string
  studentName: string
  submittedAt: string
  /** Whole days the student has been waiting, for ordering and for the overdue badge. */
  waitingDays: number
  late: boolean
  version: number
  /** Resubmission after changes were requested (BR-052). */
  resubmission: boolean
}

export interface ReviewQueueQuery {
  kind?: ReviewKind | undefined
  courseSlug?: string | undefined
  q?: string
}

export type GradeDecision = 'graded' | 'approved' | 'changes_requested'

export interface GradePayload {
  decision: GradeDecision
  /** Required for every decision: a grade without a reason teaches nothing (BR-057). */
  feedback: string
  rubricScores?: RubricScore[]
  score?: number
}

/** The grading screen for an assignment, lab or challenge submission. */
export interface SubmissionReviewView {
  kind: ReviewKind
  submissionId: string
  title: string
  courseSlug: string | null
  courseTitle: string
  brief: string
  requirements: string[]
  rubric: Assignment['rubric']
  maxScore: number
  acceptedSubmissionTypes: SubmissionType[]
  student: {
    id: string
    fullName: string
    programme: string
    yearOfStudy: number
    email: string
  }
  submission: AssignmentSubmission | ChallengeSubmission
  /** Every version, newest first. Earlier versions stay readable (BR-052). */
  history: Array<AssignmentSubmission | ChallengeSubmission>
}

/** One question a human has to mark, with the author's model answer beside it. */
export interface AttemptQuestionReview {
  questionId: string
  type: QuestionType
  prompt: string
  marks: number
  awarded: number
  answer: string
  modelAnswer: string
  guidance?: string
  language?: string
  /** True once a reviewer has marked it. */
  marked: boolean
}

export interface AttemptReviewView {
  attemptId: string
  quizTitle: string
  courseSlug: string
  courseTitle: string
  itemId: string
  student: { id: string; fullName: string; programme: string }
  submittedAt: string
  objectiveAwarded: number
  objectiveMarks: number
  totalMarks: number
  passingScore: number
  /** Null until everything has been marked. */
  finalPercentage: number | null
  questions: AttemptQuestionReview[]
}

export interface AttemptMarkPayload {
  marks: Array<{ questionId: string; awarded: number; comment?: string }>
  feedback: string
}

// --- Student monitoring ------------------------------------------------------

export interface StudentMonitorRow {
  userId: string
  fullName: string
  email: string
  programme: string
  yearOfStudy: number
  courseSlug: string
  courseTitle: string
  completedItems: number
  totalItems: number
  progressPercent: number
  averageScore: number | null
  pendingSubmissions: number
  lastActiveAt: string | null
  /** No activity in 21 days, or a failed mandatory assessment (FR-1017). */
  needsAttention: boolean
  attentionReason?: string
}

export interface InstructorDashboardView {
  instructorName: string
  courses: InstructorCourseSummary[]
  queue: ReviewQueueItem[]
  queueCount: number
  oldestWaitingDays: number
  studentCount: number
  publishedCount: number
  draftCount: number
  /** Students flagged by the monitoring rules, newest activity first. */
  needsAttention: StudentMonitorRow[]
  gradedLast7Days: number
}

export interface CourseAnnouncementPayload {
  title: string
  body: string
}
