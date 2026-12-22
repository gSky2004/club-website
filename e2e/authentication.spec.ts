import { expect, test } from '@playwright/test'

/**
 * Browser coverage of the authentication and membership workflows.
 * Journey J1 (membership) and journey J8 (authorisation) from docs/user-journeys.md.
 */

test.describe('journey J1 — registration to pending membership', () => {
  test('a new applicant registers and lands on the pending page', async ({ page }) => {
    await page.goto('/register')

    await page.getByLabel('Full name').fill('Asha Juma')
    await page.getByLabel('Email address').fill(`asha.${Date.now()}@student.dit.ac.tz`)
    await page.getByLabel('Registration number').fill('220999888777')
    await page.getByLabel('Phone number').fill('0712000111')
    await page.getByLabel('Programme').fill('Computer Engineering')
    await page.getByLabel('Year of study').selectOption('2')
    await page
      .getByRole('group', { name: /learning interests/i })
      .getByText('Web development')
      .click()
    await page.getByRole('radio', { name: /^Beginner/ }).check()
    await page.getByLabel('Password', { exact: false }).first().fill('learnjs2026')
    await page.getByLabel('Confirm password').fill('learnjs2026')
    await page.getByLabel(/code of conduct/i).check()

    await page.getByRole('button', { name: /submit application/i }).click()

    await expect(
      page.getByRole('heading', { name: /application is being reviewed/i }),
    ).toBeVisible()
    // BR-001: a pending account reaches no learning content.
    await page.goto('/app')
    await expect(
      page.getByRole('heading', { name: /application is being reviewed/i }),
    ).toBeVisible()
  })

  test('registration refuses an email that is already in use (BR-007)', async ({ page }) => {
    await page.goto('/register')

    await page.getByLabel('Full name').fill('Asha Juma')
    await page.getByLabel('Email address').fill('neema.kileo@student.dit.ac.tz')
    await page.getByLabel('Registration number').fill('220999888777')
    await page.getByLabel('Phone number').fill('0712000111')
    await page.getByLabel('Programme').fill('Computer Engineering')
    await page.getByLabel('Year of study').selectOption('2')
    await page
      .getByRole('group', { name: /learning interests/i })
      .getByText('Web development')
      .click()
    await page.getByRole('radio', { name: /^Beginner/ }).check()
    await page.getByLabel('Password', { exact: false }).first().fill('learnjs2026')
    await page.getByLabel('Confirm password').fill('learnjs2026')
    await page.getByLabel(/code of conduct/i).check()

    await page.getByRole('button', { name: /submit application/i }).click()

    await expect(page.getByText(/already registered/i)).toBeVisible()
  })

  test('validation errors keep what the applicant typed', async ({ page }) => {
    await page.goto('/register')

    await page.getByLabel('Full name').fill('Asha Juma')
    await page.getByLabel('Email address').fill('not-an-email')
    await page.getByRole('button', { name: /submit application/i }).click()

    await expect(page.getByText(/valid email address/i)).toBeVisible()
    await expect(page.getByLabel('Full name')).toHaveValue('Asha Juma')
  })
})

test.describe('journey J8 — authorisation', () => {
  test('a student opening an admin route sees no admin data', async ({ page }) => {
    await page.goto('/admin?demo=u-student-active')

    await expect(page.getByRole('heading', { name: /do not have access/i })).toBeVisible()
    await expect(page.getByText(/Membership requests/i)).toHaveCount(0)
  })

  test('an administrator reaches the administration workspace', async ({ page }) => {
    await page.goto('/admin?demo=u-admin')

    await expect(page.getByRole('heading', { name: 'Administration' })).toBeVisible()
    await expect(page.getByRole('heading', { name: /membership requests/i })).toBeVisible()
  })

  test('an unauthenticated visitor is sent to sign in and returned afterwards', async ({
    page,
  }) => {
    await page.goto('/app')

    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()

    await page.getByLabel('Email address').fill('neema.kileo@student.dit.ac.tz')
    await page.getByLabel('Password').fill('anypassword1')
    await page.getByRole('button', { name: 'Sign in' }).click()

    // FR-111: back to the route they originally asked for.
    await expect(page.getByRole('heading', { name: /Habari/i })).toBeVisible()
    await expect(page).toHaveURL(/\/app$/)
  })
})

test.describe('membership states (FR-106)', () => {
  test('a rejected applicant sees the reason recorded by the administrator', async ({ page }) => {
    await page.goto('/app?demo=u-student-rejected')

    await expect(page.getByRole('heading', { name: /was not approved/i })).toBeVisible()
    await expect(page.getByText(/could not match this registration number/i)).toBeVisible()
  })

  test('a suspended member is told their work is preserved', async ({ page }) => {
    await page.goto('/app?demo=u-student-suspended')

    await expect(page.getByRole('heading', { name: /account is suspended/i })).toBeVisible()
    await expect(page.getByText(/Your work is safe/i)).toBeVisible()
  })

  test('a newly approved member is taken through onboarding', async ({ page }) => {
    await page.goto('/app?demo=u-student-new')

    await expect(page.getByRole('heading', { name: /what do you want to learn/i })).toBeVisible()
  })
})

test.describe('the catalogue', () => {
  test('filters by search term and clears again', async ({ page }) => {
    await page.goto('/courses')

    await expect(page.getByRole('heading', { name: 'Course catalogue' })).toBeVisible()
    await page.getByLabel('Search courses').fill('database')
    await page.getByRole('button', { name: 'Apply' }).click()

    await expect(page.getByRole('heading', { name: 'PostgreSQL Database Design' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Python Programming' })).toHaveCount(0)

    await page.getByRole('button', { name: /clear all/i }).click()
    await expect(page.getByRole('heading', { name: 'Python Programming' })).toBeVisible()
  })

  test('shows an empty state when nothing matches', async ({ page }) => {
    await page.goto('/courses?q=quantum+basket+weaving')

    await expect(page.getByText(/No courses match those filters/i)).toBeVisible()
  })

  test('never lists a draft course (BR-023)', async ({ page }) => {
    await page.goto('/courses')
    await expect(page.getByRole('heading', { name: 'Course catalogue' })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Mobile Development/ })).toHaveCount(0)
  })
})
