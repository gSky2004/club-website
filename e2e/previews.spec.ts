import { test, type Page } from '@playwright/test'

/**
 * Captures the desktop and mobile previews referenced in the phase report.
 * Run with: npx playwright test e2e/previews.spec.ts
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

async function capture(
  page: Page,
  screen: (typeof screens)[number],
  label: string,
  width: number,
  theme: 'light' | 'dark',
) {
  await page.addInitScript(`localStorage.setItem('dsc.theme', '${theme}')`)
  await page.setViewportSize({ width, height: 900 })
  await page.goto(screen.path)
  await page.getByRole('heading', { name: screen.heading }).first().waitFor()
  await page.waitForLoadState('networkidle')
  await page.screenshot({
    path: `docs/previews/${screen.name}-${label}.png`,
    fullPage: true,
    animations: 'disabled',
  })
}

for (const screen of screens) {
  test(`preview: ${screen.name} desktop light`, async ({ page }) => {
    await capture(page, screen, 'desktop-light', 1440, 'light')
  })

  test(`preview: ${screen.name} mobile light`, async ({ page }) => {
    await capture(page, screen, 'mobile-light', 390, 'light')
  })
}

test('preview: student dashboard desktop dark', async ({ page }) => {
  const screen = screens[1]!
  await capture(page, screen, 'desktop-dark', 1440, 'dark')
})

test('preview: learning workspace desktop dark', async ({ page }) => {
  const screen = screens[2]!
  await capture(page, screen, 'desktop-dark', 1440, 'dark')
})
