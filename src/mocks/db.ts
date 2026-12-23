/**
 * The single in-memory store behind every mock handler (ADR-009).
 *
 * One store, not per-feature fixtures: when an instructor publishes a course the student
 * catalogue reads the same record, which is what makes the cross-feature journeys real.
 * Mutable state is persisted so a refresh does not undo the reviewer's work.
 *
 * Nothing sensitive is written here. There are no passwords or tokens (BR-103).
 */

import {
  seedAnnouncements,
  seedCompletions,
  seedDueDates,
  seedEnrolments,
} from '@/mocks/data/activity'
import { seedCourses, seedModules, seedPaths } from '@/mocks/data/catalogue'
import { seedAssignments, seedChallenges, seedLabs } from '@/mocks/data/practice'
import {
  seedAssignmentSubmissions,
  seedAttempts,
  seedLabProgress,
} from '@/mocks/data/practice-activity'
import { defaultSettings, seedActivity } from '@/mocks/data/platform'
import { seedQuestionBank } from '@/mocks/data/question-bank'
import { seedQuizzes } from '@/mocks/data/quizzes'
import { seedLessons } from '@/mocks/data/lessons'
import {
  seedCohortAttempts,
  seedCohortCompletions,
  seedCohortEnrolments,
  seedCohortSubmissions,
  seedCohortUsers,
  seedChallengeSubmissions,
} from '@/mocks/data/cohort'
import { seedCertificates, seedEvents, seedProjects } from '@/mocks/data/community'
import { seedApplicants, seedUsers } from '@/mocks/data/users'
import type {
  CertificateRecord,
  ClubEvent,
  Course,
  CourseModule,
  LearningPath,
  ShowcaseProject,
} from '@/types/catalogue'
import type {
  Assignment,
  AssignmentSubmission,
  Challenge,
  ChallengeSubmission,
  Lab,
  LabProgress,
  Quiz,
  QuizAttempt,
} from '@/types/assessment'
import type {
  Announcement,
  Bookmark,
  Enrolment,
  ItemCompletion,
  Lesson,
  LessonNote,
} from '@/types/learning'
import type { ActivityEntry, PlatformSettings } from '@/types/administration'
import type { QuestionBankEntry } from '@/types/instructor'
import type { AppNotification } from '@/types/notification'
import type { User } from '@/types/user'

const STORAGE_KEY = 'dsc.mock.db'
const STORAGE_VERSION = 7

export interface MockDatabase {
  version: number
  users: User[]
  courses: Course[]
  modules: Record<string, CourseModule[]>
  paths: LearningPath[]
  events: ClubEvent[]
  projects: ShowcaseProject[]
  certificates: CertificateRecord[]
  lessons: Lesson[]
  enrolments: Enrolment[]
  completions: ItemCompletion[]
  bookmarks: Bookmark[]
  notes: LessonNote[]
  announcements: Announcement[]
  quizzes: Quiz[]
  attempts: QuizAttempt[]
  assignments: Assignment[]
  assignmentSubmissions: AssignmentSubmission[]
  labs: Lab[]
  labProgress: LabProgress[]
  challenges: Challenge[]
  challengeSubmissions: ChallengeSubmission[]
  /** Reusable questions an instructor has banked (FR-1008). */
  questionBank: QuestionBankEntry[]
  /** Who did what, for the activity log (FR-1113). */
  activityLog: ActivityEntry[]
  settings: PlatformSettings
  notifications: AppNotification[]
  /** Deadlines by curriculum item id. */
  dueDates: Record<string, string>
  /** Id of the signed-in user, or null. The demo session holds no credential. */
  currentUserId: string | null
  /** Registrations made in this demo, keyed by event id. */
  eventRegistrations: string[]
  contactMessages: Array<{
    name: string
    email: string
    subject: string
    message: string
    at: string
  }>
  /** Content problems reported by members (FR-414). */
  contentIssues: Array<{
    id: string
    userId: string
    courseSlug: string
    itemId: string
    description: string
    reportedAt: string
  }>
}

function seed(): MockDatabase {
  return {
    version: STORAGE_VERSION,
    users: [
      ...structuredClone(seedUsers),
      ...structuredClone(seedCohortUsers),
      ...structuredClone(seedApplicants),
    ],
    courses: structuredClone(seedCourses),
    modules: structuredClone(seedModules),
    paths: structuredClone(seedPaths),
    events: structuredClone(seedEvents),
    projects: structuredClone(seedProjects),
    certificates: structuredClone(seedCertificates),
    lessons: structuredClone(seedLessons),
    enrolments: [...structuredClone(seedEnrolments), ...structuredClone(seedCohortEnrolments)],
    completions: [...structuredClone(seedCompletions), ...structuredClone(seedCohortCompletions)],
    bookmarks: [],
    notes: [],
    announcements: structuredClone(seedAnnouncements),
    quizzes: structuredClone(seedQuizzes),
    attempts: [...structuredClone(seedAttempts), ...structuredClone(seedCohortAttempts)],
    assignments: structuredClone(seedAssignments),
    assignmentSubmissions: [
      ...structuredClone(seedAssignmentSubmissions),
      ...structuredClone(seedCohortSubmissions),
    ],
    labs: structuredClone(seedLabs),
    labProgress: structuredClone(seedLabProgress),
    challenges: structuredClone(seedChallenges),
    challengeSubmissions: structuredClone(seedChallengeSubmissions),
    notifications: [],
    questionBank: structuredClone(seedQuestionBank),
    activityLog: structuredClone(seedActivity),
    settings: structuredClone(defaultSettings),
    dueDates: structuredClone(seedDueDates),
    currentUserId: null,
    eventRegistrations: [],
    contactMessages: [],
    contentIssues: [],
  }
}

function load(): MockDatabase {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return seed()
    const parsed = JSON.parse(stored) as MockDatabase
    // A schema change invalidates the stored copy rather than half-migrating it.
    if (parsed.version !== STORAGE_VERSION) return seed()
    return parsed
  } catch {
    return seed()
  }
}

let database: MockDatabase = load()

export function db(): MockDatabase {
  return database
}

/** Call after any mutation so the change survives a refresh. */
export function persist(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(database))
  } catch {
    // Storage unavailable or full: the demo continues in memory only.
  }
}

/** Development-only reset, exposed in the demo panel (§11 of the brief). */
export function resetDatabase(): void {
  database = seed()
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignored.
  }
}

export function findUserById(id: string): User | undefined {
  return database.users.find((user) => user.id === id)
}

export function findUserByEmail(email: string): User | undefined {
  const needle = email.trim().toLowerCase()
  return database.users.find((user) => user.email.toLowerCase() === needle)
}

export function currentUser(): User | null {
  if (!database.currentUserId) return null
  return findUserById(database.currentUserId) ?? null
}

export function setCurrentUser(id: string | null): void {
  database.currentUserId = id
  persist()
}

export function updateUser(id: string, changes: Partial<User>): User | undefined {
  const index = database.users.findIndex((user) => user.id === id)
  if (index === -1) return undefined
  const existing = database.users[index]
  if (!existing) return undefined
  const updated: User = { ...existing, ...changes }
  database.users[index] = updated
  persist()
  return updated
}

export function publishedCourses(): Course[] {
  return database.courses.filter((course) => course.status === 'published')
}

export function nextId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`
}
