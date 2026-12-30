import { test, type Page } from '@playwright/test'

/** Captures the Phase 5 screens for review. */
const INSTRUCTOR = 'demo=u-instructor'

const screens = [
  { name: 'teaching-dashboard', path: `/teach?${INSTRUCTOR}`, wait: /^Teaching, / },
  { name: 'teaching-courses', path: `/teach/courses?${INSTRUCTOR}`, wait: /my courses/i },
  {
    name: 'course-builder',
    path: `/teach/courses/javascript-programming?${INSTRUCTOR}`,
    wait: /javascript programming/i,
  },
  {
    name: 'quiz-builder',
    path: `/teach/courses/javascript-programming/quizzes/i-js-12?${INSTRUCTOR}`,
    wait: /module 3 quiz/i,
  },
  {
    name: 'assignment-builder',
    path: `/teach/courses/javascript-programming/assignments/i-js-14?${INSTRUCTOR}`,
    wait: /student registration form/i,
  },
  {
    name: 'lesson-editor',
    path: `/teach/courses/javascript-programming/lessons/i-js-8?${INSTRUCTOR}`,
    wait: /^Promises$/,
  },
  { name: 'review-queue', path: `/teach/review?${INSTRUCTOR}`, wait: /review queue/i },
  {
    name: 'grade-submission',
    path: `/teach/review/submission/sub-gift-form-1?${INSTRUCTOR}`,
    wait: /student registration form/i,
  },
  {
    name: 'mark-attempt',
    path: `/teach/review/attempt/at-amina-js-1?${INSTRUCTOR}`,
    wait: /module 1 quiz/i,
  },
  { name: 'question-bank', path: `/teach/questions?${INSTRUCTOR}`, wait: /question bank/i },
  { name: 'teaching-students', path: `/teach/students?${INSTRUCTOR}`, wait: /^Students$/ },
  {
    name: 'teaching-announcements',
    path: `/teach/announcements?${INSTRUCTOR}`,
    wait: /course announcements/i,
  },
  {
    name: 'challenge-builder',
    path: `/teach/challenges?${INSTRUCTOR}`,
    wait: /coding challenges/i,
  },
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
