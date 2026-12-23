/**
 * Quizzes, assignments, practical labs and coding challenges.
 *
 * Grading rules live in `src/features/assessment/lib/`. Everything marked here as a
 * frontend behaviour is also a backend obligation: the server must hold the authoritative
 * timer, withhold correct answers until submission, and re-grade on submit
 * (docs/api-contracts.md §6, BR-040 to BR-048).
 */

import type { Resource } from '@/types/learning'

export type QuestionType =
  | 'multiple_choice'
  | 'multiple_select'
  | 'true_false'
  | 'fill_blank'
  | 'short_answer'
  | 'code'
  | 'matching'

export const questionTypeLabel: Record<QuestionType, string> = {
  multiple_choice: 'Multiple choice',
  multiple_select: 'Select all that apply',
  true_false: 'True or false',
  fill_blank: 'Fill in the blank',
  short_answer: 'Short answer',
  code: 'Code',
  matching: 'Matching',
}

/** Types a machine can mark. The rest need a human (BR-043). */
export const objectiveTypes: QuestionType[] = [
  'multiple_choice',
  'multiple_select',
  'true_false',
  'fill_blank',
  'matching',
]

export interface QuestionBase {
  id: string
  type: QuestionType
  prompt: string
  marks: number
  /** Shown only after submission (BR-046). */
  explanation: string
  /** Lessons that cover this, for revision recommendations (FR-512). */
  revisionItemIds?: string[]
}

export interface ChoiceOption {
  id: string
  text: string
}

export interface MultipleChoiceQuestion extends QuestionBase {
  type: 'multiple_choice'
  options: ChoiceOption[]
  correctOptionId: string
}

export interface MultipleSelectQuestion extends QuestionBase {
  type: 'multiple_select'
  options: ChoiceOption[]
  correctOptionIds: string[]
  /** Default is all-or-nothing (BR-047). */
  partialCredit?: boolean
}

export interface TrueFalseQuestion extends QuestionBase {
  type: 'true_false'
  correctAnswer: boolean
}

export interface FillBlankQuestion extends QuestionBase {
  type: 'fill_blank'
  /** The sentence, with ___ marking the gap. */
  template: string
  acceptedAnswers: string[]
  caseSensitive?: boolean
}

export interface ShortAnswerQuestion extends QuestionBase {
  type: 'short_answer'
  guidance: string
  /** What a good answer contains; shown after submission, used by the reviewer. */
  modelAnswer: string
}

export interface CodeQuestion extends QuestionBase {
  type: 'code'
  language: string
  starterCode?: string
  modelAnswer: string
}

export interface MatchingPair {
  id: string
  left: string
  right: string
}

export interface MatchingQuestion extends QuestionBase {
  type: 'matching'
  pairs: MatchingPair[]
}

export type Question =
  | MultipleChoiceQuestion
  | MultipleSelectQuestion
  | TrueFalseQuestion
  | FillBlankQuestion
  | ShortAnswerQuestion
  | CodeQuestion
  | MatchingQuestion

export interface Quiz {
  id: string
  courseSlug: string
  /** The curriculum item this quiz belongs to. */
  itemId: string
  title: string
  instructions: string
  timeLimitMinutes: number | null
  attemptLimit: number
  passingScore: number
  questions: Question[]
}

/** What the learner sees before starting: no questions, no answers (FR-502). */
export interface QuizMeta {
  id: string
  itemId: string
  courseSlug: string
  title: string
  instructions: string
  timeLimitMinutes: number | null
  attemptLimit: number
  attemptsUsed: number
  attemptsRemaining: number
  passingScore: number
  questionCount: number
  totalMarks: number
  bestScore: number | null
  passed: boolean
  attempts: AttemptSummary[]
}

/** A question as delivered during an attempt: the answer key is absent. */
export type DeliveredQuestion =
  | Omit<MultipleChoiceQuestion, 'correctOptionId' | 'explanation'>
  | Omit<MultipleSelectQuestion, 'correctOptionIds' | 'explanation'>
  | Omit<TrueFalseQuestion, 'correctAnswer' | 'explanation'>
  | Omit<FillBlankQuestion, 'acceptedAnswers' | 'explanation'>
  | Omit<ShortAnswerQuestion, 'modelAnswer' | 'explanation'>
  | Omit<CodeQuestion, 'modelAnswer' | 'explanation'>
  | (Omit<MatchingQuestion, 'pairs' | 'explanation'> & {
      pairs: Array<{ id: string; left: string }>
      choices: string[]
    })

export type AnswerValue =
  | { kind: 'option'; optionId: string }
  | { kind: 'options'; optionIds: string[] }
  | { kind: 'boolean'; value: boolean }
  | { kind: 'text'; value: string }
  | { kind: 'matching'; pairs: Record<string, string> }

export type AttemptStatus = 'in_progress' | 'submitted' | 'time_expired'

export interface QuizAttempt {
  id: string
  quizId: string
  userId: string
  courseSlug: string
  itemId: string
  startedAt: string
  /** Null when the quiz is untimed. The server owns this value (BR-041). */
  expiresAt: string | null
  submittedAt?: string
  status: AttemptStatus
  answers: Record<string, AnswerValue>
  flagged: string[]
  provisionalScore?: number
  totalMarks?: number
  pendingReviewCount?: number
  passed?: boolean
  /** Marks a human gave for written and code answers, by question id (Phase 5). */
  manualMarks?: Record<string, { awarded: number; comment?: string }>
  reviewerName?: string
  reviewedAt?: string
  reviewFeedback?: string
}

export interface AttemptSummary {
  id: string
  startedAt: string
  submittedAt?: string
  status: AttemptStatus
  provisionalScore?: number
  totalMarks?: number
  passed?: boolean
  pendingReviewCount?: number
  best: boolean
}

/** The live attempt as the runner needs it. */
export interface ActiveAttempt {
  attempt: QuizAttempt
  questions: DeliveredQuestion[]
  quiz: { title: string; passingScore: number; timeLimitMinutes: number | null }
}

export interface QuestionResult {
  questionId: string
  prompt: string
  type: QuestionType
  marks: number
  awarded: number
  /** Null while a human has yet to review it (BR-044). */
  correct: boolean | null
  answered: boolean
  yourAnswer: string
  correctAnswer: string
  explanation: string
  revisionItemIds: string[]
  /** A marker's note on a written or code answer (Phase 5). */
  reviewerComment?: string
}

export interface AttemptResult {
  attemptId: string
  quizTitle: string
  courseSlug: string
  itemId: string
  status: AttemptStatus
  submittedAt: string
  provisionalScore: number
  totalMarks: number
  percentage: number
  passingScore: number
  passed: boolean
  pendingReviewCount: number
  results: QuestionResult[]
  /** Lessons to revisit, derived from the questions that were wrong (FR-512). */
  revision: Array<{ itemId: string; title: string }>
  attemptsRemaining: number
  /** Set once a human has finished marking the written answers (Phase 5). */
  reviewerName?: string
  reviewFeedback?: string
  reviewedAt?: string
}

// --- Assignments -------------------------------------------------------------

export type SubmissionType = 'file' | 'repository' | 'live_url' | 'written'

export const submissionTypeLabel: Record<SubmissionType, string> = {
  file: 'File upload',
  repository: 'GitHub repository',
  live_url: 'Live site',
  written: 'Written response',
}

export interface RubricCriterion {
  id: string
  title: string
  description: string
  /** Weights across an assignment total 100 (BR-055). */
  weight: number
}

export interface Assignment {
  id: string
  courseSlug: string
  itemId: string
  title: string
  brief: string
  requirements: string[]
  rubric: RubricCriterion[]
  dueAt: string | null
  lateAllowed: boolean
  acceptedSubmissionTypes: SubmissionType[]
  resources: Resource[]
  maxScore: number
}

export type AssignmentStatus =
  | 'not_started'
  | 'in_progress'
  | 'submitted'
  | 'under_review'
  | 'changes_requested'
  | 'approved'
  | 'graded'
  | 'overdue'

export const assignmentStatusLabel: Record<AssignmentStatus, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  submitted: 'Submitted',
  under_review: 'Under review',
  changes_requested: 'Changes requested',
  approved: 'Approved',
  graded: 'Graded',
  overdue: 'Overdue',
}

export interface SubmissionContent {
  repositoryUrl?: string
  liveUrl?: string
  response?: string
  files?: Array<{ name: string; size: number }>
}

export interface RubricScore {
  criterionId: string
  score: number
  comment?: string
}

/** Every submission is a version; earlier versions are immutable (BR-052). */
export interface AssignmentSubmission {
  id: string
  assignmentId: string
  userId: string
  version: number
  submittedAt: string
  late: boolean
  content: SubmissionContent
  status: Exclude<AssignmentStatus, 'not_started' | 'in_progress' | 'overdue'>
  score?: number
  rubricScores?: RubricScore[]
  feedback?: string
  reviewerName?: string
  reviewedAt?: string
}

export interface AssignmentView {
  assignment: Assignment
  status: AssignmentStatus
  submissions: AssignmentSubmission[]
  latest?: AssignmentSubmission
  canSubmit: boolean
  /** Why submission is closed, when it is. */
  blockedReason?: string
  courseTitle: string
}

export interface AssignmentSummary {
  assignmentId: string
  itemId: string
  courseSlug: string
  courseTitle: string
  title: string
  dueAt: string | null
  status: AssignmentStatus
  score?: number
  maxScore: number
}

// --- Practical labs ----------------------------------------------------------

export interface LabStep {
  id: string
  title: string
  body: string
  expected: string
  hints: string[]
}

export interface ChecklistItem {
  id: string
  text: string
  mandatory: boolean
}

export interface Lab {
  id: string
  courseSlug: string
  itemId: string
  title: string
  objectives: string[]
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  minutes: number
  tools: string[]
  prerequisites: string[]
  starterResources: Resource[]
  steps: LabStep[]
  checklist: ChecklistItem[]
  deliverables: string[]
  acceptedSubmissionTypes: SubmissionType[]
}

export interface LabProgress {
  labId: string
  userId: string
  checkedItemIds: string[]
  revealedHints: Record<string, number>
  updatedAt: string
}

export interface LabView {
  lab: Lab
  progress: LabProgress
  submission?: AssignmentSubmission
  courseTitle: string
  complete: boolean
}

// --- Coding challenges -------------------------------------------------------

export type ChallengeDifficulty = 'easy' | 'medium' | 'hard' | 'expert'

export const challengeDifficultyLabel: Record<ChallengeDifficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  expert: 'Expert',
}

export interface ChallengeExample {
  input: string
  output: string
  explanation?: string
}

export interface Challenge {
  id: string
  slug: string
  title: string
  summary: string
  description: string
  difficulty: ChallengeDifficulty
  technologies: string[]
  requirements: string[]
  examples: ChallengeExample[]
  constraints: string[]
  hints: string[]
  experiencePoints: number
  acceptedSubmissionTypes: SubmissionType[]
}

export interface ChallengeSubmission {
  id: string
  challengeId: string
  userId: string
  submittedAt: string
  content: SubmissionContent
  status: 'submitted' | 'under_review' | 'changes_requested' | 'accepted'
  feedback?: string
  reviewerName?: string
  reviewedAt?: string
  /** Awarded at most once per challenge (BR-064). */
  experienceAwarded?: number
}

export interface ChallengeSummary extends Challenge {
  completed: boolean
  attempted: boolean
}
