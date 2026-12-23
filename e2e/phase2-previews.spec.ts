import { test, type Page } from '@playwright/test'

/** Captures the Phase 2 screens for review. */
const screens = [
  { name: 'register', path: '/register', wait: /Apply for membership/i },
  { name: 'course-catalogue', path: '/courses', wait: /Course catalogue/i },
  {
    name: 'course-detail',
    path: '/courses/javascript-programming',
    wait: /JavaScript Programming/i,
  },
  { name: 'learning-path', path: '/paths/software-development', wait: /Software Development/i },
  { name: 'membership-pending', path: '/app?demo=u-student-pending', wait: /being reviewed/i },
  { name: 'onboarding', path: '/app?demo=u-student-new', wait: /want to learn/i },
]

async function capture(page: Page, screen: (typeof screens)[number], label: string, width: number) {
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
