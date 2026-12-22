/**
 * Mock quiz, assignment, lab and challenge handlers.
 *
 * The browser grades here so the interface can be built. The server must grade again, hold
 * the authoritative timer, and never send an answer key before submission — all listed in
 * docs/api-contracts.md §6.5.
 */

import { gradeAttempt, deliverQuestion, hasExpired } from '@/features/assessment/lib/grading'
import { computeCurriculumState } from '@/features/progress/lib/progress'
import { currentUser, db, nextId, persist } from '@/mocks/db'
import { ApiError } from '@/services/api/error'
import type {
  ActiveAttempt,
  Assignment,
  AssignmentStatus,
  AssignmentSubmission,
  AssignmentSummary,
  AssignmentView,
  AttemptResult,
  AttemptSummary,
  Challenge,
  ChallengeDifficulty,
  ChallengeSubmission,
  ChallengeSummary,
  Lab,
  LabProgress,
  LabView,
  QuizAttempt,
  QuizMeta,
  SubmissionContent,
} from '@/types/assessment'
import type { AppNotification, NotificationKind } from '@/types/notification'
import type { User } from '@/types/user'

function requireMember(): User {
  const user = currentUser()
  if (!user) {
    throw new ApiError({ status: 401, code: 'UNAUTHENTICATED', message: 'Sign in to continue.' })
  }
  if (user.membershipStatus !== 'active') {
    throw new ApiError({
      status: 403,
      code: 'MEMBERSHIP_INACTIVE',
      message: 'Your membership is not active.',
    })
  }
  return user
}

/**
 * An assessment item is reachable only when the curriculum says it is open. Without this,
 * a direct URL would walk straight past the unlock rules the course page enforces (BR-026).
 */
function ensureUnlocked(courseSlug: string, itemId: string): void {
  const user = requireMember()
  const enrolled = db().enrolments.some(
    (enrolment) => enrolment.userId === user.id && enrolment.courseSlug === courseSlug,
  )

  if (!enrolled) {
    throw new ApiError({
      status: 403,
      code: "FORBIDDEN",
      message: "Enrol in this course to open this item.",
    })
  }

  const modules = computeCurriculumState({
    modules: db().modules[courseSlug] ?? [],
    completions: db().completions.filter(
      (completion) => completion.userId === user.id && completion.courseSlug === courseSlug,
    ),
  })

  const item = modules.flatMap((module) => module.items).find((candidate) => candidate.id === itemId)

  if (item?.state === "locked") {
    throw new ApiError({
      status: 403,
      code: "FORBIDDEN",
      message: item.lockedReason ?? "This item is locked until you finish the ones before it.",
    })
  }
}

function notFound(what: string): never {
  throw new ApiError({ status: 404, code: 'NOT_FOUND', message: `We could not find that ${what}.` })
}

function notify(
  userId: string,
  kind: NotificationKind,
  title: string,
  body: string,
  link: string,
): void {
  const notification: AppNotification = {
    id: nextId('n'),
    userId,
    kind,
    title,
    body,
    link,
    createdAt: new Date().toISOString(),
    read: false,
  }
  db().notifications.push(notification)
}

function recordCompletion(
  userId: string,
  courseSlug: string,
  itemId: string,
  type: 'quiz' | 'lab' | 'assignment',
  extra: { score?: number; passed?: boolean } = {},
): void {
  const existing = db().completions.find(
    (completion) => completion.userId === userId && completion.itemId === itemId,
  )

  if (existing) {
    // Keep the best outcome: a later failed attempt does not undo a pass (BR-045).
    if (extra.passed && existing.passed === false) {
      existing.passed = true
      existing.completedAt = new Date().toISOString()
    }
    if (extra.score !== undefined && (existing.score ?? -1) < extra.score) {
      existing.score = extra.score
    }
    return
  }

  db().completions.push({
    id: nextId('done'),
    userId,
    courseSlug,
    itemId,
    type,
    completedAt: new Date().toISOString(),
    ...(extra.score === undefined ? {} : { score: extra.score }),
    ...(extra.passed === undefined ? {} : { passed: extra.passed }),
  })
}

// --- Quizzes -----------------------------------------------------------------

function quizByItem(courseSlug: string, itemId: string) {
  const quiz = db().quizzes.find(
    (candidate) => candidate.courseSlug === courseSlug && candidate.itemId === itemId,
  )
  if (!quiz) notFound('quiz')
  return quiz
}

function attemptsFor(userId: string, quizId: string): QuizAttempt[] {
  return db()
    .attempts.filter((attempt) => attempt.userId === userId && attempt.quizId === quizId)
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
}

function summariseAttempts(attempts: QuizAttempt[]): AttemptSummary[] {
  const bestScore = Math.max(...attempts.map((attempt) => attempt.provisionalScore ?? -1), -1)
  let bestMarked = false

  return attempts
    .slice()
    .reverse()
    .map((attempt) => {
      const isBest =
        !bestMarked &&
        attempt.provisionalScore !== undefined &&
        attempt.provisionalScore === bestScore
      if (isBest) bestMarked = true

      return {
        id: attempt.id,
        startedAt: attempt.startedAt,
        ...(attempt.submittedAt ? { submittedAt: attempt.submittedAt } : {}),
        status: attempt.status,
        ...(attempt.provisionalScore === undefined
          ? {}
          : { provisionalScore: attempt.provisionalScore }),
        ...(attempt.totalMarks === undefined ? {} : { totalMarks: attempt.totalMarks }),
        ...(attempt.passed === undefined ? {} : { passed: attempt.passed }),
        ...(attempt.pendingReviewCount === undefined
          ? {}
          : { pendingReviewCount: attempt.pendingReviewCount }),
        best: isBest,
      }
    })
}

export function quizMeta(courseSlug: string, itemId: string): QuizMeta {
  const user = requireMember()
  ensureUnlocked(courseSlug, itemId)
  const quiz = quizByItem(courseSlug, itemId)
  const attempts = attemptsFor(user.id, quiz.id)
  const finished = attempts.filter((attempt) => attempt.status !== 'in_progress')

  const scores = finished
    .map((attempt) => attempt.provisionalScore)
    .filter((score): score is number => score !== undefined)

  return {
    id: quiz.id,
    itemId: quiz.itemId,
    courseSlug: quiz.courseSlug,
    title: quiz.title,
    instructions: quiz.instructions,
    timeLimitMinutes: quiz.timeLimitMinutes,
    attemptLimit: quiz.attemptLimit,
    attemptsUsed: finished.length,
    attemptsRemaining: Math.max(0, quiz.attemptLimit - finished.length),
    passingScore: quiz.passingScore,
    questionCount: quiz.questions.length,
    totalMarks: quiz.questions.reduce((sum, question) => sum + question.marks, 0),
    bestScore: scores.length > 0 ? Math.max(...scores) : null,
    passed: finished.some((attempt) => attempt.passed === true),
    attempts: summariseAttempts(finished),
  }
}

export function startAttempt(courseSlug: string, itemId: string): ActiveAttempt {
  const user = requireMember()
  ensureUnlocked(courseSlug, itemId)
  const quiz = quizByItem(courseSlug, itemId)
  const attempts = attemptsFor(user.id, quiz.id)

  // Returning to an attempt that is still running resumes it rather than starting another.
  const open = attempts.find((attempt) => attempt.status === 'in_progress')
  if (open) return activeAttempt(open.id)

  const finished = attempts.filter((attempt) => attempt.status !== 'in_progress')
  // BR-040: an attempt may start only while attempts remain.
  if (finished.length >= quiz.attemptLimit) {
    throw new ApiError({
      status: 423,
      code: 'ATTEMPT_LIMIT_REACHED',
      message: `You have used all ${quiz.attemptLimit} attempts for this quiz.`,
    })
  }

  const startedAt = new Date()
  const attempt: QuizAttempt = {
    id: nextId('at'),
    quizId: quiz.id,
    userId: user.id,
    courseSlug,
    itemId,
    startedAt: startedAt.toISOString(),
    // BR-041: the deadline is fixed when the attempt starts and keeps running.
    expiresAt: quiz.timeLimitMinutes
      ? new Date(startedAt.getTime() + quiz.timeLimitMinutes * 60_000).toISOString()
      : null,
    status: 'in_progress',
    answers: {},
    flagged: [],
  }

  db().attempts.push(attempt)
  persist()

  return activeAttempt(attempt.id)
}

function findAttempt(id: string): QuizAttempt {
  const attempt = db().attempts.find((candidate) => candidate.id === id)
  if (!attempt) notFound('attempt')
  return attempt
}

export function activeAttempt(attemptId: string): ActiveAttempt {
  const user = requireMember()
  const attempt = findAttempt(attemptId)

  if (attempt.userId !== user.id) {
    throw new ApiError({ status: 403, code: 'FORBIDDEN', message: 'That attempt is not yours.' })
  }

  const quiz = db().quizzes.find((candidate) => candidate.id === attempt.quizId)
  if (!quiz) notFound('quiz')

  // BR-042: an attempt found past its deadline is submitted on what it has.
  if (attempt.status === 'in_progress' && hasExpired(attempt.expiresAt)) {
    finishAttempt(attempt, 'time_expired')
  }

  return {
    attempt,
    questions: quiz.questions.map(deliverQuestion),
    quiz: {
      title: quiz.title,
      passingScore: quiz.passingScore,
      timeLimitMinutes: quiz.timeLimitMinutes,
    },
  }
}

export function saveAnswer(
  attemptId: string,
  payload: { questionId: string; value?: QuizAttempt['answers'][string]; flagged?: boolean },
): { saved: true; expired: boolean } {
  const user = requireMember()
  const attempt = findAttempt(attemptId)

  if (attempt.userId !== user.id) {
    throw new ApiError({ status: 403, code: 'FORBIDDEN', message: 'That attempt is not yours.' })
  }

  if (attempt.status !== 'in_progress') {
    return { saved: true, expired: true }
  }

  if (hasExpired(attempt.expiresAt)) {
    finishAttempt(attempt, 'time_expired')
    return { saved: true, expired: true }
  }

  // FR-507: answers save as the learner works, so a refresh loses nothing.
  if (payload.value !== undefined) {
    attempt.answers[payload.questionId] = payload.value
  }

  if (payload.flagged !== undefined) {
    const flags = new Set(attempt.flagged)
    if (payload.flagged) flags.add(payload.questionId)
    else flags.delete(payload.questionId)
    attempt.flagged = [...flags]
  }

  persist()
  return { saved: true, expired: false }
}

function finishAttempt(attempt: QuizAttempt, status: 'submitted' | 'time_expired'): void {
  const quiz = db().quizzes.find((candidate) => candidate.id === attempt.quizId)
  if (!quiz) return

  const grade = gradeAttempt(quiz, attempt.answers, status)

  attempt.status = status
  attempt.submittedAt = new Date().toISOString()
  attempt.provisionalScore = grade.provisionalScore
  attempt.totalMarks = grade.totalMarks
  attempt.pendingReviewCount = grade.pendingReviewCount
  attempt.passed = grade.passed

  if (grade.passed) {
    // BR-035: a quiz counts towards progress once its best attempt passes.
    recordCompletion(attempt.userId, attempt.courseSlug, attempt.itemId, 'quiz', {
      score: grade.percentage,
      passed: true,
    })
    notify(
      attempt.userId,
      'graded',
      `You passed ${quiz.title}`,
      `${grade.percentage}% against a pass mark of ${quiz.passingScore}%.`,
      `/learn/${attempt.courseSlug}/quiz/${attempt.itemId}/result/${attempt.id}`,
    )
  } else {
    notify(
      attempt.userId,
      'graded',
      `${quiz.title} marked`,
      `${grade.percentage}% against a pass mark of ${quiz.passingScore}%. Review the questions you missed.`,
      `/learn/${attempt.courseSlug}/quiz/${attempt.itemId}/result/${attempt.id}`,
    )
  }

  persist()
}

export function submitAttempt(
  attemptId: string,
  payload: { answers?: QuizAttempt['answers']; flagged?: string[] } = {},
): { attemptId: string } {
  const user = requireMember()
  const attempt = findAttempt(attemptId)

  if (attempt.userId !== user.id) {
    throw new ApiError({ status: 403, code: 'FORBIDDEN', message: 'That attempt is not yours.' })
  }

  // The submission carries the learner’s answers, so an autosave still in flight cannot
  // cost them a question.
  if (attempt.status === 'in_progress') {
    if (payload.answers) attempt.answers = { ...attempt.answers, ...payload.answers }
    if (payload.flagged) attempt.flagged = payload.flagged
  }

  if (attempt.status === 'in_progress') {
    finishAttempt(attempt, hasExpired(attempt.expiresAt) ? 'time_expired' : 'submitted')
  }

  return { attemptId: attempt.id }
}

export function attemptResult(attemptId: string): AttemptResult {
  const user = requireMember()
  const attempt = findAttempt(attemptId)

  if (attempt.userId !== user.id) {
    throw new ApiError({ status: 403, code: 'FORBIDDEN', message: 'That attempt is not yours.' })
  }

  const quiz = db().quizzes.find((candidate) => candidate.id === attempt.quizId)
  if (!quiz) notFound('quiz')

  if (attempt.status === 'in_progress') {
    throw new ApiError({
      status: 409,
      code: 'CONFLICT',
      message: 'This attempt has not been submitted yet.',
    })
  }

  const grade = gradeAttempt(quiz, attempt.answers, attempt.status)

  // FR-512: point at the lessons covering the questions that went wrong.
  const wrongItemIds = new Set(
    grade.results
      .filter((result) => result.correct === false)
      .flatMap((result) => result.revisionItemIds),
  )

  const lessonTitles = new Map<string, string>()
  for (const modules of Object.values(db().modules)) {
    for (const module of modules) {
      for (const item of module.items) lessonTitles.set(item.id, item.title)
    }
  }

  const finished = attemptsFor(user.id, quiz.id).filter(
    (candidate) => candidate.status !== 'in_progress',
  )

  return {
    attemptId: attempt.id,
    quizTitle: quiz.title,
    courseSlug: quiz.courseSlug,
    itemId: quiz.itemId,
    status: attempt.status,
    submittedAt: attempt.submittedAt ?? attempt.startedAt,
    provisionalScore: grade.provisionalScore,
    totalMarks: grade.totalMarks,
    percentage: grade.percentage,
    passingScore: quiz.passingScore,
    passed: grade.passed,
    pendingReviewCount: grade.pendingReviewCount,
    results: grade.results,
    revision: [...wrongItemIds].map((itemId) => ({
      itemId,
      title: lessonTitles.get(itemId) ?? itemId,
    })),
    attemptsRemaining: Math.max(0, quiz.attemptLimit - finished.length),
  }
}

// --- Assignments -------------------------------------------------------------

function submissionsFor(userId: string, assignmentId: string): AssignmentSubmission[] {
  return db()
    .assignmentSubmissions.filter(
      (submission) => submission.userId === userId && submission.assignmentId === assignmentId,
    )
    .sort((a, b) => b.version - a.version)
}

function statusOf(
  assignment: Pick<Assignment, 'dueAt'>,
  submissions: AssignmentSubmission[],
): AssignmentStatus {
  const latest = submissions[0]
  if (latest) return latest.status

  const overdue = assignment.dueAt ? new Date(assignment.dueAt).getTime() < Date.now() : false
  return overdue ? 'overdue' : 'not_started'
}

export function assignmentView(courseSlug: string, itemId: string): AssignmentView {
  const user = requireMember()
  ensureUnlocked(courseSlug, itemId)
  const assignment = db().assignments.find(
    (candidate) => candidate.courseSlug === courseSlug && candidate.itemId === itemId,
  )
  if (!assignment) notFound('assignment')

  const submissions = submissionsFor(user.id, assignment.id)
  const status = statusOf(assignment, submissions)
  const course = db().courses.find((candidate) => candidate.slug === courseSlug)

  const overdue = assignment.dueAt ? new Date(assignment.dueAt).getTime() < Date.now() : false
  // BR-053: resubmission is open while changes are requested, or before review begins.
  const resubmittable =
    status === 'not_started' ||
    status === 'overdue' ||
    status === 'changes_requested' ||
    status === 'submitted'

  const blockedReason =
    overdue && !assignment.lateAllowed
      ? 'The deadline has passed and this assignment does not accept late work.'
      : !resubmittable
        ? 'This submission has been reviewed and closed.'
        : undefined

  return {
    assignment,
    status,
    submissions,
    ...(submissions[0] ? { latest: submissions[0] } : {}),
    canSubmit: resubmittable && !(overdue && !assignment.lateAllowed),
    ...(blockedReason ? { blockedReason } : {}),
    courseTitle: course?.title ?? '',
  }
}

export function myAssignments(): AssignmentSummary[] {
  const user = requireMember()
  const enrolled = new Set(
    db()
      .enrolments.filter((enrolment) => enrolment.userId === user.id)
      .map((enrolment) => enrolment.courseSlug),
  )

  return db()
    .assignments.filter((assignment) => enrolled.has(assignment.courseSlug))
    .map((assignment) => {
      const submissions = submissionsFor(user.id, assignment.id)
      const course = db().courses.find((candidate) => candidate.slug === assignment.courseSlug)

      return {
        assignmentId: assignment.id,
        itemId: assignment.itemId,
        courseSlug: assignment.courseSlug,
        courseTitle: course?.title ?? '',
        title: assignment.title,
        dueAt: assignment.dueAt,
        status: statusOf(assignment, submissions),
        ...(submissions[0]?.score === undefined ? {} : { score: submissions[0].score }),
        maxScore: assignment.maxScore,
      }
    })
    .sort((a, b) => (a.dueAt ?? '9999').localeCompare(b.dueAt ?? '9999'))
}

function validateContent(
  accepted: Assignment['acceptedSubmissionTypes'],
  content: SubmissionContent,
): void {
  const fieldErrors: Record<string, string> = {}

  if (accepted.includes('repository') && content.repositoryUrl) {
    if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(content.repositoryUrl.trim())) {
      fieldErrors['repositoryUrl'] =
        'Enter a GitHub repository URL, for example https://github.com/you/project.'
    }
  }

  if (accepted.includes('live_url') && content.liveUrl) {
    if (!/^https?:\/\/.+\..+/.test(content.liveUrl.trim())) {
      fieldErrors['liveUrl'] = 'Enter a full URL, including https://.'
    }
  }

  const hasSomething =
    Boolean(content.repositoryUrl?.trim()) ||
    Boolean(content.liveUrl?.trim()) ||
    Boolean(content.response?.trim()) ||
    (content.files?.length ?? 0) > 0

  if (!hasSomething) {
    fieldErrors['response'] = 'Add something to submit — a repository, a link, a file or a note.'
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_FAILED',
      message: 'Check the submission before sending it.',
      fieldErrors,
    })
  }
}

export function submitAssignment(
  assignmentId: string,
  content: SubmissionContent,
): { submission: AssignmentSubmission } {
  const user = requireMember()
  const assignment = db().assignments.find((candidate) => candidate.id === assignmentId)
  if (!assignment) notFound('assignment')

  const overdue = assignment.dueAt ? new Date(assignment.dueAt).getTime() < Date.now() : false

  // BR-051: late work is accepted only when the assignment permits it.
  if (overdue && !assignment.lateAllowed) {
    throw new ApiError({
      status: 423,
      code: 'DEADLINE_PASSED',
      message: 'The deadline has passed and this assignment does not accept late work.',
    })
  }

  validateContent(assignment.acceptedSubmissionTypes, content)

  const existing = submissionsFor(user.id, assignmentId)

  // BR-052: a resubmission is a new version; earlier ones are untouched.
  const submission: AssignmentSubmission = {
    id: nextId('sub'),
    assignmentId,
    userId: user.id,
    version: (existing[0]?.version ?? 0) + 1,
    submittedAt: new Date().toISOString(),
    late: overdue,
    content,
    status: 'submitted',
  }

  db().assignmentSubmissions.push(submission)
  notify(
    user.id,
    'assignment',
    `Submitted: ${assignment.title}`,
    submission.version > 1
      ? `Version ${submission.version} is with your instructor. Earlier versions remain in your history.`
      : 'Your work is with your instructor for review.',
    `/learn/${assignment.courseSlug}/assignment/${assignment.itemId}`,
  )
  persist()

  return { submission }
}

// --- Practical labs ----------------------------------------------------------

function labByItem(courseSlug: string, itemId: string): Lab {
  const lab = db().labs.find(
    (candidate) => candidate.courseSlug === courseSlug && candidate.itemId === itemId,
  )
  if (!lab) notFound('lab')
  return lab
}

function labProgressFor(userId: string, labId: string): LabProgress {
  let progress = db().labProgress.find(
    (candidate) => candidate.userId === userId && candidate.labId === labId,
  )

  if (!progress) {
    progress = {
      labId,
      userId,
      checkedItemIds: [],
      revealedHints: {},
      updatedAt: new Date().toISOString(),
    }
    db().labProgress.push(progress)
  }

  return progress
}

function labComplete(lab: Lab, progress: LabProgress, submitted: boolean): boolean {
  // BR-061: every mandatory checklist item ticked, and the deliverables submitted.
  const mandatoryDone = lab.checklist
    .filter((item) => item.mandatory)
    .every((item) => progress.checkedItemIds.includes(item.id))
  return mandatoryDone && submitted
}

export function labView(courseSlug: string, itemId: string): LabView {
  const user = requireMember()
  ensureUnlocked(courseSlug, itemId)
  const lab = labByItem(courseSlug, itemId)
  const progress = labProgressFor(user.id, lab.id)
  const submission = submissionsFor(user.id, lab.id)[0]
  const course = db().courses.find((candidate) => candidate.slug === courseSlug)

  return {
    lab,
    progress,
    ...(submission ? { submission } : {}),
    courseTitle: course?.title ?? '',
    complete: labComplete(lab, progress, Boolean(submission)),
  }
}

export function setLabChecklistItem(
  labId: string,
  checklistItemId: string,
  checked: boolean,
): LabProgress {
  const user = requireMember()
  const progress = labProgressFor(user.id, labId)

  const set = new Set(progress.checkedItemIds)
  if (checked) set.add(checklistItemId)
  else set.delete(checklistItemId)

  progress.checkedItemIds = [...set]
  progress.updatedAt = new Date().toISOString()
  persist()

  return progress
}

export function revealLabHint(labId: string, stepId: string): LabProgress {
  const user = requireMember()
  const lab = db().labs.find((candidate) => candidate.id === labId)
  if (!lab) notFound('lab')

  const step = lab.steps.find((candidate) => candidate.id === stepId)
  if (!step) notFound('step')

  const progress = labProgressFor(user.id, labId)
  const revealed = progress.revealedHints[stepId] ?? 0

  // BR-062: hints come one at a time and the count is recorded.
  progress.revealedHints[stepId] = Math.min(step.hints.length, revealed + 1)
  progress.updatedAt = new Date().toISOString()
  persist()

  return progress
}

export function submitLab(
  labId: string,
  content: SubmissionContent,
): { submission: AssignmentSubmission } {
  const user = requireMember()
  const lab = db().labs.find((candidate) => candidate.id === labId)
  if (!lab) notFound('lab')

  validateContent(lab.acceptedSubmissionTypes, content)

  const progress = labProgressFor(user.id, lab.id)
  const outstanding = lab.checklist.filter(
    (item) => item.mandatory && !progress.checkedItemIds.includes(item.id),
  )

  if (outstanding.length > 0) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_FAILED',
      message: `Tick the remaining required steps first: ${outstanding.map((item) => item.text).join('; ')}.`,
    })
  }

  const existing = submissionsFor(user.id, lab.id)
  const submission: AssignmentSubmission = {
    id: nextId('sub'),
    assignmentId: lab.id,
    userId: user.id,
    version: (existing[0]?.version ?? 0) + 1,
    submittedAt: new Date().toISOString(),
    late: false,
    content,
    status: 'submitted',
  }

  db().assignmentSubmissions.push(submission)
  recordCompletion(user.id, lab.courseSlug, lab.itemId, 'lab')
  notify(
    user.id,
    'assignment',
    `Submitted: ${lab.title}`,
    'Your lab is with your instructor for review.',
    `/learn/${lab.courseSlug}/lab/${lab.itemId}`,
  )
  persist()

  return { submission }
}

// --- Coding challenges -------------------------------------------------------

export interface ChallengeQuery {
  q?: string
  technology?: string
  difficulty?: ChallengeDifficulty
  completion?: 'all' | 'completed' | 'not-attempted'
}

function decorate(challenge: Challenge, userId: string): ChallengeSummary {
  const submissions = db().challengeSubmissions.filter(
    (submission) => submission.challengeId === challenge.id && submission.userId === userId,
  )

  return {
    ...challenge,
    attempted: submissions.length > 0,
    completed: submissions.some((submission) => submission.status === 'accepted'),
  }
}

export function listChallenges(query: ChallengeQuery = {}): ChallengeSummary[] {
  const user = requireMember()
  let results = db().challenges.map((challenge) => decorate(challenge, user.id))

  if (query.q) {
    const needle = query.q.trim().toLowerCase()
    results = results.filter(
      (challenge) =>
        challenge.title.toLowerCase().includes(needle) ||
        challenge.summary.toLowerCase().includes(needle),
    )
  }

  if (query.technology && query.technology !== 'all') {
    results = results.filter((challenge) => challenge.technologies.includes(query.technology!))
  }

  if (query.difficulty) {
    results = results.filter((challenge) => challenge.difficulty === query.difficulty)
  }

  if (query.completion === 'completed') {
    results = results.filter((challenge) => challenge.completed)
  } else if (query.completion === 'not-attempted') {
    results = results.filter((challenge) => !challenge.attempted)
  }

  return results
}

export function challengeTechnologies(): string[] {
  return [...new Set(db().challenges.flatMap((challenge) => challenge.technologies))].sort()
}

/** Daily and weekly picks, rotated deterministically (BR-065). */
export function featuredChallenges(): { daily: ChallengeSummary; weekly: ChallengeSummary } {
  const user = requireMember()
  const all = db().challenges
  if (all.length === 0) notFound('challenge')

  const now = new Date()
  const dayIndex = Math.floor(now.getTime() / 86_400_000) % all.length
  const weekIndex = Math.floor(now.getTime() / (7 * 86_400_000)) % all.length

  return {
    daily: decorate(all[dayIndex] as Challenge, user.id),
    weekly: decorate(all[(weekIndex + 1) % all.length] as Challenge, user.id),
  }
}

export function getChallenge(slug: string): {
  challenge: ChallengeSummary
  submissions: ChallengeSubmission[]
} {
  const user = requireMember()
  const challenge = db().challenges.find((candidate) => candidate.slug === slug)
  if (!challenge) notFound('challenge')

  return {
    challenge: decorate(challenge, user.id),
    submissions: db()
      .challengeSubmissions.filter(
        (submission) => submission.challengeId === challenge.id && submission.userId === user.id,
      )
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
  }
}

export function submitChallenge(
  challengeId: string,
  content: SubmissionContent,
): { submission: ChallengeSubmission } {
  const user = requireMember()
  const challenge = db().challenges.find((candidate) => candidate.id === challengeId)
  if (!challenge) notFound('challenge')

  validateContent(challenge.acceptedSubmissionTypes, content)

  // Submitted code is stored and shown to a reviewer. It is never executed (BR-063).
  const submission: ChallengeSubmission = {
    id: nextId('cs'),
    challengeId,
    userId: user.id,
    submittedAt: new Date().toISOString(),
    content,
    status: 'submitted',
  }

  db().challengeSubmissions.push(submission)
  notify(
    user.id,
    'challenge',
    `Submitted: ${challenge.title}`,
    'A mentor will review your solution. Experience points are awarded once it is accepted.',
    `/app/challenges/${challenge.slug}`,
  )
  persist()

  return { submission }
}

// --- Notifications -----------------------------------------------------------

/**
 * Deadline reminders are generated once per assignment per member (BR-083), on read,
 * because there is no scheduler in a frontend-only build.
 */
function generateDeadlineNotifications(userId: string): void {
  const enrolled = new Set(
    db()
      .enrolments.filter((enrolment) => enrolment.userId === userId)
      .map((enrolment) => enrolment.courseSlug),
  )

  for (const assignment of db().assignments) {
    if (!enrolled.has(assignment.courseSlug) || !assignment.dueAt) continue

    const due = new Date(assignment.dueAt).getTime()
    const hoursAway = (due - Date.now()) / 3_600_000
    if (hoursAway < 0 || hoursAway > 48) continue

    const already = db().notifications.some(
      (notification) =>
        notification.userId === userId &&
        notification.kind === 'deadline' &&
        notification.link.includes(assignment.itemId),
    )
    if (already) continue

    const submitted = db().assignmentSubmissions.some(
      (submission) => submission.userId === userId && submission.assignmentId === assignment.id,
    )
    if (submitted) continue

    notify(
      userId,
      'deadline',
      `Due soon: ${assignment.title}`,
      'This assignment is due within two days.',
      `/learn/${assignment.courseSlug}/assignment/${assignment.itemId}`,
    )
  }

  persist()
}

export function listNotifications(): { notifications: AppNotification[]; unread: number } {
  const user = requireMember()
  generateDeadlineNotifications(user.id)

  const notifications = db()
    .notifications.filter((notification) => notification.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return {
    notifications,
    unread: notifications.filter((notification) => !notification.read).length,
  }
}

export function markNotificationRead(id: string, read: boolean): { read: boolean } {
  const user = requireMember()
  const notification = db().notifications.find(
    (candidate) => candidate.id === id && candidate.userId === user.id,
  )
  if (!notification) notFound('notification')

  notification.read = read
  persist()
  return { read }
}

export function markAllNotificationsRead(): { unread: 0 } {
  const user = requireMember()
  for (const notification of db().notifications) {
    if (notification.userId === user.id) notification.read = true
  }
  persist()
  return { unread: 0 }
}
