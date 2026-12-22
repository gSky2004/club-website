/**
 * Prototype content for the Phase 1 previews.
 *
 * All people, submissions and figures here are FICTIONAL demonstration data (constraint C-3).
 * Phase 2 replaces this module with the mock service layer; until then it exists so the
 * prototypes show believable density rather than placeholder text.
 */

import type {
  PreviewActivity,
  PreviewCompletionPoint,
  PreviewCourse,
  PreviewCurriculumItem,
  PreviewDeadline,
  PreviewEnrolledCourse,
  PreviewFeedback,
  PreviewMembershipRequest,
  PreviewModule,
  PreviewPathStage,
  PreviewReviewItem,
} from './types'

export const student = {
  firstName: 'Neema',
  fullName: 'Neema Kileo',
  programme: 'Computer Engineering',
  year: 2,
  streakDays: 12,
} as const

export const instructor = {
  fullName: 'Baraka Mushi',
  courses: 3,
  students: 128,
} as const

export const administrator = {
  fullName: 'Asha Mwinyi',
} as const

export const catalogue: PreviewCourse[] = [
  {
    slug: 'html-css-fundamentals',
    title: 'HTML and CSS Fundamentals',
    category: 'Web Development',
    instructor: 'Baraka Mushi',
    difficulty: 'Beginner',
    hours: 18,
    lessons: 24,
    enrolled: 86,
    summary:
      'Document structure, semantic markup, the box model, flexbox and grid, and responsive layout from a mobile-first starting point.',
  },
  {
    slug: 'javascript-programming',
    title: 'JavaScript Programming',
    category: 'Web Development',
    instructor: 'Baraka Mushi',
    difficulty: 'Beginner',
    hours: 26,
    lessons: 32,
    enrolled: 74,
    summary:
      'Types, functions, arrays and objects, the DOM, asynchronous JavaScript and fetch, and debugging in the browser.',
  },
  {
    slug: 'git-and-github',
    title: 'Git and GitHub',
    category: 'Tooling',
    instructor: 'Zawadi Komba',
    difficulty: 'Beginner',
    hours: 8,
    lessons: 12,
    enrolled: 103,
    summary:
      'Version control from first commit to pull request: branching, merging, resolving conflicts and reviewing code in a team.',
  },
  {
    slug: 'react-development',
    title: 'React Development',
    category: 'Web Development',
    instructor: 'Baraka Mushi',
    difficulty: 'Intermediate',
    hours: 32,
    lessons: 28,
    enrolled: 41,
    summary:
      'Components, state, effects, routing and data fetching, building toward a complete single-page application.',
  },
  {
    slug: 'nodejs-and-express',
    title: 'Node.js and Express',
    category: 'Backend',
    instructor: 'Zawadi Komba',
    difficulty: 'Intermediate',
    hours: 28,
    lessons: 22,
    enrolled: 35,
    summary:
      'Server-side JavaScript, HTTP fundamentals, REST API design, middleware, validation and error handling.',
  },
  {
    slug: 'postgresql-database-design',
    title: 'PostgreSQL Database Design',
    category: 'Databases',
    instructor: 'Hawa Ndossi',
    difficulty: 'Intermediate',
    hours: 24,
    lessons: 20,
    enrolled: 29,
    summary:
      'Relational modelling, normalisation, keys and constraints, indexing, joins and query performance.',
  },
  {
    slug: 'python-programming',
    title: 'Python Programming',
    category: 'Programming',
    instructor: 'Hawa Ndossi',
    difficulty: 'Beginner',
    hours: 22,
    lessons: 26,
    enrolled: 68,
    summary:
      'Syntax, data structures, functions, files and modules, with practical scripting exercises throughout.',
  },
  {
    slug: 'introduction-to-ai',
    title: 'Introduction to Artificial Intelligence',
    category: 'Artificial Intelligence',
    instructor: 'Hawa Ndossi',
    difficulty: 'Intermediate',
    hours: 20,
    lessons: 18,
    enrolled: 52,
    summary:
      'Search, knowledge representation, an introduction to learning from data, and where AI genuinely helps.',
  },
  {
    slug: 'machine-learning-fundamentals',
    title: 'Machine Learning Fundamentals',
    category: 'Artificial Intelligence',
    instructor: 'Hawa Ndossi',
    difficulty: 'Advanced',
    hours: 36,
    lessons: 24,
    enrolled: 18,
    summary:
      'Regression, classification, model evaluation, overfitting and regularisation, worked with real datasets.',
  },
]

export const featuredCourses = catalogue.slice(0, 3)

export const enrolledCourses: PreviewEnrolledCourse[] = [
  {
    slug: 'javascript-programming',
    title: 'JavaScript Programming',
    instructor: 'Baraka Mushi',
    completedItems: 19,
    totalItems: 32,
    nextItem: 'Asynchronous JavaScript: promises',
    nextItemType: 'Lesson',
  },
  {
    slug: 'git-and-github',
    title: 'Git and GitHub',
    instructor: 'Zawadi Komba',
    completedItems: 10,
    totalItems: 12,
    nextItem: 'Module 4 quiz: branching and merging',
    nextItemType: 'Quiz',
  },
  {
    slug: 'html-css-fundamentals',
    title: 'HTML and CSS Fundamentals',
    instructor: 'Baraka Mushi',
    completedItems: 24,
    totalItems: 24,
    nextItem: 'Final project: responsive portfolio',
    nextItemType: 'Assignment',
  },
]

export const deadlines: PreviewDeadline[] = [
  {
    id: 'd1',
    title: 'Build a responsive personal portfolio',
    course: 'HTML and CSS Fundamentals',
    kind: 'Assignment',
    dueLabel: 'Due 2 days ago',
    state: 'overdue',
  },
  {
    id: 'd2',
    title: 'Module 4 quiz: branching and merging',
    course: 'Git and GitHub',
    kind: 'Quiz',
    dueLabel: 'Due tomorrow, 23:59',
    state: 'due-soon',
  },
  {
    id: 'd3',
    title: 'Create a student registration form',
    course: 'JavaScript Programming',
    kind: 'Assignment',
    dueLabel: 'Due in 4 days',
    state: 'upcoming',
  },
  {
    id: 'd4',
    title: 'Lab 3: debugging with browser dev tools',
    course: 'JavaScript Programming',
    kind: 'Lab',
    dueLabel: 'Due in 6 days',
    state: 'upcoming',
  },
]

export const recentFeedback: PreviewFeedback[] = [
  {
    id: 'f1',
    item: 'Develop a JavaScript calculator',
    course: 'JavaScript Programming',
    instructor: 'Baraka Mushi',
    grade: '82 / 100',
    outcome: 'graded',
    comment:
      'Clean separation between the display and the operations. Handle division by zero before you call this finished.',
    when: '2 days ago',
  },
  {
    id: 'f2',
    item: 'Lab 2: semantic markup audit',
    course: 'HTML and CSS Fundamentals',
    instructor: 'Baraka Mushi',
    grade: 'Changes requested',
    outcome: 'changes-requested',
    comment:
      'Four of the headings still skip a level. Fix the outline and resubmit — everything else is ready.',
    when: '5 days ago',
  },
]

export const softwarePathStages: PreviewPathStage[] = [
  {
    id: 's1',
    title: 'HTML and CSS Fundamentals',
    state: 'complete',
    detail: '24 of 24 items · completed in October',
  },
  {
    id: 's2',
    title: 'Git and GitHub',
    state: 'complete',
    detail: '12 of 12 items · completed in November',
  },
  {
    id: 's3',
    title: 'JavaScript Programming',
    state: 'current',
    detail: '19 of 32 items · in progress',
  },
  {
    id: 's4',
    title: 'React Development',
    state: 'locked',
    detail: '28 items · 32 hours',
    lockedReason: 'Finish JavaScript Programming to unlock this course.',
  },
  {
    id: 's5',
    title: 'Node.js and Express',
    state: 'locked',
    detail: '22 items · 28 hours',
    lockedReason: 'Requires React Development.',
  },
  {
    id: 's6',
    title: 'Final project: full-stack club application',
    state: 'locked',
    detail: 'Reviewed by a mentor',
    lockedReason: 'Available once every course in this path is complete.',
  },
]

export const lessonCurriculum: PreviewModule[] = [
  {
    id: 'm1',
    title: '1. JavaScript foundations',
    items: [
      {
        id: 'i1',
        title: 'Values, types and coercion',
        type: 'Lesson',
        minutes: 18,
        state: 'complete',
      },
      { id: 'i2', title: 'Functions and scope', type: 'Lesson', minutes: 22, state: 'complete' },
      { id: 'i3', title: 'Module 1 quiz', type: 'Quiz', minutes: 15, state: 'complete' },
    ],
  },
  {
    id: 'm2',
    title: '2. Working with data',
    items: [
      { id: 'i4', title: 'Arrays and iteration', type: 'Lesson', minutes: 24, state: 'complete' },
      {
        id: 'i5',
        title: 'Objects and destructuring',
        type: 'Lesson',
        minutes: 20,
        state: 'complete',
      },
      {
        id: 'i6',
        title: 'Lab 2: transforming a dataset',
        type: 'Lab',
        minutes: 45,
        state: 'complete',
      },
    ],
  },
  {
    id: 'm3',
    title: '3. Asynchronous JavaScript',
    items: [
      { id: 'i7', title: 'The event loop', type: 'Lesson', minutes: 16, state: 'complete' },
      { id: 'i8', title: 'Promises', type: 'Lesson', minutes: 26, state: 'current' },
      { id: 'i9', title: 'async and await', type: 'Lesson', minutes: 20, state: 'available' },
      {
        id: 'i10',
        title: 'Fetching data from an API',
        type: 'Lesson',
        minutes: 28,
        state: 'available',
      },
      { id: 'i11', title: 'Module 3 quiz', type: 'Quiz', minutes: 20, state: 'locked' },
    ],
  },
  {
    id: 'm4',
    title: '4. Building an application',
    items: [
      {
        id: 'i12',
        title: 'Create a student registration form',
        type: 'Assignment',
        minutes: 120,
        state: 'locked',
      },
    ],
  },
]

export const reviewQueue: PreviewReviewItem[] = [
  {
    id: 'r1',
    student: 'Emanuel Chuwa',
    item: 'Build a responsive personal portfolio',
    course: 'HTML and CSS Fundamentals',
    kind: 'Assignment',
    submitted: '3 hours ago',
    state: 'awaiting-review',
  },
  {
    id: 'r2',
    student: 'Neema Kileo',
    item: 'Lab 2: semantic markup audit',
    course: 'HTML and CSS Fundamentals',
    kind: 'Lab',
    submitted: '5 hours ago',
    state: 'resubmission',
  },
  {
    id: 'r3',
    student: 'Juma Rashid',
    item: 'Develop a JavaScript calculator',
    course: 'JavaScript Programming',
    kind: 'Assignment',
    submitted: 'Yesterday',
    state: 'awaiting-review',
  },
  {
    id: 'r4',
    student: 'Grace Mollel',
    item: 'Module 3 quiz: short answers',
    course: 'JavaScript Programming',
    kind: 'Quiz',
    submitted: 'Yesterday',
    state: 'awaiting-review',
  },
  {
    id: 'r5',
    student: 'Said Mbwana',
    item: 'Create a student registration form',
    course: 'JavaScript Programming',
    kind: 'Assignment',
    submitted: '2 days ago',
    state: 'late',
  },
]

export const membershipRequests: PreviewMembershipRequest[] = [
  {
    id: 'mr1',
    name: 'Frank Lyimo',
    registrationNumber: '220213452891',
    programme: 'Computer Engineering',
    year: 1,
    interests: 'Web development, Git',
    requested: '2 hours ago',
  },
  {
    id: 'mr2',
    name: 'Scholastica Mapunda',
    registrationNumber: '220198734112',
    programme: 'Information Technology',
    year: 2,
    interests: 'Artificial intelligence, Python',
    requested: '6 hours ago',
  },
  {
    id: 'mr3',
    name: 'Ibrahim Nyoni',
    registrationNumber: '230145678023',
    programme: 'Computer Engineering',
    year: 1,
    interests: 'Backend, databases',
    requested: 'Yesterday',
  },
  {
    id: 'mr4',
    name: 'Rehema Shija',
    registrationNumber: '220176549930',
    programme: 'Electronics and Telecommunication',
    year: 3,
    interests: 'Machine learning',
    requested: '2 days ago',
  },
]

export const weeklyActivity: PreviewActivity[] = [
  { day: 'Mon', minutes: 45 },
  { day: 'Tue', minutes: 30 },
  { day: 'Wed', minutes: 75 },
  { day: 'Thu', minutes: 0 },
  { day: 'Fri', minutes: 60 },
  { day: 'Sat', minutes: 110 },
  { day: 'Sun', minutes: 25 },
]

export const completionTrend: PreviewCompletionPoint[] = [
  { month: 'Jul', completed: 4, enrolled: 38 },
  { month: 'Aug', completed: 9, enrolled: 52 },
  { month: 'Sep', completed: 14, enrolled: 71 },
  { month: 'Oct', completed: 21, enrolled: 96 },
  { month: 'Nov', completed: 33, enrolled: 118 },
  { month: 'Dec', completed: 42, enrolled: 134 },
]

export const currentLessonItems: PreviewCurriculumItem[] = lessonCurriculum.flatMap((m) => m.items)
