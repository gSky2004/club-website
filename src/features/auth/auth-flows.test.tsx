import { screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { AppRoutes } from '@/app/router'
import { resetDatabase, setCurrentUser } from '@/mocks/db'
import { setNetworkSettings, resetNetworkSettings } from '@/mocks/latency'
import { renderApp } from '@/tests/render'

/**
 * Integration tests for the authentication and membership workflows (FR-101 to FR-113).
 * They run against the mock service layer, exactly as the application does.
 */

beforeEach(() => {
  resetDatabase()
  // No artificial delay: these tests are about behaviour, not about latency.
  setNetworkSettings({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0 })
})

afterEach(() => {
  resetDatabase()
  resetNetworkSettings()
})

describe('route protection (FR-111, FR-112, journey J8)', () => {
  it('sends an unauthenticated visitor from /app to sign in', async () => {
    renderApp(<AppRoutes />, { route: '/app' })

    expect(
      await screen.findByRole('heading', { name: 'Sign in' }, { timeout: 5000 }),
    ).toBeInTheDocument()
  })

  it('blocks a student from the administration workspace and explains why', async () => {
    setCurrentUser('u-student-active')
    renderApp(<AppRoutes />, { route: '/admin' })

    expect(
      await screen.findByRole('heading', { name: /do not have access/i }, { timeout: 5000 }),
    ).toBeInTheDocument()
    // The administrative data must never appear.
    expect(screen.queryByText(/Membership requests/i)).not.toBeInTheDocument()
  })

  it('lets an administrator into the administration workspace', async () => {
    setCurrentUser('u-admin')
    renderApp(<AppRoutes />, { route: '/admin' })

    expect(
      await screen.findByRole('heading', { name: 'Administration' }, { timeout: 5000 }),
    ).toBeInTheDocument()
  })

  it('blocks a student from the instructor workspace', async () => {
    setCurrentUser('u-student-active')
    renderApp(<AppRoutes />, { route: '/teach' })

    expect(
      await screen.findByRole('heading', { name: /do not have access/i }, { timeout: 5000 }),
    ).toBeInTheDocument()
  })
})

describe('membership status (FR-106, BR-001)', () => {
  it('keeps a pending applicant out of the dashboard and explains the state', async () => {
    setCurrentUser('u-student-pending')
    renderApp(<AppRoutes />, { route: '/app' })

    expect(
      await screen.findByRole(
        'heading',
        { name: /application is being reviewed/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()
  })

  it('shows a rejected applicant the reason recorded by the administrator (BR-003)', async () => {
    setCurrentUser('u-student-rejected')
    renderApp(<AppRoutes />, { route: '/app' })

    expect(
      await screen.findByRole('heading', { name: /was not approved/i }, { timeout: 5000 }),
    ).toBeInTheDocument()
    expect(screen.getByText(/could not match this registration number/i)).toBeInTheDocument()
  })

  it('tells a suspended member their work is preserved (BR-005)', async () => {
    setCurrentUser('u-student-suspended')
    renderApp(<AppRoutes />, { route: '/app' })

    expect(
      await screen.findByRole('heading', { name: /account is suspended/i }, { timeout: 5000 }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Your work is safe/i)).toBeInTheDocument()
  })
})

describe('onboarding (FR-107)', () => {
  it('resumes an approved member at the step they stopped on', async () => {
    setCurrentUser('u-student-new')
    renderApp(<AppRoutes />, { route: '/app' })

    expect(
      await screen.findByRole('heading', { name: /what do you want to learn/i }, { timeout: 5000 }),
    ).toBeInTheDocument()
  })

  it('lets a fully onboarded member reach the dashboard', async () => {
    setCurrentUser('u-student-active')
    renderApp(<AppRoutes />, { route: '/app' })

    expect(
      await screen.findByRole('heading', { name: /Habari/i }, { timeout: 5000 }),
    ).toBeInTheDocument()
  })
})

describe('sign in (FR-103)', () => {
  it('rejects unknown credentials without revealing which half was wrong', async () => {
    const { user } = renderApp(<AppRoutes />, { route: '/login' })

    await user.type(await screen.findByLabelText(/email address/i), 'nobody@student.dit.ac.tz')
    await user.type(screen.getByLabelText(/^password/i), 'wrongpassword1')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/not recognised/i)
    expect(alert).not.toHaveTextContent(/password is wrong/i)
    expect(alert).not.toHaveTextContent(/no such account/i)
  })

  it('validates the email before sending anything', async () => {
    const { user } = renderApp(<AppRoutes />, { route: '/login' })

    await user.type(await screen.findByLabelText(/email address/i), 'not-an-email')
    await user.type(screen.getByLabelText(/^password/i), 'something1')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText(/valid email address/i)).toBeInTheDocument()
  })

  it('signs an approved member in and lands them on the dashboard', async () => {
    const { user } = renderApp(<AppRoutes />, { route: '/login' })

    await user.type(await screen.findByLabelText(/email address/i), 'neema.kileo@student.dit.ac.tz')
    await user.type(screen.getByLabelText(/^password/i), 'anypassword1')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(
      await screen.findByRole('heading', { name: /Habari/i }, { timeout: 5000 }),
    ).toBeInTheDocument()
  })
})

describe('registration (FR-101, FR-102, journey J1)', () => {
  async function fillRegistration(user: ReturnType<typeof renderApp>['user'], email: string) {
    await user.type(await screen.findByLabelText(/full name/i), 'Asha Juma')
    await user.type(screen.getByLabelText(/email address/i), email)
    await user.type(screen.getByLabelText(/registration number/i), '220999888777')
    await user.type(screen.getByLabelText(/phone number/i), '0712000111')
    await user.clear(screen.getByLabelText(/institution/i))
    await user.type(screen.getByLabelText(/institution/i), 'Dar es Salaam Institute of Technology')
    await user.type(screen.getByLabelText(/programme/i), 'Computer Engineering')
    await user.selectOptions(screen.getByLabelText(/year of study/i), '2')

    const interests = screen.getByRole('group', { name: /learning interests/i })
    await user.click(within(interests).getByLabelText('Web development'))

    await user.click(screen.getByRole('radio', { name: /^Beginner/ }))
    await user.type(screen.getByLabelText(/^password/i), 'learnjs2026')
    await user.type(screen.getByLabelText(/confirm password/i), 'learnjs2026')
    await user.click(screen.getByLabelText(/code of conduct/i))
  }

  it('creates a pending membership and shows the applicant what happens next (BR-001)', async () => {
    const { user } = renderApp(<AppRoutes />, { route: '/register' })

    await fillRegistration(user, 'asha.juma@student.dit.ac.tz')
    await user.click(screen.getByRole('button', { name: /submit application/i }))

    expect(
      await screen.findByRole(
        'heading',
        { name: /application is being reviewed/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()
  })

  it('reports a duplicate email against the email field (BR-007)', async () => {
    const { user } = renderApp(<AppRoutes />, { route: '/register' })

    await fillRegistration(user, 'neema.kileo@student.dit.ac.tz')
    await user.click(screen.getByRole('button', { name: /submit application/i }))

    expect(await screen.findByText(/already registered/i)).toBeInTheDocument()
  })

  it('keeps everything the applicant typed when validation fails', async () => {
    const { user } = renderApp(<AppRoutes />, { route: '/register' })

    const nameField = await screen.findByLabelText(/full name/i)
    await user.type(nameField, 'Asha Juma')
    await user.type(screen.getByLabelText(/email address/i), 'not-an-email')
    await user.click(screen.getByRole('button', { name: /submit application/i }))

    await waitFor(() => expect(screen.getByText(/valid email address/i)).toBeInTheDocument())
    expect(nameField).toHaveValue('Asha Juma')
  })

  it('refuses a password that does not meet the rules', async () => {
    const { user } = renderApp(<AppRoutes />, { route: '/register' })

    await screen.findByLabelText(/full name/i)
    await user.type(screen.getByLabelText(/^password/i), 'short')
    await user.click(screen.getByRole('button', { name: /submit application/i }))

    expect(await screen.findByText(/at least 8 characters/i)).toBeInTheDocument()
  })
})

describe('failure recovery (NFR-014, journey J10)', () => {
  it('shows an error with a retry action when the catalogue request fails', async () => {
    setNetworkSettings({ failureRate: 1 })
    renderApp(<AppRoutes />, { route: '/courses' })

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not/i)
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
  })
})
