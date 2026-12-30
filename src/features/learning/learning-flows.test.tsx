import { screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { AppRoutes } from '@/app/router'
import { resetDatabase, setCurrentUser } from '@/mocks/db'
import { resetNetworkSettings, setNetworkSettings } from '@/mocks/latency'
import { renderApp } from '@/tests/render'

/**
 * Integration tests for the student learning experience.
 * Journeys J2 (enrol, study, resume) and J7 (progress propagation).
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

describe('dashboard (FR-201 to FR-210)', () => {
  it('offers the next item as the primary action', async () => {
    renderApp(<AppRoutes />, { route: '/app' })

    expect(await screen.findByText(/continue learning/i, {}, slow)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /resume/i })).toBeInTheDocument()
  })

  it('lists overdue work before work that is merely upcoming (FR-203)', async () => {
    renderApp(<AppRoutes />, { route: '/app' })

    const deadlines = await screen.findByRole('heading', { name: /what needs doing/i }, slow)
    const list = deadlines.closest('section')
    expect(list).not.toBeNull()

    const badges = within(list as HTMLElement).getAllByText(/overdue|due soon|upcoming/i)
    expect(badges[0]).toHaveTextContent(/overdue/i)
  })

  it('shows instructor feedback that has actually been reviewed', async () => {
    renderApp(<AppRoutes />, { route: '/app' })

    expect(await screen.findByText(/changes requested/i, {}, slow)).toBeInTheDocument()
    expect(screen.getByText(/headings still skip a level/i)).toBeInTheDocument()
  })

  it('offers the catalogue, not a wall of zeroes, to a member with no enrolments (FR-210)', async () => {
    setCurrentUser('u-instructor-2')
    renderApp(<AppRoutes />, { route: '/app' })

    expect(await screen.findByText(/not enrolled in anything yet/i, {}, slow)).toBeInTheDocument()
  })
})

describe('my courses (FR-404)', () => {
  it('groups enrolments by what the member should do with them', async () => {
    renderApp(<AppRoutes />, { route: '/app/courses' })

    expect(await screen.findByRole('heading', { name: 'My courses' }, slow)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'In progress' })).toBeInTheDocument()
    expect(screen.getByText('JavaScript Programming')).toBeInTheDocument()
  })
})

describe('enrolment (FR-403, BR-021, BR-022)', () => {
  it('blocks a course whose prerequisite is unfinished and names it', async () => {
    renderApp(<AppRoutes />, { route: '/app/catalogue/react-development' })

    expect(await screen.findByText(/cannot enrol yet/i, {}, slow)).toBeInTheDocument()
    // JavaScript Programming is unfinished for this member.
    expect(screen.getByText('JavaScript Programming')).toBeInTheDocument()
  })

  it('enrols in a course with no prerequisites', async () => {
    const { user } = renderApp(<AppRoutes />, { route: '/app/catalogue/python-programming' })

    const enrolButton = await screen.findByRole('button', { name: /enrol in this course/i }, slow)
    await user.click(enrolButton)

    expect(await screen.findByText(/enrolled in python programming/i, {}, slow)).toBeInTheDocument()
  })
})

describe('curriculum (FR-406, BR-026)', () => {
  it('locks a module and says what would unlock it', async () => {
    renderApp(<AppRoutes />, { route: '/app/courses/javascript-programming' })

    expect(await screen.findByRole('heading', { name: 'Curriculum' }, slow)).toBeInTheDocument()
    expect(screen.getByText(/to unlock this module/i)).toBeInTheDocument()
  })

  it('separates completion from the items still required (BR-038, FR-909)', async () => {
    renderApp(<AppRoutes />, { route: '/app/courses/javascript-programming' })

    expect(await screen.findByText(/still required/i, {}, slow)).toBeInTheDocument()
    expect(screen.getAllByText(/of the course/i).length).toBeGreaterThan(0)
  })
})

describe('the learning workspace (FR-407, FR-408, journey J7)', () => {
  it('renders authored lesson content with its resources', async () => {
    renderApp(<AppRoutes />, { route: '/learn/javascript-programming/lesson/i-js-8' })

    expect(await screen.findByRole('heading', { name: 'Promises' }, slow)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /three states/i })).toBeInTheDocument()
    expect(screen.getByText('Promise state diagram')).toBeInTheDocument()
  })

  it('completes an item and reports the new progress', async () => {
    const { user } = renderApp(<AppRoutes />, {
      route: '/learn/javascript-programming/lesson/i-js-8',
    })

    await screen.findByRole('heading', { name: 'Promises' }, slow)
    await user.click(screen.getByRole('button', { name: 'Mark as complete' }))

    expect(await screen.findByText(/marked complete/i, {}, slow)).toBeInTheDocument()
    // Journey J7: the curriculum rail recomputes from the new completion record, it is not
    // a figure held somewhere and updated by hand (BR-030).
    expect(await screen.findByText('8 of 15 items', {}, slow)).toBeInTheDocument()
  })

  it('explains a locked item instead of showing its content', async () => {
    // The module 4 assignment: module 3 still has mandatory items outstanding.
    renderApp(<AppRoutes />, { route: '/learn/javascript-programming/assignment/i-js-14' })

    // The lock is enforced by the service, not only by the curriculum page (BR-026).
    expect(await screen.findByRole('alert', {}, slow)).toHaveTextContent(/to unlock this module/i)
  })

  it('refuses to open a course the member is not enrolled in', async () => {
    renderApp(<AppRoutes />, { route: '/learn/python-programming/lesson/i-py-1' })

    expect(await screen.findByRole('alert', {}, slow)).toHaveTextContent(/enrol in this course/i)
  })
})

describe('learning path roadmap (FR-302 to FR-305)', () => {
  it('shows each stage with its state and names what locks a stage', async () => {
    renderApp(<AppRoutes />, { route: '/app/paths/software-development' })

    expect(
      await screen.findByRole('heading', { name: 'Software Development' }, slow),
    ).toBeInTheDocument()
    // This member has finished no course outright, so every stage is in progress or locked.
    expect(screen.getAllByText(/in progress|locked|available/i).length).toBeGreaterThan(0)
    expect(
      screen.getByText(/available once every course in this path is complete/i),
    ).toBeInTheDocument()
  })
})
