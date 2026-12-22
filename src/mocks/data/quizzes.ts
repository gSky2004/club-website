/**
 * Demonstration quizzes.
 *
 * The module 3 quiz for JavaScript Programming uses all seven question types, so the
 * runner and the result review can be seen in full (FR-501).
 */

import type { Quiz } from '@/types/assessment'

export const seedQuizzes: Quiz[] = [
  {
    id: 'quiz-js-3',
    courseSlug: 'javascript-programming',
    itemId: 'i-js-12',
    title: 'Module 3 quiz: asynchronous JavaScript',
    instructions:
      'Twenty minutes, seven questions. You may flag a question and come back to it. Your answers save as you work, so a refresh will not lose them. The two written questions are marked by your instructor, so your score is provisional until they have been.',
    timeLimitMinutes: 20,
    attemptLimit: 2,
    passingScore: 70,
    questions: [
      {
        id: 'q-js-3-1',
        type: 'multiple_choice',
        prompt: 'A promise has settled. What can happen to it next?',
        marks: 2,
        explanation:
          'Once a promise settles it never changes again. That is what makes it safe to hold and pass around — anyone who reads it later sees the same result.',
        revisionItemIds: ['i-js-8'],
        options: [
          { id: 'a', text: 'It can move from fulfilled to rejected if an error occurs later' },
          { id: 'b', text: 'Nothing — a settled promise never changes again' },
          { id: 'c', text: 'It returns to pending until the next then handler runs' },
          { id: 'd', text: 'It is garbage collected immediately' },
        ],
        correctOptionId: 'b',
      },
      {
        id: 'q-js-3-2',
        type: 'true_false',
        prompt: 'fetch rejects its promise when the server responds with 404.',
        marks: 2,
        explanation:
          'It resolves. A 404 is a successful HTTP exchange with a failing status, so you must check res.ok yourself — otherwise your catch block never sees it.',
        revisionItemIds: ['i-js-9', 'i-js-10'],
        correctAnswer: false,
      },
      {
        id: 'q-js-3-3',
        type: 'multiple_select',
        prompt: 'Which of these run before a setTimeout callback scheduled with 0ms?',
        marks: 3,
        explanation:
          'Synchronous code runs first, then microtasks such as promise callbacks, then timers. A 0ms timer is not immediate.',
        revisionItemIds: ['i-js-7'],
        options: [
          { id: 'sync', text: 'The rest of the current synchronous code' },
          { id: 'promise', text: 'A then handler on an already-resolved promise' },
          { id: 'timeout', text: 'Another setTimeout scheduled with 10ms' },
          { id: 'none', text: 'Nothing — a 0ms timer runs immediately' },
        ],
        correctOptionIds: ['sync', 'promise'],
      },
      {
        id: 'q-js-3-4',
        type: 'fill_blank',
        prompt: 'Complete the sentence about handling failure in a promise chain.',
        marks: 2,
        explanation:
          'A single catch at the end handles a rejection from any step before it. One in the middle swallows the error and lets the chain continue with undefined.',
        revisionItemIds: ['i-js-8'],
        template: 'Put the catch at the ___ of the chain.',
        acceptedAnswers: ['end', 'bottom'],
      },
      {
        id: 'q-js-3-5',
        type: 'matching',
        prompt: 'Match each promise state to what it means.',
        marks: 3,
        explanation: 'Every promise is in exactly one of these three states.',
        revisionItemIds: ['i-js-8'],
        pairs: [
          { id: 'p1', left: 'Pending', right: 'The work has started and has not finished' },
          { id: 'p2', left: 'Fulfilled', right: 'The work succeeded and produced a value' },
          { id: 'p3', left: 'Rejected', right: 'The work failed and produced a reason' },
        ],
      },
      {
        id: 'q-js-3-6',
        type: 'short_answer',
        prompt:
          'You have ten independent requests to make. Why is awaiting them in a loop usually the wrong choice, and what would you do instead?',
        marks: 4,
        explanation:
          'Awaiting in a loop makes each request wait for the previous one, so ten requests take ten times as long as one. Promise.all starts them together and waits for all of them.',
        revisionItemIds: ['i-js-9'],
        guidance: 'Two or three sentences. Name the alternative.',
        modelAnswer:
          'Each await pauses the loop until that request finishes, so the total time is the sum of all ten rather than the slowest one. Because they do not depend on each other, start them together with Promise.all and await the array.',
      },
      {
        id: 'q-js-3-7',
        type: 'code',
        prompt:
          'Rewrite this chain using async and await, including the status check.\n\nfetch(url).then((res) => res.json()).then(render)',
        marks: 4,
        explanation:
          'The marks are for the status check and the try/catch, not just the syntax conversion. fetch does not reject on a failing status.',
        revisionItemIds: ['i-js-9', 'i-js-10'],
        language: 'javascript',
        starterCode: 'async function load(url) {\n  // your code here\n}',
        modelAnswer:
          'async function load(url) {\n  try {\n    const res = await fetch(url)\n    if (!res.ok) throw new Error(`HTTP ${res.status}`)\n    render(await res.json())\n  } catch (error) {\n    showError(error)\n  }\n}',
      },
    ],
  },
  {
    id: 'quiz-js-1',
    courseSlug: 'javascript-programming',
    itemId: 'i-js-3',
    title: 'Module 1 quiz: JavaScript foundations',
    instructions:
      'Fifteen minutes, four questions, covering types, coercion and scope. You have two attempts.',
    timeLimitMinutes: 15,
    attemptLimit: 2,
    passingScore: 70,
    questions: [
      {
        id: 'q-js-1-1',
        type: 'multiple_choice',
        prompt: 'What does typeof null return?',
        marks: 2,
        explanation: "'object' — a bug from 1995 that was kept for compatibility.",
        revisionItemIds: ['i-js-1'],
        options: [
          { id: 'a', text: "'null'" },
          { id: 'b', text: "'object'" },
          { id: 'c', text: "'undefined'" },
        ],
        correctOptionId: 'b',
      },
      {
        id: 'q-js-1-2',
        type: 'true_false',
        prompt: 'An empty array is falsy.',
        marks: 2,
        explanation:
          'It is truthy. Only false, 0, empty string, null, undefined and NaN are falsy — which is why you check array.length rather than the array itself.',
        revisionItemIds: ['i-js-1'],
        correctAnswer: false,
      },
      {
        id: 'q-js-1-3',
        type: 'fill_blank',
        prompt: 'Which comparison operator compares without coercion?',
        marks: 2,
        explanation: 'Triple equals compares type as well as value.',
        revisionItemIds: ['i-js-1'],
        template: 'Use ___ to compare without coercion.',
        acceptedAnswers: ['===', 'strict equality'],
      },
      {
        id: 'q-js-1-4',
        type: 'short_answer',
        prompt: 'Explain in your own words what a closure is, and give one use for it.',
        marks: 4,
        explanation:
          'A function keeps access to the scope it was created in, even after that scope has finished. That is how a counter keeps its count private.',
        revisionItemIds: ['i-js-2'],
        guidance: 'Two or three sentences.',
        modelAnswer:
          'A closure is a function together with the scope it was created in, which it can still read after that scope has returned. It is used to keep state private, such as a counter whose count cannot be reached from outside.',
      },
    ],
  },
  {
    id: 'quiz-git-4',
    courseSlug: 'git-and-github',
    itemId: 'i-git-5',
    title: 'Module 4 quiz: branching and merging',
    instructions:
      'Fifteen minutes, three questions. This is the last item in the course — pass it and Git and GitHub is complete.',
    timeLimitMinutes: 15,
    attemptLimit: 3,
    passingScore: 70,
    questions: [
      {
        id: 'q-git-1',
        type: 'multiple_choice',
        prompt: 'What does a merge conflict actually mean?',
        marks: 3,
        explanation:
          'Git could not decide automatically because both sides changed the same lines. It is asking you to choose, not reporting an error.',
        options: [
          { id: 'a', text: 'Two branches changed the same lines, so Git cannot choose for you' },
          { id: 'b', text: 'The repository is corrupted and must be re-cloned' },
          { id: 'c', text: 'Someone force-pushed over your work' },
        ],
        correctOptionId: 'a',
      },
      {
        id: 'q-git-2',
        type: 'true_false',
        prompt: 'Deleting a branch after it is merged loses the work that was on it.',
        marks: 2,
        explanation:
          'The commits are already on the branch you merged into. Deleting the branch removes only the label.',
        correctAnswer: false,
      },
      {
        id: 'q-git-3',
        type: 'multiple_select',
        prompt: 'Which of these make a commit message useful to someone else?',
        marks: 3,
        explanation:
          'A message explains why, in the present tense, and is scoped to one change. "Fixed stuff" tells the next person nothing.',
        options: [
          { id: 'why', text: 'It says why the change was made' },
          { id: 'scope', text: 'It covers one coherent change' },
          { id: 'length', text: 'It is as long as possible' },
          { id: 'vague', text: 'It summarises the week' },
        ],
        correctOptionIds: ['why', 'scope'],
      },
    ],
  },
  {
    id: 'quiz-html-2',
    courseSlug: 'html-css-fundamentals',
    itemId: 'i-html-7',
    title: 'Module 2 quiz: layout',
    instructions: 'Fifteen minutes, two questions on the box model, flexbox and grid.',
    timeLimitMinutes: 15,
    attemptLimit: 2,
    passingScore: 70,
    questions: [
      {
        id: 'q-html-1',
        type: 'multiple_choice',
        prompt: 'Which value makes width include padding and border?',
        marks: 3,
        explanation:
          'box-sizing: border-box is why almost every stylesheet starts by setting it on everything.',
        options: [
          { id: 'a', text: 'box-sizing: content-box' },
          { id: 'b', text: 'box-sizing: border-box' },
          { id: 'c', text: 'overflow: hidden' },
        ],
        correctOptionId: 'b',
      },
      {
        id: 'q-html-2',
        type: 'true_false',
        prompt: 'A flex item can shrink below its content size by default.',
        marks: 2,
        explanation:
          'It cannot: min-width defaults to auto, which is exactly why a long table or a wide code block can stretch a layout until you set min-width: 0.',
        correctAnswer: false,
      },
    ],
  },
]
