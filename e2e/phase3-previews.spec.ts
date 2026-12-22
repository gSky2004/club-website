import { test, type Page } from '@playwright/test'

/** Captures the Phase 3 screens for review. */
const screens = [
  { name: 'student-dashboard', path: '/app?demo=u-student-active', wait: /Habari/i },
  { name: 'my-courses', path: '/app/courses?demo=u-student-active', wait: /My courses/i },
  {
    name: 'course-overview',
    path: '/app/courses/javascript-programming?demo=u-student-active',
    wait: /JavaScript Programming/i,
  },
  {
    name: 'app-catalogue',
    path: '/app/catalogue?demo=u-student-active',
    wait: /Course catalogue/i,
  },
  {
    name: 'path-roadmap',
    path: '/app/paths/software-development?demo=u-student-active',
    wait: /Software Development/i,
  },
  {
    name: 'learning-workspace',
    path: '/learn/javascript-programming/lesson/i-js-8?demo=u-student-active',
    wait: /^Promises$/,
  },
]

async function capture(
  page: Page,
  screen: (typeof screens)[number],
  label: string,
  width: number,
  theme: 'light' | 'dark' = 'light',
) {
  await page.addInitScript(`localStorage.setItem('dsc.theme', '${theme}')`)
  await page.setViewportSize({ width, height: 900 })
  await page.goto(screen.path)
  await page.getByRole('heading', { name: screen.wait }).first().waitFor()
  await page.waitForLoadState('networkidle')
  await page.screenshot({
    path: `docs/previews/${screen.name}-${label}.png`,
    fullPage: true,
    animations: 'disabled',
  })
}

for (const screen of screens) {
  test(`preview: ${screen.name} desktop`, async ({ page }) => {
    await capture(page, screen, 'desktop-light', 1440)
  })
  test(`preview: ${screen.name} mobile`, async ({ page }) => {
    await capture(page, screen, 'mobile-light', 390)
  })
}

test('preview: learning workspace dark', async ({ page }) => {
  await capture(page, screens[5]!, 'desktop-dark', 1440, 'dark')
})

test('preview: student dashboard dark', async ({ page }) => {
  await capture(page, screens[0]!, 'desktop-dark', 1440, 'dark')
})
