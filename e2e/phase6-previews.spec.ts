import { test, type Page } from '@playwright/test'

/** Captures the Phase 6 screens for review. */
const ADMIN = 'demo=u-admin'

const screens = [
  { name: 'admin-dashboard', path: `/admin?${ADMIN}`, wait: /^Administration$/ },
  { name: 'admin-membership', path: `/admin/membership?${ADMIN}`, wait: /membership requests/i },
  { name: 'admin-members', path: `/admin/members?${ADMIN}`, wait: /^Members$/ },
  {
    name: 'admin-member-detail',
    path: `/admin/members/u-student-amina?${ADMIN}`,
    wait: /amina chuwa/i,
  },
  { name: 'admin-instructors', path: `/admin/instructors?${ADMIN}`, wait: /^Instructors$/ },
  { name: 'admin-courses', path: `/admin/courses?${ADMIN}`, wait: /^Courses$/ },
  { name: 'admin-paths', path: `/admin/paths?${ADMIN}`, wait: /learning paths/i },
  { name: 'admin-announcements', path: `/admin/announcements?${ADMIN}`, wait: /^Announcements$/ },
  { name: 'admin-reports', path: `/admin/reports?${ADMIN}`, wait: /^Reports$/ },
  { name: 'admin-analytics', path: `/admin/analytics?${ADMIN}`, wait: /platform analytics/i },
  { name: 'admin-activity', path: `/admin/activity?${ADMIN}`, wait: /activity log/i },
  { name: 'admin-settings', path: `/admin/settings?${ADMIN}`, wait: /platform settings/i },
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
