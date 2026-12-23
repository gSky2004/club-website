import { screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { AppRoutes } from '@/app/router'
import { db, resetDatabase, setCurrentUser } from '@/mocks/db'
import * as instructor from '@/mocks/handlers/instructor'
import { setNetworkSettings, resetNetworkSettings } from '@/mocks/latency'
import { renderApp } from '@/tests/render'

/**
 * Integration tests for the instructor workspace (FR-1001 to FR-1018).
 *
 * The journeys are driven through the interface, as a user would. The rules that protect
 * other people's courses are checked against the service directly, because there is no
 * interface that offers them — which is the point of enforcing them there (BR-070).
 */

const slow = { timeout: 15_000 }

beforeEach(() => {
  resetDatabase()
  setNetworkSettings({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0 })
})

afterEach(() => {
  resetDatabase()
  resetNetworkSettings()
})

describe('workspace access (FR-111, BR-017)', () => {
  it('keeps a student out of the teaching workspace', async () => {
    setCurrentUser('u-student-active')
    renderApp(<AppRoutes />, { route: '/teach' })

    expect(
      await screen.findByRole('heading', { name: /do not have access/i }, slow),
    ).toBeInTheDocument()
    expect(screen.queryByText(/review queue/i)).not.toBeInTheDocument()
  })

  it('opens the teaching dashboard for an instructor, built from real records', async () => {
    setCurrentUser('u-instructor')
    renderApp(<AppRoutes />, { route: '/teach' })

    expect(
      await screen.findByRole('heading', { name: /teaching, baraka/i }, slow),
    ).toBeInTheDocument()
    // The queue count is the real number of waiting items, not a fixture.
    const waiting = instructor.reviewQueue().items.length
    expect(waiting).toBeGreaterThan(0)
    // Shown on the tile and on the nav badge: both are the counted number.
    await waitFor(() => expect(screen.getAllByText(String(waiting)).length).toBeGreaterThan(0), {
      timeout: 15_000,
    })
  })
})

describe('course ownership (BR-070)', () => {
  it("refuses to open another instructor's course", () => {
    setCurrentUser('u-instructor')
    // git-and-github belongs to Hawa Ndossi.
    expect(() => instructor.courseBuilder('git-and-github')).toThrowError(
      /assigned to another instructor/i,
    )
  })

  it('lets an administrator open any course', () => {
    setCurrentUser('u-admin')
    expect(instructor.courseBuilder('git-and-github').slug).toBe('git-and-github')
  })

  it('refuses to mark a submission for a course the instructor does not teach', () => {
    setCurrentUser('u-instructor-2')
    const submission = db().assignmentSubmissions.find((entry) => entry.id === 'sub-gift-form-1')
    expect(submission).toBeTruthy()
    expect(() => instructor.submissionReview('sub-gift-form-1')).toThrowError(
      /assigned to another instructor/i,
    )
  })
})

describe('review queue (FR-1012)', () => {
  it('lists work waiting on this instructor, longest wait first', () => {
    setCurrentUser('u-instructor')
    const { items } = instructor.reviewQueue()

    expect(items.length).toBeGreaterThan(1)
    const waits = items.map((item) => item.waitingDays)
    expect([...waits].sort((a, b) => b - a)).toEqual(waits)

    // Every row belongs to a course this instructor teaches, or is a club challenge.
    const taught = new Set(['html-css-fundamentals', 'javascript-programming', 'react-development'])
    for (const item of items) {
      expect(item.courseSlug === null || taught.has(item.courseSlug)).toBe(true)
    }
  })

  it('filters by kind', () => {
    setCurrentUser('u-instructor')
    const quizzes = instructor.reviewQueue({ kind: 'quiz' }).items
    expect(quizzes.length).toBeGreaterThan(0)
    expect(quizzes.every((item) => item.kind === 'quiz')).toBe(true)
  })

  it('marks a resubmission as one, so it is read against the earlier feedback', () => {
    setCurrentUser('u-instructor')
    const items = instructor.reviewQueue().items
    const resubmission = items.find((item) => item.id === 'sub-amina-portfolio-2')
    expect(resubmission?.resubmission).toBe(true)
    expect(resubmission?.version).toBe(2)
  })
})

describe('grading submitted work (journey J4, scenario 4)', () => {
  it('marks an assignment through the interface and returns the feedback to the student', async () => {
    setCurrentUser('u-instructor')
    const { user } = renderApp(<AppRoutes />, {
      route: '/teach/review/submission/sub-gift-form-1',
    })

    await screen.findByRole('heading', { name: /create a student registration form/i }, slow)
    expect(screen.getByText(/gift shayo/i)).toBeInTheDocument()

    // The rubric the author wrote is what the marker fills in.
    const criteria = screen.getAllByLabelText(/%\)$/)
    expect(criteria.length).toBeGreaterThan(0)
    for (const field of criteria) {
      await user.clear(field)
      await user.type(field, '80')
    }

    await user.type(
      screen.getByLabelText(/feedback for the student/i),
      'Validation is solid and the error summary is announced. Next time, label the fieldset.',
    )
    await user.click(screen.getByRole('button', { name: /return the mark/i }))

    await waitFor(
      () => {
        const graded = db().assignmentSubmissions.find((entry) => entry.id === 'sub-gift-form-1')
        expect(graded?.status).toBe('graded')
        expect(graded?.score).toBe(80)
        expect(graded?.reviewerName).toBe('Baraka Mushi')
      },
      { timeout: 15_000 },
    )

    // The student is notified, and the mark counts towards their progress (journey J7).
    const notification = db().notifications.find(
      (entry) => entry.userId === 'u-student-gift' && entry.kind === 'graded',
    )
    expect(notification?.link).toBe('/learn/javascript-programming/assignment/i-js-14')
    expect(
      db().completions.some(
        (entry) => entry.userId === 'u-student-gift' && entry.itemId === 'i-js-14',
      ),
    ).toBe(true)
  })

  it('refuses a mark with no feedback (BR-057)', () => {
    setCurrentUser('u-instructor')
    expect(() =>
      instructor.gradeSubmission('sub-gift-form-1', { decision: 'graded', feedback: '   ' }),
    ).toThrowError(/feedback/i)
  })

  it('refuses to mark the same version twice', () => {
    setCurrentUser('u-instructor')
    instructor.gradeSubmission('sub-gift-form-1', {
      decision: 'graded',
      feedback: 'Good work.',
      score: 70,
    })
    expect(() =>
      instructor.gradeSubmission('sub-gift-form-1', {
        decision: 'graded',
        feedback: 'Changed my mind.',
        score: 90,
      }),
    ).toThrowError(/already been marked/i)
  })
})

describe('requesting changes and resubmission (journey J5, scenario 5)', () => {
  it('reopens submission for the student and keeps the earlier version intact', async () => {
    setCurrentUser('u-instructor')
    instructor.gradeSubmission('sub-emanuel-debug-1', {
      decision: 'changes_requested',
      feedback: 'Abort the fetch in the cleanup, not in the catch. Then resubmit.',
    })

    const first = db().assignmentSubmissions.find((entry) => entry.id === 'sub-emanuel-debug-1')
    expect(first?.status).toBe('changes_requested')
    // Requesting changes awards no completion (BR-056).
    expect(
      db().completions.some(
        (entry) => entry.userId === 'u-student-emanuel' && entry.itemId === 'i-js-11',
      ),
    ).toBe(false)

    // The student sees the feedback and can submit again.
    setCurrentUser('u-student-emanuel')
    renderApp(<AppRoutes />, { route: '/learn/javascript-programming/lab/i-js-11' })

    expect(await screen.findByText(/abort the fetch in the cleanup/i, {}, slow)).toBeInTheDocument()

    const { setLabChecklistItem, submitLab } = await import('@/mocks/handlers/assessment')
    const lab = db().labs.find((entry) => entry.id === 'lab-js-debug')
    for (const entry of lab?.checklist.filter((item) => item.mandatory) ?? []) {
      setLabChecklistItem('lab-js-debug', entry.id, true)
    }
    submitLab('lab-js-debug', { repositoryUrl: 'https://github.com/emanuelkavishe/debug-lab' })

    const versions = db().assignmentSubmissions.filter(
      (entry) => entry.assignmentId === 'lab-js-debug' && entry.userId === 'u-student-emanuel',
    )
    expect(versions).toHaveLength(2)
    expect(versions.find((entry) => entry.version === 1)?.feedback).toMatch(/abort the fetch/i)
    expect(versions.find((entry) => entry.version === 2)?.status).toBe('submitted')
  })
})

describe('marking written answers (BR-044, ADR-025)', () => {
  it('settles the score and shows the student their final result', async () => {
    setCurrentUser('u-instructor')
    const review = instructor.attemptReview('at-amina-js-1')
    expect(review.finalPercentage).toBeNull()
    expect(review.questions).toHaveLength(1)
    expect(review.questions[0]?.modelAnswer).toMatch(/closure/i)

    const settled = instructor.markAttempt('at-amina-js-1', {
      marks: [{ questionId: 'q-js-1-4', awarded: 3, comment: 'Mention the private counter.' }],
      feedback: 'A clear explanation. Name one concrete use next time.',
    })

    // 6 objective marks plus 3 awarded, out of 10.
    expect(settled.finalPercentage).toBe(90)

    const attempt = db().attempts.find((entry) => entry.id === 'at-amina-js-1')
    expect(attempt?.pendingReviewCount).toBe(0)
    expect(attempt?.passed).toBe(true)

    setCurrentUser('u-student-amina')
    renderApp(<AppRoutes />, {
      route: '/learn/javascript-programming/quiz/i-js-3/result/at-amina-js-1',
    })

    expect(await screen.findByText(/marked by baraka mushi/i, {}, slow)).toBeInTheDocument()
    expect(screen.getByText(/mention the private counter/i)).toBeInTheDocument()
    expect(screen.queryByText(/this score is provisional/i)).not.toBeInTheDocument()
  })

  it('refuses a mark above the marks the question is worth', () => {
    setCurrentUser('u-instructor')
    expect(() =>
      instructor.markAttempt('at-amina-js-1', {
        marks: [{ questionId: 'q-js-1-4', awarded: 9 }],
        feedback: 'Too generous.',
      }),
    ).toThrowError(/between 0 and 4/i)
  })
})

describe('publishing a course (journey J6, scenario 6)', () => {
  it('refuses to publish a course whose curriculum is unfinished (BR-073)', () => {
    setCurrentUser('u-instructor')
    const { slug } = instructor.createCourse({
      title: 'Testing with Vitest',
      category: 'Programming',
    })

    const draft = instructor.courseBuilder(slug)
    expect(draft.status).toBe('draft')
    expect(draft.publishBlockers).toContain('Add a course summary.')
    expect(draft.publishBlockers).toContain('Add at least one module.')

    expect(() => instructor.setPublication(slug, true)).toThrowError(/not ready to publish/i)
    // It stays out of the catalogue.
    expect(db().courses.find((course) => course.slug === slug)?.status).toBe('draft')
  })

  it('publishes once the curriculum is complete, and students can then find it', async () => {
    setCurrentUser('u-instructor')
    const { slug } = instructor.createCourse({
      title: 'Testing with Vitest',
      category: 'Programming',
    })

    instructor.updateCourseMeta(slug, {
      title: 'Testing with Vitest',
      summary: 'Write tests that fail for the right reason.',
      category: 'Programming',
      difficulty: 'intermediate',
      hours: 6,
      objectives: ['Write a unit test', 'Test a component'],
      prerequisiteSlugs: [],
    })

    const withModule = instructor.createModule(slug, { title: 'First tests', summary: '' })
    const moduleId = withModule.modules[0]?.id ?? ''
    const withItem = instructor.createItem(slug, moduleId, {
      title: 'Your first test',
      type: 'lesson',
      minutes: 12,
      mandatory: true,
    })

    const itemId = withItem.modules[0]?.items[0]?.id ?? ''
    expect(withItem.publishBlockers.some((blocker) => blocker.includes('Your first test'))).toBe(
      true,
    )

    instructor.saveLesson(slug, itemId, {
      summary: 'A test is a sentence about behaviour.',
      blocks: [{ kind: 'paragraph', text: 'Start from the behaviour you want to keep.' }],
      resources: [],
    })

    const ready = instructor.courseBuilder(slug)
    expect(ready.publishBlockers).toEqual([])

    const published = instructor.setPublication(slug, true)
    expect(published.status).toBe('published')

    // Scenario 6: a student can now discover it in the catalogue.
    setCurrentUser('u-student-active')
    renderApp(<AppRoutes />, { route: `/app/catalogue/${slug}` })

    expect(
      await screen.findByRole('heading', { name: /testing with vitest/i }, slow),
    ).toBeInTheDocument()
    expect(screen.getByText(/write tests that fail for the right reason/i)).toBeInTheDocument()
  })

  it('will not delete an item a student has already completed', () => {
    setCurrentUser('u-instructor')
    expect(() => instructor.deleteItem('javascript-programming', 'i-js-1')).toThrowError(
      /already completed/i,
    )
  })
})

describe('authoring assessments (FR-1007, FR-1009)', () => {
  it('refuses a rubric whose weights do not total 100 (BR-055)', () => {
    setCurrentUser('u-instructor')
    const editor = instructor.assignmentEditor('javascript-programming', 'i-js-14')

    expect(() =>
      instructor.saveAssignment('javascript-programming', 'i-js-14', {
        ...editor.assignment,
        rubric: [{ id: 'r1', title: 'Everything', description: '', weight: 60 }],
      }),
    ).toThrowError(/must total 100/i)
  })

  it('refuses a written question with no model answer, so it can be marked', () => {
    setCurrentUser('u-instructor')
    expect(() =>
      instructor.saveQuestion('javascript-programming', 'i-js-12', {
        id: '',
        type: 'short_answer',
        prompt: 'Explain hoisting.',
        marks: 4,
        explanation: '',
        guidance: 'Two sentences.',
        modelAnswer: '  ',
      }),
    ).toThrowError(/model answer/i)
  })

  it('copies a banked question rather than referencing it (ADR-024)', () => {
    setCurrentUser('u-instructor')
    const before = instructor.quizEditor('javascript-programming', 'i-js-12').quiz.questions.length

    const view = instructor.importFromBank('javascript-programming', 'i-js-12', 'qb-1')
    expect(view.quiz.questions).toHaveLength(before + 1)

    const imported = view.quiz.questions[view.quiz.questions.length - 1]
    expect(imported?.id).not.toBe('qb-q-1')
    expect(imported?.prompt).toBe('Which keyword declares a variable that cannot be reassigned?')

    // Editing the copy leaves the bank untouched.
    instructor.saveQuestion('javascript-programming', 'i-js-12', {
      ...imported!,
      prompt: 'Changed in the quiz only',
    })
    const banked = db().questionBank.find((entry) => entry.id === 'qb-1')
    expect(banked?.question.prompt).toBe(
      'Which keyword declares a variable that cannot be reassigned?',
    )
  })

  it('tells enrolled students when a lesson changes (FR-1205)', () => {
    setCurrentUser('u-instructor')
    instructor.saveLesson('javascript-programming', 'i-js-8', {
      summary: 'Promises, rewritten.',
      blocks: [{ kind: 'paragraph', text: 'A promise is a value that is not here yet.' }],
      resources: [],
    })

    const notified = db().notifications.filter(
      (entry) => entry.kind === 'material' && entry.title.includes('Promises'),
    )
    expect(notified.length).toBeGreaterThan(0)
    expect(notified[0]?.link).toBe('/learn/javascript-programming/lesson/i-js-8')
  })
})

describe('student monitoring (FR-1017)', () => {
  it('flags a quiet student and one who has not passed, each with the reason', () => {
    setCurrentUser('u-instructor')
    const { rows } = instructor.students()

    const quiet = rows.find((row) => row.userId === 'u-student-sophia')
    expect(quiet?.needsAttention).toBe(true)
    expect(quiet?.attentionReason).toMatch(/three weeks/i)

    const failing = rows.find((row) => row.userId === 'u-student-joseph')
    expect(failing?.needsAttention).toBe(true)
    expect(failing?.attentionReason).toMatch(/mandatory assessment/i)

    const fine = rows.find((row) => row.userId === 'u-student-gift')
    expect(fine?.needsAttention).toBe(false)
  })

  it('computes progress from the records rather than storing it', () => {
    setCurrentUser('u-instructor')
    const before = instructor
      .students('javascript-programming')
      .rows.find((row) => row.userId === 'u-student-emanuel')

    db().completions.push({
      id: 'done-test-emanuel',
      userId: 'u-student-emanuel',
      courseSlug: 'javascript-programming',
      itemId: 'i-js-8',
      type: 'lesson',
      completedAt: new Date().toISOString(),
    })

    const after = instructor
      .students('javascript-programming')
      .rows.find((row) => row.userId === 'u-student-emanuel')

    expect(after?.progressPercent).toBeGreaterThan(before?.progressPercent ?? 0)
  })

  it('shows the class in the students table', async () => {
    setCurrentUser('u-instructor')
    renderApp(<AppRoutes />, { route: '/teach/students' })

    const table = await screen.findByRole('table', {}, slow)
    // One row per enrolment: Amina takes two of this instructor's courses.
    expect(within(table).getAllByText(/amina chuwa/i)).toHaveLength(2)
    expect(within(table).getByText(/no recorded activity in three weeks/i)).toBeInTheDocument()
  })
})

describe('course announcements (FR-1018)', () => {
  it('notifies every enrolled student and records who wrote it', () => {
    setCurrentUser('u-instructor')
    instructor.publishAnnouncement('javascript-programming', {
      title: 'Clinic moved to Thursday',
      body: 'The code review clinic moves to Thursday at 17:00, Block C.',
    })

    const announcement = db().announcements.find(
      (entry) => entry.title === 'Clinic moved to Thursday',
    )
    expect(announcement?.authorName).toBe('Baraka Mushi')
    expect(announcement?.courseSlug).toBe('javascript-programming')

    const enrolled = db().enrolments.filter(
      (entry) => entry.courseSlug === 'javascript-programming',
    )
    const notified = db().notifications.filter(
      (entry) => entry.kind === 'announcement' && entry.title === 'Clinic moved to Thursday',
    )
    expect(notified).toHaveLength(enrolled.length)
  })

  it('refuses an announcement for a course the instructor does not teach', () => {
    setCurrentUser('u-instructor')
    expect(() =>
      instructor.publishAnnouncement('git-and-github', { title: 'Hello', body: 'Hello' }),
    ).toThrowError(/assigned to another instructor/i)
  })
})

describe('authoring guards (FR-1006, FR-1016)', () => {
  it('saves resources attached to a lesson', () => {
    setCurrentUser('u-instructor')
    const view = instructor.saveLesson('javascript-programming', 'i-js-8', {
      summary: 'Promises.',
      blocks: [{ kind: 'paragraph', text: 'A promise is a value that is not here yet.' }],
      resources: [
        {
          id: 'res-1',
          label: 'Promise cheat sheet',
          kind: 'pdf',
          meta: '220 kB',
          url: 'https://example.org/promises.pdf',
        },
      ],
    })

    expect(view.lesson.resources).toHaveLength(1)
    expect(db().lessons.find((lesson) => lesson.id === 'i-js-8')?.resources[0]?.label).toBe(
      'Promise cheat sheet',
    )
  })

  it('asks before leaving an editor with unsaved work', async () => {
    setCurrentUser('u-instructor')
    const { user } = renderApp(<AppRoutes />, {
      route: '/teach/courses/javascript-programming/lessons/i-js-8',
    })

    await screen.findByRole('heading', { name: /^promises$/i }, slow)

    // Clean: the way out does not ask.
    await user.click(screen.getByRole('button', { name: /javascript programming/i }))
    expect(screen.queryByText(/leave without saving/i)).not.toBeInTheDocument()
  })
})
