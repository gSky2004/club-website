/**
 * Recorded assessment activity for the demonstration accounts: quiz attempts already made,
 * work already submitted, and lab progress already saved.
 */

import type { AssignmentSubmission, LabProgress, QuizAttempt } from '@/types/assessment'

const DAY = 86_400_000

function daysAgo(days: number, hour = 19, minute = 30): string {
  const date = new Date(Date.now() - days * DAY)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

const STUDENT = 'u-student-active'

export const seedAttempts: QuizAttempt[] = [
  {
    id: 'at-js-1',
    quizId: 'quiz-js-1',
    userId: STUDENT,
    courseSlug: 'javascript-programming',
    itemId: 'i-js-3',
    startedAt: daysAgo(28, 18, 0),
    expiresAt: daysAgo(28, 18, 15),
    submittedAt: daysAgo(28, 18, 11),
    status: 'submitted',
    answers: {
      'q-js-1-1': { kind: 'option', optionId: 'b' },
      'q-js-1-2': { kind: 'boolean', value: false },
      'q-js-1-3': { kind: 'text', value: '===' },
      'q-js-1-4': {
        kind: 'text',
        value:
          'A closure is a function that still remembers the variables around it after that code has finished running. You can use it to keep a counter private.',
      },
    },
    flagged: [],
    provisionalScore: 6,
    totalMarks: 10,
    pendingReviewCount: 1,
    passed: true,
  },
  {
    id: 'at-html-2',
    quizId: 'quiz-html-2',
    userId: STUDENT,
    courseSlug: 'html-css-fundamentals',
    itemId: 'i-html-7',
    startedAt: daysAgo(80, 16, 0),
    expiresAt: daysAgo(80, 16, 15),
    submittedAt: daysAgo(80, 16, 9),
    status: 'submitted',
    answers: {
      'q-html-1': { kind: 'option', optionId: 'b' },
      'q-html-2': { kind: 'boolean', value: false },
    },
    flagged: [],
    provisionalScore: 5,
    totalMarks: 5,
    pendingReviewCount: 0,
    passed: true,
  },
]

export const seedAssignmentSubmissions: AssignmentSubmission[] = [
  // A lab reviewed with changes requested, so resubmission can be demonstrated (BR-053).
  {
    id: 'sub-html-audit-1',
    assignmentId: 'lab-html-audit',
    userId: STUDENT,
    version: 1,
    submittedAt: daysAgo(6, 21, 10),
    late: false,
    content: {
      repositoryUrl: 'https://github.com/neemakileo/semantic-audit',
      response:
        'I replaced the wrapper divs with header, nav, main and footer, and fixed the outline in the services section.',
    },
    status: 'changes_requested',
    feedback:
      'Four of the headings still skip a level — h2 straight to h4 in the services section. Fix the outline and resubmit; everything else is ready.',
    reviewerName: 'Baraka Mushi',
    reviewedAt: daysAgo(5, 9, 15),
  },
  // A lab graded, so the dashboard has real feedback to show.
  {
    id: 'sub-js-transform-1',
    assignmentId: 'lab-js-transform',
    userId: STUDENT,
    version: 1,
    submittedAt: daysAgo(6, 20, 0),
    late: false,
    content: {
      repositoryUrl: 'https://github.com/neemakileo/dataset-transform',
    },
    status: 'graded',
    score: 82,
    rubricScores: [],
    feedback:
      'Clean separation between loading the data and transforming it. Handle the empty-array case before you call this finished — reduce with no initial value throws.',
    reviewerName: 'Baraka Mushi',
    reviewedAt: daysAgo(2, 11, 30),
  },
]

export const seedLabProgress: LabProgress[] = [
  {
    labId: 'lab-js-transform',
    userId: STUDENT,
    checkedItemIds: ['c1', 'c2', 'c3'],
    revealedHints: {},
    updatedAt: daysAgo(6, 19, 50),
  },
  // A lab started but not finished, so the saved-progress behaviour is visible (FR-704).
  {
    labId: 'lab-js-debug',
    userId: STUDENT,
    checkedItemIds: ['c1'],
    revealedHints: { s1: 1 },
    updatedAt: daysAgo(1, 20, 15),
  },
]
