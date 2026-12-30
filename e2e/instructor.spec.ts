import { expect, test, type Page } from '@playwright/test'

/**
 * Journey J4 and J5 from the instructor's side, and journey J6 — authoring and publishing.
 * Scenarios 4, 5 and 6 of §16 of the brief.
 */

const INSTRUCTOR = 'demo=u-instructor'
const STUDENT_GIFT = 'demo=u-student-gift'
const STUDENT_AMINA = 'demo=u-student-amina'

/** Waits until the mock store holds the change, so an assertion cannot race a write. */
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

test.describe('scenario 4 — an instructor marks submitted work', () => {
  test('the queue leads to the work, and the mark reaches the student', async ({ page }) => {
    await page.goto(`/teach/review?${INSTRUCTOR}`)

    await expect(page.getByRole('heading', { name: 'Review queue' })).toBeVisible()
    const row = page.getByRole('link', { name: /create a student registration form/i }).first()
    await expect(row).toBeVisible()
    await row.click()

    // The brief, the requirements and the student's work are all on one screen.
    await expect(
      page.getByRole('heading', { name: /create a student registration form/i }),
    ).toBeVisible()
    await expect(page.getByText('Gift Shayo')).toBeVisible()
    await expect(page.getByRole('link', { name: /github.com\/giftshayo/i }).first()).toBeVisible()

    // Fill the rubric the author wrote.
    const criteria = page.getByLabel(/%\)$/)
    const count = await criteria.count()
    expect(count).toBeGreaterThan(0)
    for (let index = 0; index < count; index += 1) {
      await criteria.nth(index).fill('80')
    }

    await page
      .getByLabel(/feedback for the student/i)
      .fill(
        'Validation runs in the right places and the error summary is announced. Label the fieldset next time.',
      )
    await page.getByRole('button', { name: /return the mark/i }).click()

    await expect(page.getByText(/this version is closed/i)).toBeVisible()
    await waitForStore(
      page,
      "(db) => db.assignmentSubmissions.some((s) => s.id === 'sub-gift-form-1' && s.status === 'graded' && s.score === 80)",
    )

    // The student sees the mark and the words behind it.
    await page.goto(`/learn/javascript-programming/assignment/i-js-14?${STUDENT_GIFT}`)
    await expect(page.getByText(/label the fieldset next time/i).first()).toBeVisible()
    await expect(page.getByText(/80/).first()).toBeVisible()
  })
})

test.describe('scenario 5 — changes requested, then resubmission', () => {
  test('the first version stays readable after the student submits a second', async ({ page }) => {
    // Amina's version 2 is waiting; version 1 already carries feedback.
    await page.goto(`/teach/review/submission/sub-amina-portfolio-2?${INSTRUCTOR}`)

    await expect(
      page.getByRole('heading', { name: /responsive personal portfolio/i }),
    ).toBeVisible()
    await expect(page.getByText('Version 2')).toBeVisible()

    // The earlier version is on the page, unchanged, with the feedback that produced it.
    await expect(page.getByRole('heading', { name: /earlier versions/i })).toBeVisible()
    await expect(page.getByText(/the layout breaks below 360px/i)).toBeVisible()

    await page.getByLabel(/decision/i).selectOption('changes_requested')
    await page
      .getByLabel(/feedback for the student/i)
      .fill('Better. The hero image still overflows at 360px — fix that and send it again.')
    await page.getByRole('button', { name: /request changes/i }).click()

    await waitForStore(
      page,
      "(db) => db.assignmentSubmissions.some((s) => s.id === 'sub-amina-portfolio-2' && s.status === 'changes_requested')",
    )

    // The student can submit again, and both versions remain.
    await page.goto(`/learn/html-css-fundamentals/assignment/i-html-10?${STUDENT_AMINA}`)
    await expect(page.getByText(/the hero image still overflows/i).first()).toBeVisible()
    await expect(page.getByRole('heading', { name: /submission history/i })).toBeVisible()
    await expect(page.getByText(/version 1/i).first()).toBeVisible()
  })
})

test.describe('scenario 6 — authoring and publishing a course', () => {
  test('a draft cannot be published until its curriculum is finished', async ({ page }) => {
    await page.goto(`/teach/courses?${INSTRUCTOR}`)
    await expect(page.getByRole('heading', { name: 'My courses' })).toBeVisible()

    // The seeded draft is visible to the instructor and marked as a draft.
    const draft = page.getByRole('link', { name: /^Build$/ }).first()
    await expect(draft).toBeVisible()

    await page.goto(`/teach/courses/mobile-development-with-react-native?${INSTRUCTOR}`)
    await expect(page.getByText(/things to finish before publishing/i)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Publish' })).toBeDisabled()
  })

  test('a new course goes from empty draft to a course students can find', async ({ page }) => {
    await page.goto(`/teach/courses?${INSTRUCTOR}`)

    await page.getByRole('button', { name: /new course/i }).click()
    await page.getByLabel(/course title/i).fill('Playwright for Beginners')
    await page.getByRole('button', { name: /create draft/i }).click()

    await expect(page.getByRole('heading', { name: 'Playwright for Beginners' })).toBeVisible()
    await expect(page.getByText(/things to finish before publishing/i)).toBeVisible()

    // Course details.
    await page.getByLabel('Summary').fill('Write a browser test that fails for the right reason.')
    await page.getByLabel(/learning objectives/i).fill('Write a test\nRead a trace')
    await page.getByRole('button', { name: /save details/i }).click()
    await expect(page.getByText('Details saved').first()).toBeVisible()

    // A module, then an item inside it.
    await page.getByRole('button', { name: /add module/i }).click()
    await page.getByLabel(/module title/i).fill('Getting started')
    await page
      .getByRole('button', { name: /^Add module$/ })
      .last()
      .click()
    await expect(page.getByRole('heading', { name: /1\. Getting started/ })).toBeVisible()

    await page.getByRole('button', { name: /add item/i }).click()
    const itemDialog = page.getByRole('dialog')
    await itemDialog.getByLabel(/^Title/).fill('Your first browser test')
    await page
      .getByRole('button', { name: /^Add item$/ })
      .last()
      .click()
    await expect(page.getByText('Needs content')).toBeVisible()

    // Write the lesson.
    await page.getByRole('link', { name: 'Your first browser test' }).click()
    await expect(page.getByRole('heading', { name: 'Your first browser test' })).toBeVisible()
    await page.getByLabel('Summary').fill('A test is a sentence about behaviour.')
    await page.getByRole('button', { name: /add block/i }).click()
    await page.getByLabel('Text').fill('Start from the behaviour you want to keep working.')
    await page.getByRole('button', { name: /save lesson/i }).click()
    await expect(page.getByText('Lesson saved').first()).toBeVisible()

    // Back to the builder: the checklist is clear and publishing is allowed.
    // The way out of an editor is a button, because it asks first when there is unsaved work.
    await page.getByRole('button', { name: 'Playwright for Beginners' }).click()
    await expect(page.getByText(/ready to publish/i)).toBeVisible()
    await page.getByRole('button', { name: 'Publish' }).click()
    await expect(page.getByText('Course published').first()).toBeVisible()

    await waitForStore(
      page,
      "(db) => db.courses.some((c) => c.title === 'Playwright for Beginners' && c.status === 'published')",
    )

    // A student finds it in the catalogue.
    await page.goto(`/app/catalogue?${STUDENT_GIFT}`)
    await page.getByLabel('Search courses').fill('Playwright')
    await expect(page.getByText('Playwright for Beginners').first()).toBeVisible()
  })
})

test.describe('marking written answers', () => {
  test('a human mark settles the score the student saw as provisional', async ({ page }) => {
    await page.goto(`/teach/review/attempt/at-amina-js-1?${INSTRUCTOR}`)

    await expect(page.getByRole('heading', { name: /module 1 quiz/i })).toBeVisible()
    await expect(page.getByText(/not settled/i)).toBeVisible()
    // The model answer sits beside the student's own words.
    await expect(page.getByText(/model answer/i).first()).toBeVisible()

    await page.getByLabel(/marks awarded, out of 4/i).fill('3')
    await page
      .getByLabel(/feedback for the student/i)
      .fill('A clear explanation. Name a concrete use next time.')
    await page.getByRole('button', { name: /save marks/i }).click()

    await expect(page.getByText(/every answer has been marked/i)).toBeVisible()
    await waitForStore(
      page,
      "(db) => db.attempts.some((a) => a.id === 'at-amina-js-1' && a.pendingReviewCount === 0)",
    )

    // The student's result is now final, with the marker's note on the question.
    await page.goto(
      `/learn/javascript-programming/quiz/i-js-3/result/at-amina-js-1?${STUDENT_AMINA}`,
    )
    await expect(page.getByText(/marked by baraka mushi/i)).toBeVisible()
    await expect(page.getByText(/name a concrete use next time/i)).toBeVisible()
    await expect(page.getByText(/this score is provisional/i)).toHaveCount(0)
  })
})

test.describe('monitoring and announcements', () => {
  test('the students table names who needs help and why', async ({ page }) => {
    await page.goto(`/teach/students?${INSTRUCTOR}`)

    await expect(page.getByRole('heading', { name: 'Students' })).toBeVisible()
    await expect(page.getByText(/no recorded activity in three weeks/i).first()).toBeVisible()
    await expect(page.getByText(/has not yet passed a mandatory assessment/i).first()).toBeVisible()
  })

  test('an announcement reaches the class', async ({ page }) => {
    await page.goto(`/teach/announcements?${INSTRUCTOR}`)

    const compose = page.getByRole('button', { name: /new announcement/i })
    await expect(compose).toBeEnabled()
    await compose.click()
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel(/^Title/).fill('Clinic moved to Thursday')
    await dialog
      .getByLabel('Message')
      .fill('The code review clinic is now Thursday, 17:00, Block C.')
    await page.getByRole('button', { name: /^Post$/ }).click()

    await expect(page.getByText('Announcement posted').first()).toBeVisible()
    await waitForStore(
      page,
      "(db) => db.notifications.some((n) => n.kind === 'announcement' && n.title === 'Clinic moved to Thursday')",
    )
  })
})
