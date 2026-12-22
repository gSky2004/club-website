# Primary User Journeys

Each journey corresponds to a critical end-to-end acceptance scenario and will be covered
by a Playwright test in Phase 9 (see `docs/testing.md`).

---

## J1 — Membership: registration to access _(Scenario 1)_

**Actors:** Applicant, Administrator

1. Guest opens the home page and selects **Join the club**.
2. Guest completes registration; client-side validation resolves any errors.
3. On submit the account is created with `membershipStatus = pending`, and the applicant
   lands on the pending-approval page.
4. Applicant attempting `/app` is redirected back to the pending page.
5. Administrator opens the membership queue, reviews the applicant, selects **Approve**,
   and confirms.
6. Applicant's status becomes `active`; an approval notification is created.
7. Applicant signs in, is routed through onboarding (interests → skill level → path),
   and reaches the student dashboard.

**Exits:** rejection with reason → rejected page, re-application allowed; suspension → suspended page.

---

## J2 — Learning: enrol, study, leave, resume _(Scenario 2)_

**Actor:** Student

1. Student opens the catalogue, filters to a category, opens a course.
2. Course detail shows curriculum, prerequisites and duration. Student selects **Enrol**.
3. Enrolment is created; the first lesson opens in the learning workspace.
4. Student reads the lesson, copies a code snippet, downloads a resource and selects
   **Mark complete**.
5. Curriculum, course progress and dashboard progress all update.
6. Student opens the next lesson, scrolls part way and closes the browser.
7. Returning later, the dashboard **Continue learning** card names that lesson; selecting it
   restores the lesson and scroll position.

**Failure path:** prerequisite unmet → enrolment blocked with the specific missing course named.

---

## J3 — Assessment: attempt, result, revision _(Scenario 3)_

**Actor:** Student

1. Student reaches a module quiz from the curriculum.
2. Instructions screen shows attempts remaining, time limit and passing score.
3. Student starts; answers save automatically as they work.
4. Student flags one question, refreshes the page deliberately, and finds answers, flags and
   the remaining timer restored.
5. Student submits; the confirmation dialog lists unanswered questions.
6. Results show score, pass/fail, per-question correctness with explanations, and any
   short-answer questions marked awaiting review.
7. Revision recommendations link to lessons covering the missed topics.
8. Attempt history records the attempt.

**Failure path:** timer expiry → automatic submission labelled time-expired.

---

## J4 — Assignment: publish, submit, grade, feedback _(Scenario 4)_

**Actors:** Instructor, Student

1. Instructor opens the assignment builder, defines requirements, rubric, deadline and
   accepted submission types, then publishes.
2. Students enrolled in the course receive a new-assignment notification.
3. Student opens the assignment, reads the rubric, submits a GitHub repository URL and a
   written summary. Status becomes `submitted`.
4. Submission appears in the instructor's review queue.
5. Instructor grades against the rubric, writes feedback and sets `graded`.
6. Student receives a graded notification, sees the grade, rubric breakdown and feedback,
   and the dashboard feedback card updates.

---

## J5 — Resubmission _(Scenario 5)_

**Actors:** Instructor, Student

1. Instructor reviews a submission and selects **Request changes** with comments.
2. Status becomes `changes_requested`; the student is notified.
3. Student opens the assignment, reads the comments against the rubric and submits version 2.
4. Version 1 and its feedback remain visible in submission history.
5. The new version re-enters the instructor's queue; grading version 2 does not erase version 1.

---

## J6 — Course publishing _(Scenario 6)_

**Actors:** Instructor, Student

1. Administrator assigns the instructor to a new course shell, or the instructor creates a draft.
2. Instructor adds modules, lessons, resources, a quiz and an assignment.
3. Instructor opens **Preview** and walks the student view; no progress is recorded.
4. Instructor selects **Publish**; validation reports any empty module or missing objective.
5. After fixes, publication succeeds and the course state becomes `published`.
6. The course appears in the student catalogue and is enrollable.

---

## J7 — Progress propagation _(Scenario 7)_

**Actor:** Student

1. Student completes a lesson, passes a quiz, completes a lab and has an assignment graded.
2. After each event, course progress recalculates from the weighting model.
3. The same figure appears identically on the course overview, My Courses, the dashboard and
   the progress analytics page.
4. Mandatory requirements remaining for certification are listed explicitly.

---

## J8 — Authorisation _(Scenario 8)_

**Actor:** Student

1. Student types an administrative URL directly.
2. The route guard blocks render before any administrative data is requested.
3. A "not authorised" view explains the restriction and offers a route back to the dashboard.
4. The attempt is recorded in the activity log for administrators.

---

## J9 — Mobile learning _(Scenario 9)_

**Actor:** Student on a 360px Android device

1. Student signs in; the sidebar is replaced by a bottom navigation bar and a drawer.
2. Student opens a course; the curriculum appears as a drawer over the content.
3. Student reads a lesson at full width, with code blocks scrolling horizontally inside their own container.
4. Student completes a quiz, using the question navigator in a sheet.
5. Student submits an assignment; the form stacks into a single column with 44px targets.
6. No screen produces horizontal page overflow.

---

## J10 — Failure recovery _(Scenario 10)_

**Actor:** Any authenticated user

1. A mock service is configured to fail (development failure simulation).
2. The affected surface shows an error state naming what failed, with a **Retry** action.
3. Form values, quiz answers and checklist state are preserved through the failure.
4. Retry succeeds and the interface recovers without a full reload.
5. An unexpected render error is caught by the error boundary, which offers recovery.
