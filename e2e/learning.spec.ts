import { expect, test } from '@playwright/test'

/**
 * Journey J2 — enrol, study a lesson, leave, and resume from the right place.
 * Journey J7 — a completion propagates to every surface that shows progress.
 */

const STUDENT = 'demo=u-student-active'

test.describe('journey J2 — learning', () => {
  test('enrol in a course and open its first item', async ({ page }) => {
    await page.goto(`/app/catalogue/python-programming?${STUDENT}`)

    await expect(page.getByRole('heading', { name: 'Python Programming' })).toBeVisible()
    await page.getByRole('button', { name: /enrol in this course/i }).click()

    await expect(page.getByText(/enrolled in python programming/i).first()).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Your progress' })).toBeVisible()
  })

  test('read a lesson, complete it, and see the curriculum update', async ({ page }) => {
    await page.goto(`/learn/javascript-programming/lesson/i-js-8?${STUDENT}`)

    await expect(page.getByRole('heading', { name: 'Promises', exact: true })).toBeVisible()
    await expect(page.getByText('7 of 15 items').first()).toBeVisible()

    await page.getByRole('button', { name: 'Mark as complete' }).click()

    await expect(page.getByRole('button', { name: /marked complete/i })).toBeVisible()
    await expect(page.getByText('8 of 15 items').first()).toBeVisible()
  })

  test('leaving and returning resumes at the right item (FR-409)', async ({ page }) => {
    await page.goto(`/learn/javascript-programming/lesson/i-js-9?${STUDENT}`)
    await expect(page.getByRole('heading', { name: 'async and await' })).toBeVisible()

    // Leave the workspace entirely.
    await page.goto('/app')
    await expect(page.getByText(/continue learning/i)).toBeVisible()

    // The resume card points back into the course the member was last in.
    const resume = page.getByRole('link', { name: /resume/i })
    await expect(resume).toBeVisible()
    await resume.click()

    await expect(page).toHaveURL(/\/learn\/javascript-programming\//)
  })

  test('copying a code sample confirms that it worked', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto(`/learn/javascript-programming/lesson/i-js-8?${STUDENT}`)

    await page.getByRole('button', { name: 'Copy code to clipboard' }).first().click()
    await expect(page.getByText('Code copied to clipboard')).toBeAttached()
  })

  test('notes persist across a reload (FR-412)', async ({ page }) => {
    await page.goto(`/learn/javascript-programming/lesson/i-js-8?${STUDENT}`)
    await expect(page.getByRole('heading', { name: 'Promises', exact: true })).toBeVisible()

    await page.getByLabel('My notes').fill('A promise settles once and never changes.')
    await expect(page.getByText(/^Saved/)).toBeVisible()

    await page.reload()
    await expect(page.getByLabel('My notes')).toHaveValue(
      'A promise settles once and never changes.',
    )
  })

  test('a bookmark shows in the curriculum (FR-411)', async ({ page }) => {
    await page.goto(`/learn/javascript-programming/lesson/i-js-8?${STUDENT}`)

    await page.getByRole('button', { name: 'Bookmark this item' }).click()
    await expect(page.getByRole('button', { name: 'Remove bookmark' })).toBeVisible()
    await expect(page.getByLabel('Bookmarked').first()).toBeVisible()
  })
})

test.describe('journey J7 — progress propagation', () => {
  test('one completion changes the course page, My Courses and the dashboard', async ({ page }) => {
    await page.goto(`/app/courses/javascript-programming?${STUDENT}`)
    await expect(page.getByText('7 of 15 items').first()).toBeVisible()

    await page.goto(`/learn/javascript-programming/lesson/i-js-8?${STUDENT}`)
    await page.getByRole('button', { name: 'Mark as complete' }).click()
    await expect(page.getByRole('button', { name: /marked complete/i })).toBeVisible()

    await page.goto('/app/courses/javascript-programming')
    await expect(page.getByText('8 of 15 items').first()).toBeVisible()

    await page.goto('/app/courses')
    await expect(page.getByText('8 of 15 items').first()).toBeVisible()

    await page.goto('/app')
    await expect(page.getByText('8 of 15 items').first()).toBeVisible()
  })
})

test.describe('prerequisites and locking', () => {
  test('a course with an unmet prerequisite cannot be enrolled in (BR-021)', async ({ page }) => {
    await page.goto(`/app/catalogue/react-development?${STUDENT}`)

    await expect(page.getByText(/cannot enrol yet/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /enrol in this course/i })).toBeDisabled()
  })

  test('a locked module explains what would unlock it (FR-304)', async ({ page }) => {
    await page.goto(`/app/courses/javascript-programming?${STUDENT}`)

    await expect(page.getByText(/to unlock this module/i).first()).toBeVisible()
  })

  test('the path roadmap marks stages and locks the final project', async ({ page }) => {
    await page.goto(`/app/paths/software-development?${STUDENT}`)

    await expect(page.getByRole('heading', { name: 'Software Development' })).toBeVisible()
    await expect(
      page.getByText(/available once every course in this path is complete/i),
    ).toBeVisible()
  })
})

test.describe('mobile learning (journey J9)', () => {
  test('a lesson is readable and completable at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 })
    await page.goto(`/learn/javascript-programming/lesson/i-js-8?${STUDENT}`)

    await expect(page.getByRole('heading', { name: 'Promises', exact: true })).toBeVisible()

    // The curriculum is a drawer at this width.
    await page.getByRole('button', { name: 'Curriculum' }).click()
    await expect(page.getByRole('dialog', { name: 'Course curriculum' })).toBeVisible()
    await page.getByRole('button', { name: 'Close' }).click()

    await page.getByRole('button', { name: 'Mark as complete' }).click()
    await expect(page.getByRole('button', { name: /marked complete/i })).toBeVisible()

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1)
  })
})
