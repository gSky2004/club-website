/**
 * A teaching cohort for the instructor workspace (Phase 5).
 *
 * Phase 3 and 4 only needed one learner. An instructor needs a class: work waiting to be
 * marked, a resubmission in flight, someone who has gone quiet and someone who has failed a
 * mandatory assessment, so the review queue and the monitoring rules have something true to
 * show. Every person here is fictional (C-7).
 */

import type { AssignmentSubmission, ChallengeSubmission, QuizAttempt } from '@/types/assessment'
import type { Enrolment, ItemCompletion } from '@/types/learning'
import type { User } from '@/types/user'

const DAY = 86_400_000

function daysAgo(days: number, hour = 19, minute = 30): string {
  const date = new Date(Date.now() - days * DAY)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

interface CohortSpec {
  id: string
  fullName: string
  registrationNumber: string
  programme: string
  yearOfStudy: User['yearOfStudy']
  skillLevel: User['skillLevel']
  github: string
  lastActiveDays: number
}

const cohort: CohortSpec[] = [
  {
    id: 'u-student-amina',
    fullName: 'Amina Chuwa',
    registrationNumber: '220412009876',
    programme: 'Computer Engineering',
    yearOfStudy: 2,
    skillLevel: 'intermediate',
    github: 'aminachuwa',
    lastActiveDays: 1,
  },
  {
    id: 'u-student-joseph',
    fullName: 'Joseph Mkenda',
    registrationNumber: '220412004321',
    programme: 'Information Technology',
    yearOfStudy: 2,
    skillLevel: 'beginner',
    github: 'josephmkenda',
    lastActiveDays: 2,
  },
  {
    id: 'u-student-gift',
    fullName: 'Gift Shayo',
    registrationNumber: '210412001122',
    programme: 'Computer Engineering',
    yearOfStudy: 3,
    skillLevel: 'advanced',
    github: 'giftshayo',
    lastActiveDays: 3,
  },
  {
    id: 'u-student-sophia',
    fullName: 'Sophia Mbwana',
    registrationNumber: '220412007788',
    programme: 'Electronics and Telecommunication',
    yearOfStudy: 2,
    skillLevel: 'beginner',
    github: 'sophiambwana',
    // Gone quiet: the monitoring rule flags three weeks of silence (FR-1017).
    lastActiveDays: 27,
  },
  {
    id: 'u-student-emanuel',
    fullName: 'Emanuel Kavishe',
    registrationNumber: '210412003344',
    programme: 'Information Technology',
    yearOfStudy: 3,
    skillLevel: 'intermediate',
    github: 'emanuelkavishe',
    lastActiveDays: 4,
  },
]

export const seedCohortUsers: User[] = cohort.map((person) => ({
  id: person.id,
  fullName: person.fullName,
  email: `${person.fullName.toLowerCase().replace(/\s+/g, '.')}@student.dit.ac.tz`,
  registrationNumber: person.registrationNumber,
  phone: '0712000000',
  institution: 'Dar es Salaam Institute of Technology',
  programme: person.programme,
  yearOfStudy: person.yearOfStudy,
  interests: ['Web development'],
  skillLevel: person.skillLevel,
  githubUsername: person.github,
  roles: ['student'],
  membershipStatus: 'active',
  emailVerified: true,
  onboarding: {
    profileComplete: true,
    interestsComplete: true,
    levelComplete: true,
    pathComplete: true,
    nextStep: null,
  },
  selectedPathSlug: 'software-development',
  joinedAt: daysAgo(70, 9, 0),
  lastActiveAt: daysAgo(person.lastActiveDays, 17, 0),
}))

function enrol(userId: string, courseSlug: string, days: number, lastItemId: string): Enrolment {
  // Activity on the enrolment follows the person, so a quiet student stays quiet (FR-1017).
  const quietFor = cohort.find((person) => person.id === userId)?.lastActiveDays ?? 1
  return {
    id: `e-${userId}-${courseSlug}`,
    userId,
    courseSlug,
    enrolledAt: daysAgo(days, 10, 0),
    lastItemId,
    lastActiveAt: daysAgo(quietFor, 17, 0),
  }
}

export const seedCohortEnrolments: Enrolment[] = [
  enrol('u-student-amina', 'javascript-programming', 40, 'i-js-12'),
  enrol('u-student-amina', 'html-css-fundamentals', 70, 'i-html-10'),
  enrol('u-student-joseph', 'javascript-programming', 36, 'i-js-9'),
  enrol('u-student-gift', 'javascript-programming', 44, 'i-js-14'),
  enrol('u-student-gift', 'react-development', 20, 'i-react-1'),
  enrol('u-student-sophia', 'html-css-fundamentals', 60, 'i-html-4'),
  enrol('u-student-emanuel', 'javascript-programming', 30, 'i-js-11'),
]

function done(
  userId: string,
  itemId: string,
  courseSlug: string,
  days: number,
  type: ItemCompletion['type'] = 'lesson',
  extra: Partial<ItemCompletion> = {},
): ItemCompletion {
  return {
    id: `done-${userId}-${itemId}`,
    userId,
    courseSlug,
    itemId,
    type,
    completedAt: daysAgo(days),
    ...extra,
  }
}

export const seedCohortCompletions: ItemCompletion[] = [
  // Amina is the strongest of the group and is nearly through module 3.
  done('u-student-amina', 'i-js-1', 'javascript-programming', 38),
  done('u-student-amina', 'i-js-2', 'javascript-programming', 37),
  done('u-student-amina', 'i-js-3', 'javascript-programming', 35, 'quiz', {
    score: 92,
    passed: true,
  }),
  done('u-student-amina', 'i-js-4', 'javascript-programming', 30),
  done('u-student-amina', 'i-js-5', 'javascript-programming', 26),
  done('u-student-amina', 'i-js-6', 'javascript-programming', 22, 'lab'),
  done('u-student-amina', 'i-js-7', 'javascript-programming', 14),
  done('u-student-amina', 'i-js-8', 'javascript-programming', 8),
  done('u-student-amina', 'i-js-9', 'javascript-programming', 4),

  // Amina has worked through HTML and CSS as far as the final assignment she submitted.
  done('u-student-amina', 'i-html-1', 'html-css-fundamentals', 68),
  done('u-student-amina', 'i-html-2', 'html-css-fundamentals', 66),
  done('u-student-amina', 'i-html-3', 'html-css-fundamentals', 64, 'lab'),
  done('u-student-amina', 'i-html-4', 'html-css-fundamentals', 60),
  done('u-student-amina', 'i-html-5', 'html-css-fundamentals', 56),
  done('u-student-amina', 'i-html-6', 'html-css-fundamentals', 52),
  done('u-student-amina', 'i-html-7', 'html-css-fundamentals', 48, 'quiz', {
    score: 90,
    passed: true,
  }),
  done('u-student-amina', 'i-html-8', 'html-css-fundamentals', 44),
  done('u-student-amina', 'i-html-9', 'html-css-fundamentals', 40, 'lab'),

  // Joseph has failed the module 1 quiz and has not retaken it (FR-1017).
  done('u-student-joseph', 'i-js-1', 'javascript-programming', 34),
  done('u-student-joseph', 'i-js-2', 'javascript-programming', 30),
  done('u-student-joseph', 'i-js-3', 'javascript-programming', 25, 'quiz', {
    score: 45,
    passed: false,
  }),

  // Gift has finished the taught content and is working on the final assignments.
  done('u-student-gift', 'i-js-1', 'javascript-programming', 42),
  done('u-student-gift', 'i-js-2', 'javascript-programming', 41),
  done('u-student-gift', 'i-js-3', 'javascript-programming', 40, 'quiz', {
    score: 88,
    passed: true,
  }),
  done('u-student-gift', 'i-js-4', 'javascript-programming', 36),
  done('u-student-gift', 'i-js-5', 'javascript-programming', 33),
  done('u-student-gift', 'i-js-6', 'javascript-programming', 30, 'lab'),
  done('u-student-gift', 'i-js-7', 'javascript-programming', 26),
  done('u-student-gift', 'i-js-8', 'javascript-programming', 22),
  done('u-student-gift', 'i-js-9', 'javascript-programming', 18),
  done('u-student-gift', 'i-js-10', 'javascript-programming', 15),
  done('u-student-gift', 'i-js-11', 'javascript-programming', 12, 'lab'),
  done('u-student-gift', 'i-js-12', 'javascript-programming', 10, 'quiz', {
    score: 81,
    passed: true,
  }),
  done('u-student-gift', 'i-js-13', 'javascript-programming', 6),

  // Sophia stopped part way through module 2 and has not been back.
  done('u-student-sophia', 'i-html-1', 'html-css-fundamentals', 58),
  done('u-student-sophia', 'i-html-2', 'html-css-fundamentals', 55),
  done('u-student-sophia', 'i-html-3', 'html-css-fundamentals', 50, 'lab'),

  // Emanuel is mid-module-3.
  done('u-student-emanuel', 'i-js-1', 'javascript-programming', 28),
  done('u-student-emanuel', 'i-js-2', 'javascript-programming', 26),
  done('u-student-emanuel', 'i-js-3', 'javascript-programming', 24, 'quiz', {
    score: 74,
    passed: true,
  }),
  done('u-student-emanuel', 'i-js-4', 'javascript-programming', 20),
  done('u-student-emanuel', 'i-js-5', 'javascript-programming', 16),
  done('u-student-emanuel', 'i-js-6', 'javascript-programming', 12, 'lab'),
  done('u-student-emanuel', 'i-js-7', 'javascript-programming', 7),
]

/** Work waiting to be marked, so the review queue is not empty on a first visit. */
export const seedCohortSubmissions: AssignmentSubmission[] = [
  {
    id: 'sub-gift-form-1',
    assignmentId: 'as-js-form',
    userId: 'u-student-gift',
    version: 1,
    submittedAt: daysAgo(5, 22, 40),
    late: false,
    content: {
      repositoryUrl: 'https://github.com/giftshayo/registration-form',
      liveUrl: 'https://giftshayo.github.io/registration-form',
      response:
        'Validation runs on blur and again on submit. The error summary is a live region, so a screen reader announces it.',
    },
    status: 'submitted',
  },
  {
    id: 'sub-amina-portfolio-1',
    assignmentId: 'as-html-portfolio',
    userId: 'u-student-amina',
    version: 1,
    submittedAt: daysAgo(9, 20, 15),
    late: false,
    content: { repositoryUrl: 'https://github.com/aminachuwa/portfolio' },
    status: 'changes_requested',
    feedback:
      'The layout breaks below 360px: the project grid forces a horizontal scrollbar. Fix that and resubmit.',
    reviewerName: 'Baraka Mushi',
    reviewedAt: daysAgo(7, 11, 0),
  },
  {
    // The resubmission that answers the feedback above (BR-052, journey J5).
    id: 'sub-amina-portfolio-2',
    assignmentId: 'as-html-portfolio',
    userId: 'u-student-amina',
    version: 2,
    submittedAt: daysAgo(2, 21, 5),
    late: false,
    content: {
      repositoryUrl: 'https://github.com/aminachuwa/portfolio',
      response: 'The grid is now one column below 480px and I checked it at 360px.',
    },
    status: 'submitted',
  },
  {
    id: 'sub-emanuel-debug-1',
    assignmentId: 'lab-js-debug',
    userId: 'u-student-emanuel',
    version: 1,
    submittedAt: daysAgo(1, 23, 20),
    // Late, and the assignment permits late work, so it is accepted and flagged (BR-051).
    late: true,
    content: {
      repositoryUrl: 'https://github.com/emanuelkavishe/debug-lab',
      response: 'The fetch was resolving after the component unmounted. I added an abort.',
    },
    status: 'submitted',
  },
]

/** An attempt with a written answer nobody has marked yet (BR-044). */
export const seedCohortAttempts: QuizAttempt[] = [
  {
    id: 'at-amina-js-1',
    quizId: 'quiz-js-1',
    userId: 'u-student-amina',
    courseSlug: 'javascript-programming',
    itemId: 'i-js-3',
    startedAt: daysAgo(35, 15, 0),
    expiresAt: daysAgo(35, 15, 15),
    submittedAt: daysAgo(35, 15, 12),
    status: 'submitted',
    answers: {
      'q-js-1-1': { kind: 'option', optionId: 'b' },
      'q-js-1-2': { kind: 'boolean', value: false },
      'q-js-1-3': { kind: 'text', value: '===' },
      'q-js-1-4': {
        kind: 'text',
        value:
          'A closure is when an inner function keeps the variables of the function it was defined in, even after that outer function has returned. I used one to keep a running total that nothing else can change.',
      },
    },
    flagged: [],
    provisionalScore: 6,
    totalMarks: 10,
    pendingReviewCount: 1,
    passed: true,
  },
]

export const seedChallengeSubmissions: ChallengeSubmission[] = [
  {
    id: 'csub-gift-reverse-1',
    challengeId: 'ch-reverse-list',
    userId: 'u-student-gift',
    submittedAt: daysAgo(3, 22, 0),
    content: {
      repositoryUrl: 'https://github.com/giftshayo/reverse-linked-list',
      response: 'Iterative, three pointers, no extra allocation. Tests cover the empty list.',
    },
    status: 'submitted',
  },
]
