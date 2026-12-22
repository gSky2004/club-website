/** Assignments, practical labs and coding challenges for the demonstration catalogue. */

import type { Assignment, Challenge, Lab } from '@/types/assessment'

const DAY = 86_400_000

function daysAhead(days: number, hour = 23, minute = 59): string {
  const date = new Date(Date.now() + days * DAY)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

function daysAgo(days: number, hour = 23, minute = 59): string {
  return daysAhead(-days, hour, minute)
}

export const seedAssignments: Assignment[] = [
  {
    id: 'as-html-portfolio',
    courseSlug: 'html-css-fundamentals',
    itemId: 'i-html-10',
    title: 'Build a responsive personal portfolio',
    brief:
      'Build a single-page portfolio for yourself: who you are, what you have built, and how to reach you. It must work on a 360px phone and on a 1440px monitor, using the layout techniques from this module. No framework — hand-written HTML and CSS only.',
    requirements: [
      'Semantic structure: header, nav, main, section, footer, with one h1 and no skipped heading levels',
      'A responsive layout using flexbox or grid, working from 360px upwards with no horizontal scrolling',
      'At least three projects, each with a title, a short description and the technologies used',
      'Accessible images: meaningful alt text, or empty alt for decorative images',
      'Text contrast of at least 4.5:1 against its background',
      'Deployed somewhere public, and the repository shared',
    ],
    rubric: [
      {
        id: 'r1',
        title: 'Semantic markup',
        description: 'Elements describe meaning; the heading outline is correct.',
        weight: 25,
      },
      {
        id: 'r2',
        title: 'Responsive layout',
        description: 'Works from 360px up with no overflow; the layout adapts rather than shrinks.',
        weight: 30,
      },
      {
        id: 'r3',
        title: 'Accessibility',
        description: 'Alt text, contrast, focus visibility and keyboard reachability.',
        weight: 25,
      },
      {
        id: 'r4',
        title: 'Code quality',
        description: 'Readable CSS, consistent naming, no large blocks of dead style.',
        weight: 20,
      },
    ],
    dueAt: daysAgo(2),
    lateAllowed: true,
    acceptedSubmissionTypes: ['repository', 'live_url', 'written'],
    resources: [
      {
        id: 'as-html-r1',
        label: 'Assignment brief',
        kind: 'doc',
        meta: 'DOCX · 88 KB',
        url: '#',
      },
      {
        id: 'as-html-r2',
        label: 'Starter files and example content',
        kind: 'zip',
        meta: 'ZIP · 32 KB',
        url: '#',
      },
    ],
    maxScore: 100,
  },
  {
    id: 'as-js-form',
    courseSlug: 'javascript-programming',
    itemId: 'i-js-14',
    title: 'Create a student registration form',
    brief:
      'Build a registration form that validates on the client and tells the person clearly what is wrong. No library — plain JavaScript, the DOM API, and the validation rules you decide on.',
    requirements: [
      'Fields: full name, email, registration number, programme, year of study, password and confirmation',
      'Validate on blur and on submit; never clear what the person typed',
      'Show each error beside its field, with aria-invalid and aria-describedby wired up',
      'Focus the first invalid field on a failed submit',
      'On success, show a confirmation without reloading the page',
    ],
    rubric: [
      {
        id: 'r1',
        title: 'Validation logic',
        description: 'Rules are correct, and the error messages say what to do.',
        weight: 35,
      },
      {
        id: 'r2',
        title: 'Accessibility',
        description: 'Labels, aria-invalid, aria-describedby, focus management.',
        weight: 30,
      },
      {
        id: 'r3',
        title: 'Resilience',
        description: 'Nothing is lost on failure; the form survives a mistake.',
        weight: 20,
      },
      { id: 'r4', title: 'Code quality', description: 'Readable, no copied blocks.', weight: 15 },
    ],
    dueAt: daysAhead(4),
    lateAllowed: true,
    acceptedSubmissionTypes: ['repository', 'live_url', 'written'],
    resources: [
      {
        id: 'as-js-r1',
        label: 'Assignment brief: registration form',
        kind: 'doc',
        meta: 'DOCX · 64 KB',
        url: '#',
      },
    ],
    maxScore: 100,
  },
  {
    id: 'as-js-calculator',
    courseSlug: 'javascript-programming',
    itemId: 'i-js-15',
    title: 'Develop a JavaScript calculator',
    brief:
      'Build a calculator that works with both mouse and keyboard. The interesting part is not the arithmetic — it is deciding what happens when someone presses the wrong thing.',
    requirements: [
      'The four operations, a decimal point, clear and backspace',
      'Full keyboard support, including Enter and Escape',
      'Division by zero is handled and explained, not shown as NaN or Infinity',
      'The display never overflows its container, however long the number',
      'Separate the calculation logic from the DOM code',
    ],
    rubric: [
      {
        id: 'r1',
        title: 'Correctness',
        description: 'Operations and edge cases behave as a calculator should.',
        weight: 35,
      },
      {
        id: 'r2',
        title: 'Separation of concerns',
        description: 'Calculation logic is testable without the DOM.',
        weight: 25,
      },
      {
        id: 'r3',
        title: 'Interaction',
        description: 'Keyboard and pointer both work; states are visible.',
        weight: 25,
      },
      { id: 'r4', title: 'Code quality', description: 'Readable and consistent.', weight: 15 },
    ],
    dueAt: daysAhead(18),
    lateAllowed: false,
    acceptedSubmissionTypes: ['repository', 'live_url'],
    resources: [],
    maxScore: 100,
  },
]

export const seedLabs: Lab[] = [
  {
    id: 'lab-js-debug',
    courseSlug: 'javascript-programming',
    itemId: 'i-js-11',
    title: 'Lab 3: debugging with browser dev tools',
    objectives: [
      'Read a stack trace and find the line that actually failed',
      'Pause execution with a breakpoint and inspect the values in scope',
      'Find a failing network request and read its response',
    ],
    difficulty: 'beginner',
    minutes: 45,
    tools: ['A modern browser', 'The starter project from the resources below'],
    prerequisites: ['Fetching data from an API'],
    starterResources: [
      {
        id: 'lab-js-r1',
        label: 'Starter project with three deliberate bugs',
        kind: 'zip',
        meta: 'ZIP · 28 KB',
        url: '#',
      },
    ],
    steps: [
      {
        id: 's1',
        title: 'Open the project and reproduce the first bug',
        body: 'Open index.html in your browser and click "Load courses". Nothing appears. Open the console before you touch the code.',
        expected: 'A red TypeError in the console, with a file name and line number.',
        hints: [
          'The console is under F12, or right-click and choose Inspect.',
          'Read the top line of the stack trace first — that is where it failed, not where it started.',
        ],
      },
      {
        id: 's2',
        title: 'Set a breakpoint and inspect the value',
        body: 'Click the line number in the Sources panel to set a breakpoint on the line that threw. Reload and click the button again.',
        expected:
          'Execution pauses. The Scope panel shows the variable is undefined rather than the array you expected.',
        hints: [
          'Hover a variable while paused to see its value.',
          'The data is nested one level deeper than the code assumes.',
        ],
      },
      {
        id: 's3',
        title: 'Find the failing request',
        body: 'Open the Network panel and reload. One request is in red.',
        expected:
          'A 404 for a misspelled path, with the response body visible in the Response tab.',
        hints: ['Filter by Fetch/XHR to hide images and stylesheets.'],
      },
      {
        id: 's4',
        title: 'Fix all three and confirm',
        body: 'Correct the path, the nesting mistake, and the missing status check. Reload with the console open.',
        expected: 'The course list renders and the console is clean.',
        hints: ['A 404 is a successful response with a failing status — check res.ok.'],
      },
    ],
    checklist: [
      { id: 'c1', text: 'Read the stack trace and identified the failing line', mandatory: true },
      { id: 'c2', text: 'Paused on a breakpoint and inspected a variable', mandatory: true },
      { id: 'c3', text: 'Found the failing request in the Network panel', mandatory: true },
      { id: 'c4', text: 'All three bugs fixed and the console is clean', mandatory: true },
      { id: 'c5', text: 'Added a status check so a 404 is handled', mandatory: false },
    ],
    deliverables: [
      'A repository with the fixed project',
      'A short note saying what each bug was and how you found it',
    ],
    acceptedSubmissionTypes: ['repository', 'written'],
  },
  {
    id: 'lab-js-transform',
    courseSlug: 'javascript-programming',
    itemId: 'i-js-6',
    title: 'Lab 2: transforming a dataset',
    objectives: [
      'Turn one shape of data into another with map, filter and reduce',
      'Avoid mutating the input',
      'Handle the empty case without crashing',
    ],
    difficulty: 'beginner',
    minutes: 45,
    tools: ['A modern browser or Node.js'],
    prerequisites: ['Arrays and iteration', 'Objects and destructuring'],
    starterResources: [
      {
        id: 'lab-js-t1',
        label: 'Starter data: 200 student records',
        kind: 'zip',
        meta: 'ZIP · 14 KB',
        url: '#',
      },
    ],
    steps: [
      {
        id: 's1',
        title: 'Load the data and look at it',
        body: 'Import the records and log the first one. Decide what shape you need before writing any transformation.',
        expected: 'One record logged, with name, programme, year and an array of marks.',
        hints: ['console.table is easier to read than console.log for arrays of objects.'],
      },
      {
        id: 's2',
        title: 'Produce a pass list',
        body: 'Build an array of names for students whose average mark is 50 or above, sorted highest first.',
        expected: 'An array of strings, longest-serving first, with no undefined entries.',
        hints: [
          'Sort mutates — sort a copy with [...records].',
          'Compute the average once per student rather than inside the comparator.',
        ],
      },
      {
        id: 's3',
        title: 'Handle the empty case',
        body: 'Run your code against an empty array.',
        expected:
          'An empty result, not a crash. reduce with no initial value throws on an empty array.',
        hints: ['Give reduce an initial value.'],
      },
    ],
    checklist: [
      { id: 'c1', text: 'Produced the pass list correctly', mandatory: true },
      { id: 'c2', text: 'Did not mutate the input array', mandatory: true },
      { id: 'c3', text: 'Handled an empty input without throwing', mandatory: true },
    ],
    deliverables: ['A repository containing your solution'],
    acceptedSubmissionTypes: ['repository', 'written'],
  },
  {
    id: 'lab-html-audit',
    courseSlug: 'html-css-fundamentals',
    itemId: 'i-html-9',
    title: 'Lab 2: semantic markup audit',
    objectives: [
      'Judge whether markup describes meaning or appearance',
      'Produce a correct heading outline',
      'Replace div soup with the right elements',
    ],
    difficulty: 'beginner',
    minutes: 45,
    tools: ['A modern browser'],
    prerequisites: ['Semantic elements'],
    starterResources: [
      {
        id: 'lab-html-r1',
        label: 'Page to audit',
        kind: 'zip',
        meta: 'ZIP · 11 KB',
        url: '#',
      },
    ],
    steps: [
      {
        id: 's1',
        title: 'Map the current outline',
        body: 'List every heading in the page in order, with its level. Mark where a level is skipped.',
        expected: 'A list showing at least two places where the outline jumps a level.',
        hints: ['The accessibility panel in dev tools shows the heading tree.'],
      },
      {
        id: 's2',
        title: 'Replace the containers',
        body: 'Swap the generic containers for header, nav, main, article, aside and footer where each is correct.',
        expected: 'One main, one h1, and landmarks that match what the sections actually are.',
        hints: ['If nothing fits, a div is still the right answer — do not force it.'],
      },
      {
        id: 's3',
        title: 'Check what you changed',
        body: 'Re-run the outline. Confirm no level is skipped and every landmark has a sensible label.',
        expected: 'A clean outline, and navigation regions distinguishable by name.',
        hints: ['Two nav elements need aria-label to tell them apart.'],
      },
    ],
    checklist: [
      { id: 'c1', text: 'Documented the original outline', mandatory: true },
      { id: 'c2', text: 'Replaced containers with the correct elements', mandatory: true },
      { id: 'c3', text: 'No heading level is skipped', mandatory: true },
      { id: 'c4', text: 'Landmarks are labelled where there is more than one', mandatory: false },
    ],
    deliverables: ['The corrected page', 'A note listing what you changed and why'],
    acceptedSubmissionTypes: ['repository', 'written'],
  },
]

export const seedChallenges: Challenge[] = [
  {
    id: 'ch-reverse-list',
    slug: 'reverse-a-linked-list',
    title: 'Reverse a linked list',
    summary: 'Reverse a singly linked list in place, without building a new one.',
    description:
      'Given the head of a singly linked list, reverse it and return the new head. Do it in one pass, changing the existing nodes rather than allocating a new list.',
    difficulty: 'easy',
    technologies: ['JavaScript', 'Python', 'Data structures'],
    requirements: [
      'One pass through the list',
      'Constant extra space — no new array or list',
      'Handle an empty list and a single-node list',
    ],
    examples: [
      { input: '1 → 2 → 3 → null', output: '3 → 2 → 1 → null' },
      { input: 'null', output: 'null', explanation: 'An empty list reverses to an empty list.' },
    ],
    constraints: ['0 ≤ length ≤ 10,000', 'Values fit in a 32-bit integer'],
    hints: [
      'You need three references: previous, current and next.',
      'Save next before you overwrite current.next, or you lose the rest of the list.',
    ],
    experiencePoints: 50,
    acceptedSubmissionTypes: ['repository', 'written'],
  },
  {
    id: 'ch-debounce',
    slug: 'write-a-debounce',
    title: 'Write a debounce function',
    summary: 'Delay a function until the calls stop coming.',
    description:
      'Write debounce(fn, wait) that returns a function which runs fn only after wait milliseconds have passed without another call. This is what stops a search box firing a request on every keystroke.',
    difficulty: 'medium',
    technologies: ['JavaScript'],
    requirements: [
      'Later calls reset the timer',
      'The arguments of the last call are the ones used',
      'this is preserved',
      'Provide a cancel method',
    ],
    examples: [
      {
        input: 'Three calls 50ms apart, wait = 100',
        output: 'fn runs once, 100ms after the third call',
      },
    ],
    constraints: ['No library', 'Works in a browser and in Node'],
    hints: [
      'Keep the timer id in a closure.',
      'Use a regular function, not an arrow, if you need this.',
    ],
    experiencePoints: 100,
    acceptedSubmissionTypes: ['repository', 'written'],
  },
  {
    id: 'ch-group-by',
    slug: 'group-records-by-field',
    title: 'Group records by a field',
    summary: 'Turn a flat array into an object keyed by one of its fields.',
    description:
      'Write groupBy(records, key) that returns an object mapping each distinct value of key to the array of records that have it. Then use it to count how many students are in each programme.',
    difficulty: 'easy',
    technologies: ['JavaScript', 'Data'],
    requirements: [
      'Works for any key present on the records',
      'Returns an empty object for an empty input',
      'Does not mutate the input',
    ],
    examples: [
      {
        input: "[{ y: 1 }, { y: 2 }, { y: 1 }], 'y'",
        output: '{ "1": [{ y: 1 }, { y: 1 }], "2": [{ y: 2 }] }',
      },
    ],
    constraints: ['One pass preferred'],
    hints: ['reduce with an object as the initial value is the shortest route.'],
    experiencePoints: 50,
    acceptedSubmissionTypes: ['repository', 'written'],
  },
  {
    id: 'ch-sql-top-students',
    slug: 'top-students-by-programme',
    title: 'Top students by programme',
    summary: 'A SQL query that returns the highest-scoring student in each programme.',
    description:
      'Given tables students(id, name, programme_id) and results(student_id, mark), write a query returning the highest-scoring student in each programme, with their mark. Handle ties by returning all of them.',
    difficulty: 'medium',
    technologies: ['SQL', 'PostgreSQL'],
    requirements: [
      'One query, no application-side filtering',
      'Ties are all returned',
      'Programmes with no results are excluded',
    ],
    examples: [
      {
        input: 'Two students in Computer Engineering, marks 80 and 80',
        output: 'Both rows returned',
      },
    ],
    constraints: ['Standard SQL or PostgreSQL dialect'],
    hints: [
      'A window function with RANK() handles ties; ROW_NUMBER() does not.',
      'Filter the ranked result in an outer query.',
    ],
    experiencePoints: 150,
    acceptedSubmissionTypes: ['written', 'repository'],
  },
  {
    id: 'ch-accessible-modal',
    slug: 'accessible-modal-dialog',
    title: 'Accessible modal dialog',
    summary: 'Build a dialog that keyboard and screen-reader users can actually use.',
    description:
      'Build a modal dialog without a library. The hard part is not the overlay — it is focus: trapping it inside, returning it on close, and making sure the rest of the page is hidden from assistive technology while the dialog is open.',
    difficulty: 'hard',
    technologies: ['JavaScript', 'Accessibility', 'HTML'],
    requirements: [
      'Focus moves into the dialog when it opens and is trapped there',
      'Escape closes it and focus returns to whatever opened it',
      'The rest of the page is inert while it is open',
      'role="dialog", aria-modal and a labelled title',
    ],
    examples: [
      {
        input: 'Tab repeatedly while the dialog is open',
        output: 'Focus cycles within the dialog and never reaches the page behind it',
      },
    ],
    constraints: ['No library', 'Must work with a screen reader'],
    hints: [
      'Query the focusable elements when the dialog opens, not when it is defined.',
      'The inert attribute does most of the work in current browsers.',
    ],
    experiencePoints: 200,
    acceptedSubmissionTypes: ['repository', 'live_url'],
  },
  {
    id: 'ch-rate-limiter',
    slug: 'design-a-rate-limiter',
    title: 'Design a rate limiter',
    summary: 'Limit a client to N requests per window, and explain the trade-offs.',
    description:
      'Implement a rate limiter that allows at most N requests per client per time window. Then write a short note comparing a fixed window, a sliding window and a token bucket, and say which you chose and why.',
    difficulty: 'expert',
    technologies: ['Node.js', 'System design'],
    requirements: [
      'Per-client limits',
      'Correct behaviour at the window boundary',
      'A written comparison of the three approaches',
    ],
    examples: [
      {
        input: '5 requests per minute; 6 arrive in 10 seconds',
        output: 'The sixth is rejected with the time until it may retry',
      },
    ],
    constraints: ['In-memory is acceptable', 'Explain how it would work across several servers'],
    hints: [
      'A fixed window allows a burst of 2N across a boundary.',
      'A token bucket smooths bursts without tracking every request.',
    ],
    experiencePoints: 300,
    acceptedSubmissionTypes: ['repository', 'written'],
  },
]
