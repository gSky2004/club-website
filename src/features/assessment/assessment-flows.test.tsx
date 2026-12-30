import { screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { AppRoutes } from '@/app/router'
import { db, resetDatabase, setCurrentUser } from '@/mocks/db'
import { resetNetworkSettings, setNetworkSettings } from '@/mocks/latency'
import { renderApp } from '@/tests/render'

/**
 * Integration tests for assessments.
 * Journey J3 (attempt, result, revision), J4 and J5 (submit, feedback, resubmit).
 */

const slow = { timeout: 15_000 }

beforeEach(() => {
  resetDatabase()
  setNetworkSettings({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0 })
  setCurrentUser('u-student-active')
})

afterEach(() => {
  resetDatabase()
  resetNetworkSettings()
})

describe('quiz instructions (FR-502, FR-503)', () => {
  it('states the limits before the learner commits to an attempt', async () => {
    renderApp(<AppRoutes />, { route: '/learn/javascript-programming/quiz/i-js-12' })

    expect(await screen.findByRole('heading', { name: /module 3 quiz/i }, slow)).toBeInTheDocument()
    expect(screen.getByText('20 min')).toBeInTheDocument()
    expect(screen.getByText('70%')).toBeInTheDocument()
    expect(screen.getByText('2 of 2')).toBeInTheDocument()
  })

  it('shows the history of earlier attempts (FR-513)', async () => {
    renderApp(<AppRoutes />, { route: '/learn/javascript-programming/quiz/i-js-3' })

    expect(await screen.findByRole('heading', { name: /your attempts/i }, slow)).toBeInTheDocument()
    expect(screen.getAllByText(/awaiting review/i).length).toBeGreaterThan(0)
  })

  it('refuses an assignment whose module is still locked (BR-026, ADR-021)', async () => {
    // Module 4 opens only after module 3; typing the URL must not walk past the lock.
    renderApp(<AppRoutes />, { route: '/learn/javascript-programming/assignment/i-js-15' })

    // The service refuses it, and the reason names the module that has to be finished first.
    expect(await screen.findByRole('alert', {}, slow)).toHaveTextContent(/unlock this module/i)
  })

  it('reports a quiz that does not exist rather than rendering an empty page', async () => {
    renderApp(<AppRoutes />, { route: '/learn/javascript-programming/quiz/i-js-99' })

    expect(await screen.findByRole('alert', {}, slow)).toBeInTheDocument()
  })
})

describe('taking a quiz (journey J3)', () => {
  it('answers every question type, submits, and reports a result', async () => {
    const { user } = renderApp(<AppRoutes />, {
      route: '/learn/javascript-programming/quiz/i-js-12',
    })

    await screen.findByRole('heading', { name: /module 3 quiz/i }, slow)
    await user.click(screen.getByRole('button', { name: /start the quiz/i }))

    // Q1 multiple choice
    await screen.findByText(/question 1 of 7/i, {}, slow)
    await user.click(screen.getByLabelText(/never changes again/i))

    // Q2 true or false
    await user.click(screen.getByRole('button', { name: /^next$/i }))
    await screen.findByText(/question 2 of 7/i)
    await user.click(screen.getByRole('radio', { name: 'False' }))

    // Q3 multiple select
    await user.click(screen.getByRole('button', { name: /^next$/i }))
    await screen.findByText(/question 3 of 7/i)
    await user.click(screen.getByLabelText(/rest of the current synchronous code/i))
    await user.click(screen.getByLabelText(/then handler on an already-resolved promise/i))

    // Q4 fill in the blank
    await user.click(screen.getByRole('button', { name: /^next$/i }))
    await screen.findByText(/question 4 of 7/i)
    await user.type(screen.getByLabelText('Your answer'), 'end')

    await user.click(screen.getByRole('button', { name: 'Submit' }))

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent(/still unanswered/i)
    await user.click(screen.getByRole('button', { name: /submit attempt/i }))

    // Objective questions are marked immediately; the written ones are not (BR-043, BR-044).
    expect(await screen.findByText(/this score is provisional/i, {}, slow)).toBeInTheDocument()
    expect(screen.getByText(/question by question/i)).toBeInTheDocument()
  })

  it('counts a passed quiz towards course progress (BR-035)', async () => {
    const { user } = renderApp(<AppRoutes />, {
      route: '/learn/git-and-github/quiz/i-git-5',
    })

    await screen.findByRole('heading', { name: /module 4 quiz/i }, slow)
    await user.click(screen.getByRole('button', { name: /start the quiz/i }))

    await screen.findByText(/question 1 of 3/i, {}, slow)
    await user.click(screen.getByLabelText(/cannot choose for you/i))

    await user.click(screen.getByRole('button', { name: /^next$/i }))
    await screen.findByText(/question 2 of 3/i)
    await user.click(screen.getByRole('radio', { name: 'False' }))

    await user.click(screen.getByRole('button', { name: /^next$/i }))
    await screen.findByText(/question 3 of 3/i)
    await user.click(screen.getByLabelText(/says why the change was made/i))
    await user.click(screen.getByLabelText(/covers one coherent change/i))

    await user.click(screen.getByRole('button', { name: 'Submit' }))
    await user.click(await screen.findByRole('button', { name: /submit attempt/i }))

    expect(await screen.findByText(/^Passed$/i, {}, slow)).toBeInTheDocument()

    await waitFor(() =>
      expect(
        db().completions.some(
          (completion) => completion.itemId === 'i-git-5' && completion.passed === true,
        ),
      ).toBe(true),
    )
  })

  it('refuses a new attempt once the limit is used up (BR-040)', async () => {
    // Two attempts already recorded against a two-attempt quiz.
    const quiz = db().quizzes.find((candidate) => candidate.itemId === 'i-html-7')!
    db().attempts.push({
      id: 'at-extra',
      quizId: quiz.id,
      userId: 'u-student-active',
      courseSlug: 'html-css-fundamentals',
      itemId: 'i-html-7',
      startedAt: new Date().toISOString(),
      expiresAt: null,
      submittedAt: new Date().toISOString(),
      status: 'submitted',
      answers: {},
      flagged: [],
      provisionalScore: 0,
      totalMarks: 5,
      passed: false,
    })

    renderApp(<AppRoutes />, { route: '/learn/html-css-fundamentals/quiz/i-html-7' })

    expect(await screen.findByText(/no attempts remaining/i, {}, slow)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /start another attempt/i })).toBeDisabled()
  })
})

describe('quiz results (FR-511, FR-512)', () => {
  it('explains each answer and points at the lessons to revisit', async () => {
    renderApp(<AppRoutes />, {
      route: '/learn/javascript-programming/quiz/i-js-3/result/at-js-1',
    })

    expect(await screen.findByRole('heading', { name: /module 1 quiz/i }, slow)).toBeInTheDocument()
    expect(screen.getByText(/question by question/i)).toBeInTheDocument()
    // Every objective question was right, so nothing is recommended for revision; the
    // written answer is still with the instructor (BR-044).
    expect(screen.queryByText(/worth revisiting/i)).not.toBeInTheDocument()
    expect(screen.getAllByText(/awaiting review/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/this score is provisional/i)).toBeInTheDocument()
  })
})

describe('assignments (journeys J4 and J5)', () => {
  it('shows the rubric before the work is submitted (FR-602)', async () => {
    renderApp(<AppRoutes />, { route: '/learn/html-css-fundamentals/assignment/i-html-10' })

    expect(
      await screen.findByRole('heading', { name: /how it is marked/i }, slow),
    ).toBeInTheDocument()
    expect(screen.getByText('Semantic markup')).toBeInTheDocument()
  })

  it('rejects a submission with nothing in it', async () => {
    const { user } = renderApp(<AppRoutes />, {
      route: '/learn/html-css-fundamentals/assignment/i-html-10',
    })

    await screen.findByRole('heading', { name: /submit your work/i }, slow)
    await user.click(screen.getByRole('button', { name: /submit work/i }))

    expect(await screen.findByText(/add something to submit/i, {}, slow)).toBeInTheDocument()
  })

  it('rejects a repository URL that is not a repository', async () => {
    const { user } = renderApp(<AppRoutes />, {
      route: '/learn/html-css-fundamentals/assignment/i-html-10',
    })

    await screen.findByRole('heading', { name: /submit your work/i }, slow)
    await user.type(screen.getByLabelText(/github repository/i), 'https://example.com/nope')
    await user.click(screen.getByRole('button', { name: /submit work/i }))

    expect(await screen.findByText(/github repository url/i, {}, slow)).toBeInTheDocument()
  })

  it('accepts a late submission and marks it late (BR-051)', async () => {
    const { user } = renderApp(<AppRoutes />, {
      route: '/learn/html-css-fundamentals/assignment/i-html-10',
    })

    await screen.findByRole('heading', { name: /submit your work/i }, slow)
    await user.type(
      screen.getByLabelText(/github repository/i),
      'https://github.com/neemakileo/portfolio',
    )
    await user.click(screen.getByRole('button', { name: /submit work/i }))

    expect(await screen.findByText(/version 1 submitted/i, {}, slow)).toBeInTheDocument()
    expect(await screen.findByText('Late', {}, slow)).toBeInTheDocument()
  })

  it('refuses a late submission when the assignment does not allow it (BR-051)', async () => {
    const assignment = db().assignments.find((item) => item.itemId === 'i-html-10')!
    assignment.lateAllowed = false

    renderApp(<AppRoutes />, { route: '/learn/html-css-fundamentals/assignment/i-html-10' })

    expect(await screen.findByText(/submission is closed/i, {}, slow)).toBeInTheDocument()
  })
})

describe('practical labs (FR-704, BR-061)', () => {
  it('restores the checklist saved in an earlier session', async () => {
    renderApp(<AppRoutes />, { route: '/learn/javascript-programming/lab/i-js-11' })

    expect(await screen.findByRole('heading', { name: /checklist/i }, slow)).toBeInTheDocument()
    expect(screen.getByText('1 of 5 ticked')).toBeInTheDocument()
  })

  it('will not accept a submission while required steps are unticked', async () => {
    renderApp(<AppRoutes />, { route: '/learn/javascript-programming/lab/i-js-11' })

    const submit = await screen.findByRole('button', { name: /submit lab/i }, slow)
    expect(submit).toBeDisabled()
    expect(screen.getByText(/remaining required step/i)).toBeInTheDocument()
  })

  it('reveals hints one at a time (BR-062)', async () => {
    const { user } = renderApp(<AppRoutes />, {
      route: '/learn/javascript-programming/lab/i-js-11',
    })

    await screen.findByRole('heading', { name: /lab 3/i }, slow)
    // One hint is already revealed on the first step from the seeded progress.
    expect(screen.getByText(/console is under F12/i)).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: /show a hint/i })[0]!)
    expect(await screen.findByText(/top line of the stack trace/i, {}, slow)).toBeInTheDocument()
  })
})

describe('coding challenges (FR-801 to FR-806)', () => {
  it('lists challenges with a daily and weekly pick', async () => {
    renderApp(<AppRoutes />, { route: '/app/challenges' })

    expect(await screen.findByText(/daily challenge/i, {}, slow)).toBeInTheDocument()
    expect(screen.getByText(/weekly challenge/i)).toBeInTheDocument()
  })

  it('submits a solution and records it in the history', async () => {
    const { user } = renderApp(<AppRoutes />, {
      route: '/app/challenges/reverse-a-linked-list',
    })

    await screen.findByRole('heading', { name: /reverse a linked list/i }, slow)
    await user.type(
      screen.getByLabelText(/github repository/i),
      'https://github.com/neemakileo/reverse-list',
    )
    await user.click(screen.getByRole('button', { name: /submit solution/i }))

    expect(await screen.findByText(/solution submitted/i, {}, slow)).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { name: /your submissions/i }, slow),
    ).toBeInTheDocument()
  })

  it('says plainly that submitted code is never executed (BR-063)', async () => {
    renderApp(<AppRoutes />, { route: '/app/challenges/reverse-a-linked-list' })

    expect(await screen.findByText(/read, not run/i, {}, slow)).toBeInTheDocument()
  })
})

describe('progress analytics (FR-901 to FR-908)', () => {
  it('separates completion from assessment performance (BR-038)', async () => {
    renderApp(<AppRoutes />, { route: '/app/progress' })

    expect(
      await screen.findByRole('heading', { name: /assessment performance/i }, slow),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/how well you did, as opposed to how much you finished/i),
    ).toBeInTheDocument()
  })
})

describe('notifications (FR-1201, BR-081)', () => {
  it('shows a notification for work that was submitted, linking to it', async () => {
    const { user } = renderApp(<AppRoutes />, {
      route: '/app/challenges/reverse-a-linked-list',
    })

    await screen.findByRole('heading', { name: /reverse a linked list/i }, slow)
    await user.type(
      screen.getByLabelText(/github repository/i),
      'https://github.com/neemakileo/reverse-list',
    )
    await user.click(screen.getByRole('button', { name: /submit solution/i }))
    await screen.findByText(/solution submitted/i, {}, slow)

    const notification = db().notifications.find((item) => item.kind === 'challenge')
    expect(notification).toBeDefined()
    expect(notification?.link).toContain('/app/challenges/reverse-a-linked-list')
  })
})
