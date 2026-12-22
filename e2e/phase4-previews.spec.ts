import { test, type Page } from '@playwright/test'

/** Captures the Phase 4 screens for review. */
const STUDENT = 'demo=u-student-active'

const screens = [
  {
    name: 'quiz-instructions',
    path: `/learn/javascript-programming/quiz/i-js-12?${STUDENT}`,
    wait: /module 3 quiz/i,
  },
  {
    name: 'assignment',
    path: `/learn/html-css-fundamentals/assignment/i-html-10?${STUDENT}`,
    wait: /responsive personal portfolio/i,
  },
  {
    name: 'lab',
    path: `/learn/javascript-programming/lab/i-js-11?${STUDENT}`,
    wait: /lab 3/i,
  },
  { name: 'challenges', path: `/app/challenges?${STUDENT}`, wait: /coding challenges/i },
  {
    name: 'challenge-detail',
    path: `/app/challenges/accessible-modal-dialog?${STUDENT}`,
    wait: /accessible modal dialog/i,
  },
  { name: 'progress-analytics', path: `/app/progress?${STUDENT}`, wait: /my progress/i },
  { name: 'notifications', path: `/app/notifications?${STUDENT}`, wait: /notifications/i },
]

async function capture(
  page: Page,
  screen: (typeof screens)[number],
  label: string,
  width: number,
) {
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

test('preview: quiz attempt in progress', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(`/learn/javascript-programming/quiz/i-js-12?${STUDENT}`)
  await page.getByRole('button', { name: /start the quiz/i }).click()
  await page.getByText(/question 1 of 7/i).waitFor()
  await page.getByLabel(/never changes again/i).check()
  await page.getByRole('button', { name: /^question 5:/i }).click()
  await page.waitForLoadState('networkidle')
  await page.screenshot({
    path: 'docs/previews/quiz-attempt-desktop-light.png',
    fullPage: true,
    animations: 'disabled',
  })
})

test('preview: quiz result', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(`/learn/javascript-programming/quiz/i-js-3/result/at-js-1?${STUDENT}`)
  await page.getByRole('heading', { name: /module 1 quiz/i }).waitFor()
  await page.waitForLoadState('networkidle')
  await page.screenshot({
    path: 'docs/previews/quiz-result-desktop-light.png',
    fullPage: true,
    animations: 'disabled',
  })
})
