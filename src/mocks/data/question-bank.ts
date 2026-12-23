/**
 * The shared question bank (FR-607).
 *
 * Entries are copies, never references: importing one into a quiz copies it, so editing the
 * quiz afterwards cannot rewrite a paper a student has already sat (ADR-024).
 */

import type { QuestionBankEntry } from '@/types/instructor'

const DAY = 86_400_000

function daysAgo(days: number): string {
  return new Date(Date.now() - days * DAY).toISOString()
}

export const seedQuestionBank: QuestionBankEntry[] = [
  {
    id: 'qb-1',
    courseSlug: 'javascript-programming',
    courseTitle: 'JavaScript Programming',
    authorId: 'u-instructor',
    authorName: 'Baraka Mushi',
    tags: ['scope', 'fundamentals'],
    createdAt: daysAgo(40),
    usedInQuizIds: [],
    question: {
      id: 'qb-q-1',
      type: 'multiple_choice',
      prompt: 'Which keyword declares a variable that cannot be reassigned?',
      marks: 2,
      explanation: 'const binds the name once. The value it points at may still be mutable.',
      options: [
        { id: 'a', text: 'var' },
        { id: 'b', text: 'let' },
        { id: 'c', text: 'const' },
      ],
      correctOptionId: 'c',
    },
  },
  {
    id: 'qb-2',
    courseSlug: 'javascript-programming',
    courseTitle: 'JavaScript Programming',
    authorId: 'u-instructor',
    authorName: 'Baraka Mushi',
    tags: ['async', 'promises'],
    createdAt: daysAgo(32),
    usedInQuizIds: [],
    question: {
      id: 'qb-q-2',
      type: 'multiple_select',
      prompt: 'Which of these settle a promise?',
      marks: 3,
      explanation: 'resolve and reject settle it. then and catch observe one that has settled.',
      options: [
        { id: 'resolve', text: 'resolve' },
        { id: 'reject', text: 'reject' },
        { id: 'then', text: 'then' },
        { id: 'await', text: 'await' },
      ],
      correctOptionIds: ['resolve', 'reject'],
      partialCredit: true,
    },
  },
  {
    id: 'qb-3',
    courseSlug: 'html-css-fundamentals',
    courseTitle: 'HTML and CSS Fundamentals',
    authorId: 'u-instructor',
    authorName: 'Baraka Mushi',
    tags: ['accessibility', 'semantics'],
    createdAt: daysAgo(25),
    usedInQuizIds: [],
    question: {
      id: 'qb-q-3',
      type: 'short_answer',
      prompt: 'Why does a div with a click handler not replace a button?',
      marks: 4,
      explanation:
        'A button is focusable, announces its role, and fires on Enter and Space. A div does none of that until you add all of it by hand.',
      guidance: 'Two or three sentences. Mention keyboard users.',
      modelAnswer:
        'A button is reachable with the keyboard, announces itself as a button to a screen reader, and activates on Enter and Space. A div has no role, is not focusable, and ignores the keyboard unless you add a tabindex, a role and key handlers yourself.',
    },
  },
  {
    id: 'qb-4',
    courseSlug: 'git-and-github',
    courseTitle: 'Git and GitHub',
    authorId: 'u-instructor-2',
    authorName: 'Hawa Ndossi',
    tags: ['branching'],
    createdAt: daysAgo(18),
    usedInQuizIds: [],
    question: {
      id: 'qb-q-4',
      type: 'true_false',
      prompt: 'git merge rewrites the history of the branch being merged.',
      marks: 2,
      explanation: 'It does not. Merge adds a commit joining the two histories; rebase rewrites.',
      correctAnswer: false,
    },
  },
]
