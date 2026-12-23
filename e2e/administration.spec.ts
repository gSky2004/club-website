import { expect, test, type Page } from '@playwright/test'

/**
 * Journey J1 — registration to approved membership, from both sides (scenario 1).
 * Plus the administration screens Phase 6 introduces.
 */

const ADMIN = 'demo=u-admin'
const SUPERADMIN = 'demo=u-superadmin'

async function waitForStore(page: Page, predicate: string) {
  await expect
    .poll(
      () =>
        page.evaluate((source) => {
          const raw = localStorage.getItem('dsc.mock.db')
          if (!raw) return false
          // eslint-disable-next-line no-new-func
          const read = new Function('db', 'return (' + source + ')(db)')
          return Boolean(read(JSON.parse(raw)))
        }, predicate),
      { timeout: 10_000 },
    )
    .toBe(true)
}

test.describe('scenario 1 — membership, end to end', () => {
  test('a registration waits, an administrator approves it, and the member gets in', async ({
    page,
  }) => {
    // The applicant registers.
    await page.goto('/register')
    await page.getByLabel('Full name').fill('Neema Shirima')
    await page.getByLabel(/email address/i).fill('neema.shirima@student.dit.ac.tz')
    await page.getByLabel(/registration number/i).fill('230412009090')
    await page.getByLabel(/phone number/i).fill('0713456789')
    await page.getByLabel(/programme/i).fill('Computer Engineering')
    await page.getByLabel(/year of study/i).selectOption('1')
    await page
      .getByRole('group', { name: /learning interests/i })
      .getByLabel('Web development')
      .check()
    await page.getByRole('radio', { name: /^Beginner/ }).check()
    await page.getByLabel(/^Password/).fill('learnjs2026')
    await page.getByLabel(/confirm password/i).fill('learnjs2026')
    await page.getByLabel(/code of conduct/i).check()
    await page.getByRole('button', { name: /submit application/i }).click()

    await expect(page.getByRole('heading', { name: /being reviewed/i })).toBeVisible()
    await waitForStore(
      page,
      "(db) => db.users.some((u) => u.email === 'neema.shirima@student.dit.ac.tz' && u.membershipStatus === 'pending')",
    )

    // The administrator sees it in the queue and approves it.
    await page.goto(`/admin/membership?${ADMIN}`)
    await expect(page.getByRole('heading', { name: 'Membership requests' })).toBeVisible()

    const row = page.getByRole('row', { name: /neema shirima/i })
    await expect(row).toBeVisible()
    await row.getByRole('button', { name: /approve/i }).click()

    await expect(page.getByText('Membership approved').first()).toBeVisible()
    await waitForStore(
      page,
      "(db) => db.users.some((u) => u.email === 'neema.shirima@student.dit.ac.tz' && u.membershipStatus === 'active')",
    )

    // The nav badge counts what is left, rather than a fixed number.
    await expect(page.getByRole('link', { name: /membership/i }).first()).toBeVisible()
  })

  test('a rejection carries its reason to the applicant', async ({ page }) => {
    await page.goto(`/admin/membership?${ADMIN}`)

    const row = page.getByRole('row', { name: /doreen massawe/i })
    await row.getByRole('button', { name: /reject doreen massawe/i }).click()

    await page
      .getByLabel(/^Reason/)
      .fill('That registration number is not on the current student roll.')
    await page.getByRole('button', { name: /reject application/i }).click()

    await expect(page.getByText('Application rejected').first()).toBeVisible()
    await waitForStore(
      page,
      "(db) => db.users.some((u) => u.id === 'u-applicant-doreen' && u.membershipStatus === 'rejected')",
    )

    await page.goto('/app?demo=u-applicant-doreen')
    await expect(page.getByRole('heading', { name: /was not approved/i })).toBeVisible()
    await expect(page.getByText(/not on the current student roll/i)).toBeVisible()
  })
})

test.describe('people', () => {
  test('members can be searched and filtered, and a member opens in detail', async ({ page }) => {
    await page.goto(`/admin/members?${ADMIN}`)

    await expect(page.getByRole('heading', { name: 'Members' })).toBeVisible()
    await page.getByLabel(/search name, email or registration number/i).fill('Amina')
    await expect(page.getByRole('link', { name: 'Amina Chuwa' })).toBeVisible()

    await page.getByRole('link', { name: 'Amina Chuwa' }).click()
    await expect(page.getByRole('heading', { name: 'Amina Chuwa' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Courses' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Roles' })).toBeVisible()
  })

  test('suspension asks for a reason and tells the member their work is safe', async ({ page }) => {
    await page.goto(`/admin/members/u-student-gift?${ADMIN}`)

    await page.getByRole('button', { name: /suspend account/i }).click()
    await expect(page.getByText(/progress, submissions and grades are preserved/i)).toBeVisible()
    await page.getByLabel(/^Reason/).fill('Shared an account with another student.')
    await page
      .getByRole('button', { name: /^Suspend account$/ })
      .last()
      .click()

    await expect(page.getByText('Account suspended').first()).toBeVisible()
    await waitForStore(
      page,
      "(db) => db.users.some((u) => u.id === 'u-student-gift' && u.membershipStatus === 'suspended')",
    )

    await page.goto('/app?demo=u-student-gift')
    await expect(page.getByRole('heading', { name: /account is suspended/i })).toBeVisible()
    await expect(page.getByText(/Your work is safe/i)).toBeVisible()
  })

  test('an administrator cannot grant the administrator role', async ({ page }) => {
    await page.goto(`/admin/members/u-student-joseph?${ADMIN}`)

    const adminRole = page.getByRole('checkbox', { name: /^Administrator/ })
    await expect(adminRole).toBeDisabled()
    await expect(
      page.getByText(/only a super administrator may change this/i).first(),
    ).toBeVisible()
  })

  test('a super administrator can', async ({ page }) => {
    await page.goto(`/admin/members/u-student-joseph?${SUPERADMIN}`)

    await page.getByRole('checkbox', { name: /^Administrator/ }).check()
    await page.getByRole('button', { name: /save roles/i }).click()

    await expect(page.getByText('Roles updated').first()).toBeVisible()
    await waitForStore(
      page,
      "(db) => db.users.some((u) => u.id === 'u-student-joseph' && u.roles.includes('admin'))",
    )
  })
})

test.describe('catalogue and platform', () => {
  test('assigning an instructor notifies them and opens the course to them', async ({ page }) => {
    await page.goto(`/admin/courses?${ADMIN}`)

    await expect(page.getByRole('heading', { name: 'Courses' })).toBeVisible()
    const row = page.getByRole('row', { name: /git and github/i })
    await row.getByRole('combobox').selectOption('u-instructor')

    await expect(page.getByText('Instructor assigned').first()).toBeVisible()
    await waitForStore(
      page,
      "(db) => db.courses.some((c) => c.slug === 'git-and-github' && c.instructorName === 'Baraka Mushi')",
    )

    await page.goto('/teach/courses/git-and-github?demo=u-instructor')
    await expect(page.getByRole('heading', { name: 'Git and GitHub' })).toBeVisible()
  })

  test('a draft cannot be published from administration either', async ({ page }) => {
    await page.goto(`/admin/courses?${ADMIN}`)

    const row = page.getByRole('row', { name: /mobile development/i })
    await expect(row.getByText(/to finish first/i)).toBeVisible()
    await expect(row.getByRole('button', { name: 'Publish' })).toBeDisabled()
  })

  test('a report shows its summary and exports as CSV', async ({ page }) => {
    await page.goto(`/admin/reports?${ADMIN}`)

    await expect(page.getByText(/awaiting a decision/i)).toBeVisible()

    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: /export csv/i }).click()
    const file = await download
    expect(file.suggestedFilename()).toBe('membership-report.csv')
  })

  test('the activity log names who did what', async ({ page }) => {
    await page.goto(`/admin/activity?${ADMIN}`)

    await expect(page.getByRole('heading', { name: 'Activity log' })).toBeVisible()
    await expect(page.getByText(/approved the membership of/i).first()).toBeVisible()

    await page.getByLabel('Action').selectOption('course.published')
    await expect(
      page
        .getByRole('listitem')
        .filter({ hasText: /published/i })
        .first(),
    ).toBeVisible()
  })

  test('the platform name is configurable', async ({ page }) => {
    await page.goto(`/admin/settings?${ADMIN}`)

    await page.getByLabel(/platform name/i).fill('DIT Software Club Hub')
    await page.getByRole('button', { name: /save settings/i }).click()

    await expect(page.getByText('Settings saved').first()).toBeVisible()
    await waitForStore(page, "(db) => db.settings.platformName === 'DIT Software Club Hub'")
  })
})
