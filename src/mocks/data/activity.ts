/**
 * Recorded learning activity for the demonstration accounts.
 *
 * Dates are generated relative to today so the dashboard always shows a believable
 * recent week rather than a frozen snapshot. Progress is never seeded as a percentage —
 * it is computed from these records (BR-030).
 */

import type { Announcement, Enrolment, ItemCompletion, Submission } from '@/types/learning'

const DAY = 86_400_000

function daysAgo(days: number, hour = 19, minute = 30): string {
  const date = new Date(Date.now() - days * DAY)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

function daysAhead(days: number, hour = 23, minute = 59): string {
  const date = new Date(Date.now() + days * DAY)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

const STUDENT = 'u-student-active'

export const seedEnrolments: Enrolment[] = [
  {
    id: 'e-1',
    userId: STUDENT,
    courseSlug: 'html-css-fundamentals',
    enrolledAt: daysAgo(96),
    lastItemId: 'i-html-10',
    lastActiveAt: daysAgo(9),
  },
  {
    id: 'e-2',
    userId: STUDENT,
    courseSlug: 'git-and-github',
    enrolledAt: daysAgo(58),
    lastItemId: 'i-git-5',
    lastActiveAt: daysAgo(3),
  },
  {
    id: 'e-3',
    userId: STUDENT,
    courseSlug: 'javascript-programming',
    enrolledAt: daysAgo(34),
    lastItemId: 'i-js-8',
    lastScrollRatio: 0.42,
    lastActiveAt: daysAgo(1),
  },
  // An instructor enrolled as a learner in a course they do not teach (AS-3).
  {
    id: 'e-4',
    userId: 'u-instructor',
    courseSlug: 'postgresql-database-design',
    enrolledAt: daysAgo(20),
    lastActiveAt: daysAgo(6),
  },
]

function lessonDone(
  itemId: string,
  courseSlug: string,
  days: number,
  type: ItemCompletion['type'] = 'lesson',
  extra: Partial<ItemCompletion> = {},
): ItemCompletion {
  return {
    id: `done-${itemId}`,
    userId: STUDENT,
    courseSlug,
    itemId,
    type,
    completedAt: daysAgo(days),
    ...extra,
  }
}

export const seedCompletions: ItemCompletion[] = [
  // HTML and CSS Fundamentals — every lesson, lab and quiz done; the final assignment is not.
  lessonDone('i-html-1', 'html-css-fundamentals', 94),
  lessonDone('i-html-2', 'html-css-fundamentals', 93),
  lessonDone('i-html-3', 'html-css-fundamentals', 90, 'lab'),
  lessonDone('i-html-4', 'html-css-fundamentals', 86),
  lessonDone('i-html-5', 'html-css-fundamentals', 84),
  lessonDone('i-html-6', 'html-css-fundamentals', 82),
  lessonDone('i-html-7', 'html-css-fundamentals', 80, 'quiz', { score: 85, passed: true }),
  lessonDone('i-html-8', 'html-css-fundamentals', 76),
  lessonDone('i-html-9', 'html-css-fundamentals', 74, 'lab'),

  // Git and GitHub — one quiz left.
  lessonDone('i-git-1', 'git-and-github', 56),
  lessonDone('i-git-2', 'git-and-github', 55),
  lessonDone('i-git-3', 'git-and-github', 40),
  lessonDone('i-git-4', 'git-and-github', 38, 'lab'),

  // JavaScript Programming — modules 1 and 2 complete, part way through module 3.
  lessonDone('i-js-1', 'javascript-programming', 33),
  lessonDone('i-js-2', 'javascript-programming', 31),
  lessonDone('i-js-3', 'javascript-programming', 28, 'quiz', { score: 78, passed: true }),
  lessonDone('i-js-4', 'javascript-programming', 20),
  lessonDone('i-js-5', 'javascript-programming', 12),
  lessonDone('i-js-6', 'javascript-programming', 6, 'lab'),
  lessonDone('i-js-7', 'javascript-programming', 1),
]

/** Deadlines attached to curriculum items, keyed by item id. */
export const seedDueDates: Record<string, string> = {
  'i-html-10': daysAgo(2, 23, 59), // overdue
  'i-git-5': daysAhead(1),
  'i-js-14': daysAhead(4),
  'i-js-11': daysAhead(6),
}

export const seedSubmissions: Submission[] = [
  {
    id: 's-1',
    userId: STUDENT,
    courseSlug: 'html-css-fundamentals',
    itemId: 'i-html-9',
    itemTitle: 'Lab 2: semantic markup audit',
    submittedAt: daysAgo(6, 21, 10),
    status: 'changes_requested',
    feedback:
      'Four of the headings still skip a level — h2 straight to h4 in the services section. Fix the outline and resubmit; everything else is ready.',
    reviewerName: 'Baraka Mushi',
    reviewedAt: daysAgo(5, 9, 15),
  },
  {
    id: 's-2',
    userId: STUDENT,
    courseSlug: 'javascript-programming',
    itemId: 'i-js-6',
    itemTitle: 'Lab 2: transforming a dataset',
    submittedAt: daysAgo(6, 20, 0),
    status: 'graded',
    score: 82,
    maxScore: 100,
    feedback:
      'Clean separation between loading the data and transforming it. Handle the empty-array case before you call this finished — reduce with no initial value throws.',
    reviewerName: 'Baraka Mushi',
    reviewedAt: daysAgo(2, 11, 30),
  },
]

export const seedAnnouncements: Announcement[] = [
  {
    id: 'an-1',
    title: 'React Development opens next week',
    body: 'Enrolment opens on Monday for anyone who has finished JavaScript Programming. The course runs for eight weeks and ends with a single-page application reviewed by a mentor.',
    scope: 'global',
    authorName: 'Club leaders',
    publishedAt: daysAgo(1, 8, 0),
  },
  {
    id: 'an-2',
    title: 'Lab 2 deadline extended by three days',
    body: 'Several of you lost work to the power cuts on campus last week. The deadline for the semantic markup audit moves to Friday. Resubmissions are still welcome after that; they will simply be marked late.',
    scope: 'course',
    courseSlug: 'html-css-fundamentals',
    authorName: 'Baraka Mushi',
    publishedAt: daysAgo(3, 17, 45),
  },
  {
    id: 'an-3',
    title: 'Code review clinic moved to Block C',
    body: 'The online clinic is now in person, in Block C Lab 2. Bring a pull request you want read.',
    scope: 'global',
    authorName: 'Club leaders',
    publishedAt: daysAgo(8, 12, 0),
  },
]
