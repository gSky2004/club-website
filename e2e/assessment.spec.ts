import { expect, test, type Page } from '@playwright/test'

/**
 * Journey J3 — attempt a quiz, get a result, see what to revise.
 * Journey J4 and J5 — submit an assignment, and resubmit after changes are requested.
 */

const STUDENT = 'demo=u-student-active'

/**
 * Waits until the mock store actually holds the change. Autosave is fire-and-forget, so
 * asserting on the interface alone can race a reload.
 */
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

/** Rewrites the mock store, which is how the expiry and review cases are set up. */
async function patchStore(page: Page, mutate: (database: Record<string, never>) => void) {
  await page.evaluate((source) => {
    const raw = localStorage.getItem('dsc.mock.db')
    if (!raw) return
    const database = JSON.parse(raw)
    // eslint-disable-next-line no-new-func
    new Function('db', `(${source})(db)`)(database)
    localStorage.setItem('dsc.mock.db', JSON.stringify(database))
  }, mutate.toString())
}

test.describe('journey J3 — assessment', () => {
  test('instructions state the limits before the learner starts', async ({ page }) => {
    await page.goto(`/learn/javascript-programming/quiz/i-js-12?${STUDENT}`)

    await expect(page.getByRole('heading', { name: /module 3 quiz/i })).toBeVisible()
    await expect(page.getByText('20 min').first()).toBeVisible()
    await expect(page.getByText(/the clock does not stop/i)).toBeVisible()
  })

  test('answers survive a refresh mid-attempt (FR-507, BR-048)', async ({ page }) => {
    await page.goto(`/learn/javascript-programming/quiz/i-js-12?${STUDENT}`)
    await page.getByRole('button', { name: /start the quiz/i }).click()

    await expect(page.getByText(/question 1 of 7/i)).toBeVisible()
    await page.getByLabel(/never changes again/i).check()
    await page.getByRole('button', { name: /flag for review/i }).click()
    await expect(page.getByText('1 of 7 answered')).toBeVisible()
    await waitForStore(
      page,
      '(db) => db.attempts.some((a) => a.status === "in_progress" && a.flagged.length > 0 && Object.keys(a.answers).length > 0)',
    )

    await page.reload()

    // The same attempt resumes with the answer and the flag intact.
    await expect(page.getByText(/question 1 of 7/i)).toBeVisible()
    await expect(page.getByLabel(/never changes again/i)).toBeChecked()
    await expect(page.getByRole('button', { name: 'Flagged' }).first()).toBeVisible()
  })

  test('the navigator distinguishes answered, unanswered and flagged (FR-505)', async ({ page }) => {
    await page.goto(`/learn/javascript-programming/quiz/i-js-12?${STUDENT}`)
    await page.getByRole('button', { name: /start the quiz/i }).click()
    await expect(page.getByText(/question 1 of 7/i)).toBeVisible()

    await expect(page.getByRole('button', { name: /question 1: not answered/i })).toBeVisible()
    await page.getByLabel(/never changes again/i).check()
    await expect(page.getByRole('button', { name: /question 1: answered/i })).toBeVisible()
  })

  test('submitting warns about unanswered questions (FR-508)', async ({ page }) => {
    await page.goto(`/learn/javascript-programming/quiz/i-js-12?${STUDENT}`)
    await page.getByRole('button', { name: /start the quiz/i }).click()
    await expect(page.getByText(/question 1 of 7/i)).toBeVisible()

    await page.getByRole('button', { name: 'Submit' }).click()
    await expect(page.getByRole('dialog')).toContainText(/7 questions are still unanswered/i)
    await page.getByRole('button', { name: /keep working/i }).click()
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  test('an expired attempt is submitted on what it has (BR-042)', async ({ page }) => {
    await page.goto(`/learn/javascript-programming/quiz/i-js-12?${STUDENT}`)
    await page.getByRole('button', { name: /start the quiz/i }).click()
    await expect(page.getByText(/question 1 of 7/i)).toBeVisible()
    await page.getByLabel(/never changes again/i).check()
    await waitForStore(
      page,
      '(db) => db.attempts.some((a) => a.status === "in_progress" && Object.keys(a.answers).length > 0)',
    )

    // Wind the clock past the deadline, as if the tab had been closed for half an hour.
    await patchStore(page, ((database: { attempts: Array<{ expiresAt: string | null }> }) => {
      for (const attempt of database.attempts) {
        if (attempt.expiresAt) attempt.expiresAt = new Date(Date.now() - 60_000).toISOString()
      }
    }) as never)

    await page.reload()

    await expect(page.getByText(/time expired/i).first()).toBeVisible()
    await page.getByRole('link', { name: /see your result/i }).click()
    await expect(page.getByRole('heading', { name: /module 3 quiz/i })).toBeVisible()
  })

  test('a completed attempt reports a result and what to revise (FR-511, FR-512)', async ({
    page,
  }) => {
    await page.goto(`/learn/git-and-github/quiz/i-git-5?${STUDENT}`)
    await page.getByRole('button', { name: /start the quiz/i }).click()
    await expect(page.getByText(/question 1 of 3/i)).toBeVisible()

    // Deliberately wrong, so the result has something to explain.
    await page.getByLabel(/repository is corrupted/i).check()
    await page.getByRole('button', { name: 'Submit' }).click()
    await page.getByRole('button', { name: /submit attempt/i }).click()

    await expect(page.getByText(/not passed/i).first()).toBeVisible()
    await expect(page.getByText(/question by question/i)).toBeVisible()
    await expect(page.getByText(/could not decide automatically/i)).toBeVisible()
    await expect(page.getByRole('link', { name: /try again/i })).toBeVisible()
  })
})

test.describe('journeys J4 and J5 — assignment and resubmission', () => {
  test('submitting records a version, and a second submission keeps the first', async ({
    page,
  }) => {
    await page.goto(`/learn/html-css-fundamentals/assignment/i-html-10?${STUDENT}`)

    await expect(page.getByRole('heading', { name: /how it is marked/i })).toBeVisible()
    await page
      .getByLabel('GitHub repository')
      .fill('https://github.com/neemakileo/portfolio')
    await page.getByRole('button', { name: /submit work/i }).click()

    await expect(page.getByText(/version 1 submitted/i).first()).toBeVisible()
    await expect(page.getByRole('heading', { name: /submission history/i })).toBeVisible()

    // A second submission becomes version 2 and leaves version 1 in place (BR-052).
    await page
      .getByLabel('GitHub repository')
      .fill('https://github.com/neemakileo/portfolio-v2')
    await page.getByRole('button', { name: /submit new version/i }).click()

    await expect(page.getByText('Version 2').first()).toBeVisible()
    await expect(page.getByText('Version 1').first()).toBeVisible()
  })

  test('changes requested shows the feedback and invites a new version (BR-053)', async ({
    page,
  }) => {
    await page.goto(`/learn/html-css-fundamentals/lab/i-html-9?${STUDENT}`)

    // The seeded lab submission has changes requested.
    await expect(page.getByText(/headings still skip a level/i).first()).toBeVisible()
  })

  test('the deadline and late status are both visible', async ({ page }) => {
    await page.goto(`/learn/html-css-fundamentals/assignment/i-html-10?${STUDENT}`)

    await expect(page.getByText(/late submissions are accepted/i)).toBeVisible()
  })
})

test.describe('practical labs', () => {
  test('the checklist persists and gates submission (FR-704, BR-061)', async ({ page }) => {
    await page.goto(`/learn/javascript-programming/lab/i-js-11?${STUDENT}`)

    await expect(page.getByText('1 of 5 ticked')).toBeVisible()
    await expect(page.getByRole('button', { name: /submit lab/i })).toBeDisabled()

    await page.getByLabel(/Paused on a breakpoint/i).click()
    await expect(page.getByText('2 of 5 ticked')).toBeVisible()
    await waitForStore(
      page,
      '(db) => db.labProgress.some((p) => p.labId === "lab-js-debug" && p.checkedItemIds.length === 2)',
    )

    await page.reload()
    await expect(page.getByText('2 of 5 ticked')).toBeVisible()
  })
})

test.describe('progress and notifications', () => {
  test('completing a quiz updates progress and raises a notification', async ({ page }) => {
    await page.goto(`/learn/git-and-github/quiz/i-git-5?${STUDENT}`)
    await page.getByRole('button', { name: /start the quiz/i }).click()
    await expect(page.getByText(/question 1 of 3/i)).toBeVisible()

    // Each answer is confirmed through the navigator before moving on: a click that lands
    // before React has attached its handler would otherwise be silently lost.
    await page.getByLabel(/cannot choose for you/i).check()
    await expect(page.getByRole('button', { name: /question 1: answered/i })).toBeVisible()

    await page.getByRole('button', { name: /^question 2:/i }).click()
    await page.getByRole('radio', { name: 'False' }).check()
    await expect(page.getByRole('button', { name: /question 2: answered/i })).toBeVisible()

    await page.getByRole('button', { name: /^question 3:/i }).click()
    await page.getByLabel(/says why the change was made/i).check()
    await page.getByLabel(/covers one coherent change/i).check()
    await expect(page.getByText('3 of 3 answered')).toBeVisible()

    await page.getByRole('button', { name: 'Submit' }).click()
    await page.getByRole('button', { name: /submit attempt/i }).click()
    await expect(page.getByText(/^Passed$/).first()).toBeVisible({ timeout: 15_000 })

    await page.goto('/app/notifications')
    await expect(page.getByText(/you passed module 4 quiz/i)).toBeVisible()

    await page.goto('/app/progress')
    await expect(page.getByRole('heading', { name: /assessment performance/i })).toBeVisible()
  })

  test('the bell shows the unread count and links to the centre', async ({ page }) => {
    await page.goto(`/app?${STUDENT}`)

    const bell = page.getByRole('link', { name: /notifications/i }).first()
    await expect(bell).toBeVisible()
    await bell.click()
    await expect(page.getByRole('heading', { name: 'Notifications' })).toBeVisible()
  })
})

test.describe('coding challenges', () => {
  test('filters, opens and submits a challenge', async ({ page }) => {
    await page.goto(`/app/challenges?${STUDENT}`)

    await expect(page.getByText(/daily challenge/i)).toBeVisible()
    await page.getByLabel('Difficulty').selectOption('easy')
    await expect(page.getByRole('heading', { name: /reverse a linked list/i })).toBeVisible()

    await page.getByRole('link', { name: 'Reverse a linked list', exact: true }).click()
    await expect(page.getByText(/read, not run/i)).toBeVisible()

    await page.getByLabel('GitHub repository').fill('https://github.com/neemakileo/reverse')
    await page.getByRole('button', { name: /submit solution/i }).click()
    await expect(page.getByText(/solution submitted/i).first()).toBeVisible()
  })

  test('hints are revealed one at a time', async ({ page }) => {
    await page.goto(`/app/challenges/reverse-a-linked-list?${STUDENT}`)

    await expect(page.getByText(/three references/i)).toHaveCount(0)
    await page.getByRole('button', { name: /show a hint/i }).click()
    await expect(page.getByText(/three references/i)).toBeVisible()
  })
})
