import { expect, test, type Page } from '@playwright/test'

/**
 * NFR-001: every screen must work from 360px up with no horizontal page overflow.
 * NFR-009: both themes must render correctly on every screen.
 */

const screens = [
  { name: 'home', path: '/', heading: /Learn to build software/i },
  { name: 'student-dashboard', path: '/app?demo=u-student-active', heading: /Habari/i },
  {
    name: 'learning-workspace',
    path: '/learn/javascript-programming/lesson/i-js-8?demo=u-student-active',
    heading: /^Promises$/,
  },
  { name: 'instructor-dashboard', path: '/teach?demo=u-instructor', heading: /^Teaching, / },
  { name: 'admin-dashboard', path: '/admin?demo=u-admin', heading: /^Administration$/ },
]

const widths = [360, 390, 768, 1024, 1366, 1440]

async function setTheme(page: Page, theme: 'light' | 'dark') {
  await page.addInitScript(`localStorage.setItem('dsc.theme', '${theme}')`)
}

async function horizontalOverflow(page: Page) {
  return page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
}

for (const screen of screens) {
  test.describe(screen.name, () => {
    for (const width of widths) {
      test(`has no horizontal overflow at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await page.goto(screen.path)
        await expect(page.getByRole('heading', { name: screen.heading }).first()).toBeVisible()
        await page.waitForLoadState('networkidle')

        const { scrollWidth, clientWidth } = await horizontalOverflow(page)
        // One pixel of tolerance for sub-pixel rounding in the layout engine.
        expect(scrollWidth, `${screen.name} overflows at ${width}px`).toBeLessThanOrEqual(
          clientWidth + 1,
        )
      })
    }

    test('renders in the dark theme', async ({ page }) => {
      await setTheme(page, 'dark')
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(screen.path)
      await expect(page.getByRole('heading', { name: screen.heading }).first()).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    })
  })
}

test('skip link moves focus to the main content', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/app?demo=u-student-active')
  // Wait for the dashboard itself: pressing Tab mid-render would land on whatever
  // happened to be mounted first.
  await page
    .getByRole('heading', { name: /Habari/i })
    .first()
    .waitFor()
  await page.keyboard.press('Tab')
  const focused = page.locator(':focus')
  await expect(focused).toHaveText(/Skip to content/i)
})

test('mobile navigation drawer opens and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/app?demo=u-student-active')
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await expect(page.getByRole('dialog', { name: 'Navigation' })).toBeVisible()
  await page.getByRole('button', { name: 'Close' }).click()
  await expect(page.getByRole('dialog', { name: 'Navigation' })).toBeHidden()
})

test('theme toggle switches the document theme', async ({ page }) => {
  await setTheme(page, 'light')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/app?demo=u-student-active')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Switch to dark theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('bulk approval asks for confirmation before acting', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  // The queue moved off the dashboard and onto its own screen in Phase 6.
  await page.goto('/admin/membership?demo=u-admin')
  await page.getByLabel('Select all requests').check()
  await page.getByRole('button', { name: 'Approve selected' }).click()
  await expect(page.getByRole('dialog')).toContainText(/Approve \d+ membership requests\?/)
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
})
