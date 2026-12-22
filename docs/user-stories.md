# User Stories and Acceptance Criteria

Stories are grouped by actor. Each story carries the requirement ids it satisfies.
Acceptance criteria are written so they can be turned directly into tests.

---

## 1. Guest

### US-G1 — Understand what the club offers

**As a** prospective member, **I want** to see what the club teaches and how,
**so that** I can decide whether to join. _(FR-001, FR-002)_

- Given I open the home page, the hero states the club's purpose and offers one primary action.
- The page shows both learning paths, featured courses, real student projects and upcoming events.
- No statistic, testimonial or partner claim appears that is not backed by actual data.
- All content is readable at 360px with no horizontal scrolling.

### US-G2 — Browse courses before joining

**As a** guest, **I want** to browse and search the catalogue, **so that** I can judge relevance.
_(FR-004, FR-005)_

- I can search by title, filter by category and difficulty, and sort results.
- A course card shows title, category, instructor, difficulty, duration and an enrol action.
- Choosing enrol while signed out takes me to login and returns me to that course afterwards.
- An empty result explains which filters matched nothing and offers to clear them.

### US-G3 — Verify a certificate

**As an** employer, **I want** to check a certificate code, **so that** I can confirm a claim.
_(FR-008)_

- Entering a known demo code shows holder, course, issue date and a sample label.
- Entering an unknown code shows a clear "not found" result, not an error page.
- The page states that verification is demonstration-only until the backend exists.

---

## 2. Applicant

### US-A1 — Register for membership

**As a** DIT student, **I want** to register, **so that** I can request membership.
_(FR-101, FR-102)_

- All required fields are validated on blur and on submit with specific messages.
- Email must be well formed; registration number must match the institution format.
- Password requires at least 8 characters including a letter and a number, and must match confirmation.
- Submitting valid details creates a pending membership and routes me to the pending page.
- Submitting invalid details keeps every value I typed and focuses the first invalid field.

### US-A2 — Understand my membership status

**As an** applicant, **I want** to know where my request stands, **so that** I am not left guessing.
_(FR-106)_

- Pending shows what happens next and an expected review timeframe.
- Rejected shows the administrator's stated reason and whether I may reapply.
- Suspended explains the state and gives a contact route.
- None of these states expose learning content or dashboards.

---

## 3. Student

### US-S1 — Know what to do next

**As a** student, **I want** my dashboard to tell me what to do next, **so that** I waste no time.
_(FR-201, FR-202, FR-203, FR-204, FR-205)_

- "Continue learning" resumes the exact lesson I left and is the most prominent action.
- Active courses show progress computed from my recorded completions.
- Assignments due within seven days appear ordered by deadline, overdue ones first and marked.
- Recent feedback links straight to the graded submission.
- With no enrolments I see an empty state pointing to the catalogue, not zeroed charts.

### US-S2 — Follow a learning path

**As a** student, **I want** a visible roadmap, **so that** I understand the sequence.
_(FR-302, FR-303, FR-304)_

- The roadmap marks completed, current and locked stages with text and icon, not colour alone.
- Each locked stage names the exact course or score that would unlock it.
- The roadmap is operable by keyboard and announced sensibly by a screen reader.

### US-S3 — Enrol in a course

**As a** student, **I want** to enrol, **so that** I can start learning. _(FR-403)_

- Enrolling adds the course to My Courses and opens the first lesson.
- If prerequisites are unmet, enrolment is blocked and the unmet item is named with a link.
- A failed enrolment shows an error with a retry action and no partial state.

### US-S4 — Study a lesson

**As a** student, **I want** a focused reading experience, **so that** I can study for long periods.
_(FR-407, FR-408, FR-410, FR-413)_

- Content width stays readable; code blocks have a working copy button with confirmation.
- Mark-as-complete updates the curriculum, course progress and dashboard immediately.
- Previous and next respect curriculum order and are disabled at the boundaries.
- On mobile the curriculum collapses into a drawer and content fills the width.

### US-S5 — Resume where I stopped

**As a** student, **I want** to resume exactly where I left, **so that** I lose no context.
_(FR-409)_

- Leaving mid-lesson and returning restores the same lesson and scroll position.
- Resume works from the dashboard, the course overview and My Courses.

### US-S6 — Take a quiz

**As a** student, **I want** a dependable quiz experience, **so that** a technical fault does not cost me a grade.
_(FR-502 – FR-508)_

- Instructions show attempts allowed, time limit, passing score and question count before I start.
- Answers save automatically; a refresh restores answers, flags and remaining time.
- The navigator distinguishes answered, unanswered and flagged questions by label and shape.
- Submitting warns me about unanswered questions and requires confirmation.
- When the timer expires the attempt submits automatically and is labelled time-expired.

### US-S7 — Learn from a quiz result

**As a** student, **I want** to see why I was wrong, **so that** I can improve. _(FR-511, FR-512, FR-513)_

- Results show score, pass/fail, and per-question correctness with explanations.
- Questions awaiting manual review are labelled and excluded from the provisional score.
- Failed topics link to the lessons that cover them.
- Attempt history lists every attempt with date, score and which was best.

### US-S8 — Submit an assignment

**As a** student, **I want** to submit work in the required format, **so that** it can be graded.
_(FR-603, FR-604, FR-605)_

- The form accepts only the submission types the assignment configures, each validated.
- The rubric is visible before and after submission.
- After submitting, status becomes submitted and the submission appears in my history.
- Navigating away with unsaved work warns me first.

### US-S9 — Act on requested changes

**As a** student, **I want** to resubmit after feedback, **so that** I can meet the requirements.
_(FR-606, FR-607)_

- "Changes requested" shows the instructor's comments against the rubric.
- Resubmitting creates a new version; all previous versions and their feedback stay viewable.
- The instructor's review queue shows the new submission.

### US-S10 — Complete a practical lab

**As a** student, **I want** to work through a lab in stages, **so that** I can stop and continue.
_(FR-702, FR-703, FR-704)_

- Each step shows its expected result; hints reveal one at a time on request.
- Checklist state persists after closing the browser.
- Submitting requires the stated deliverables.

### US-S11 — Practise with challenges

**As a** student, **I want** filtered practice problems, **so that** I can train on real skills.
_(FR-801 – FR-806)_

- Filters cover technology, difficulty and completion state and combine correctly.
- Difficulty is shown with a label as well as a colour.
- Submission accepts a GitHub link, a written answer or pasted code, and records history.

### US-S12 — See honest progress

**As a** student, **I want** progress that reflects my real activity, **so that** I can trust it.
_(FR-901, FR-907, FR-908)_

- Every percentage traces to recorded completions; no figure is hard-coded.
- Courses without a component renormalise the weighting across remaining components.
- Completion and performance are presented as separate measures.

### US-S13 — Stay informed

**As a** student, **I want** relevant notifications, **so that** I do not miss deadlines or feedback.
_(FR-1201, FR-1202, FR-1205)_

- Unread count is accurate and clears correctly on read and mark-all-as-read.
- Each notification links to the exact item it concerns.
- Preferences disable categories and the change holds across sessions.

### US-S14 — Learn on a phone

**As a** student on limited data, **I want** full functionality on mobile, **so that** I can study anywhere.
_(NFR-001, NFR-005)_

- Navigating a course, reading a lesson, taking a quiz and submitting an assignment all work at 360px.
- Touch targets are at least 44px; no horizontal overflow on any screen.
- Images load lazily and non-critical bundles are split per route.

---

## 4. Instructor

### US-I1 — See what needs my attention

**As an** instructor, **I want** my dashboard to surface pending work, **so that** students are not left waiting.
_(FR-1001)_

- The review queue count is accurate and is the primary action.
- Recent submissions, enrolled-student counts and courses needing attention are visible.
- Students flagged as struggling are listed with the reason.

### US-I2 — Build a course

**As an** instructor, **I want** a guided builder, **so that** I can assemble a course without confusion.
_(FR-1003 – FR-1006, FR-1014, FR-1016)_

- A course starts as a draft and is never student-visible until published.
- Modules and lessons can be reordered by keyboard as well as pointer.
- Leaving with unsaved changes warns me.
- Publishing validation blocks an empty module, a lesson without content or a missing objective, and lists every problem.

### US-I3 — Build assessments

**As an** instructor, **I want** to create quizzes, assignments, labs and challenges, **so that** learning is measurable.
_(FR-1007 – FR-1011)_

- The quiz builder supports every required question type with marks and explanations.
- Questions can be saved to and reused from the question bank.
- The assignment builder captures rubric criteria with weights that total 100.

### US-I4 — Preview before publishing

**As an** instructor, **I want** the student view, **so that** I can check the experience.
_(FR-1015)_

- Preview renders the exact student layout and is clearly marked as a preview.
- Preview never records progress or completions.

### US-I5 — Grade and give feedback

**As an** instructor, **I want** an efficient grading interface, **so that** feedback is timely.
_(FR-1012, FR-1013)_

- The queue filters by course, type and status.
- Grading records a rubric score and written feedback, then sets graded or changes-requested.
- The graded result and feedback appear for the student and in their notifications.

### US-I6 — Learn as a student

**As an** instructor, **I want** to enrol in other courses, **so that** I can keep learning.
_(AS-3, FR-113)_

- The workspace switcher moves between instructor and student contexts without re-login.
- My own course does not appear as enrollable to me.

---

## 5. Administrator

### US-M1 — Process membership requests

**As an** administrator, **I want** to review registrations, **so that** the club admits genuine members.
_(FR-1102, FR-1115)_

- The queue shows each applicant's details and the date requested.
- Approval grants access and notifies the applicant.
- Rejection requires a reason, which the applicant sees.
- Bulk approval asks for confirmation and reports how many succeeded.

### US-M2 — Manage people

**As an** administrator, **I want** to manage members, **so that** records stay accurate.
_(FR-1103 – FR-1106)_

- Search, filters and pagination work together and survive a refresh of the list.
- Suspend and reactivate require confirmation and state the effect.
- Role changes are limited to roles I am permitted to assign.

### US-M3 — Keep the catalogue in order

**As an** administrator, **I want** to manage courses, paths, events and projects, **so that** content stays current.
_(FR-1107, FR-1109, FR-1110)_

- I can assign an instructor to a course.
- Unpublishing warns about enrolled students before proceeding.

### US-M4 — Report on club performance

**As a** club leader, **I want** reports, **so that** I can show outcomes and spot problems.
_(FR-1101, FR-1111, FR-1112)_

- Reports cover enrolment, completion trends, assessment performance and instructor workload.
- Every figure derives from recorded activity.
- Export produces a CSV matching what is displayed.

---

## 6. Super administrator

### US-X1 — Control administrative access

**As a** super administrator, **I want** to manage administrators and permissions,
**so that** access stays appropriate. _(FR-1116, FR-1113, FR-1114)_

- I can grant and revoke the administrator role and see who changed what in the activity log.
- Platform settings including the platform name and branding tokens are editable.
- Every sensitive change is confirmed and logged.

---

## 7. Cross-cutting

### US-C1 — Be stopped at the right door

**As the** platform, **I want** unauthorised access blocked, **so that** roles mean something.
_(FR-111, FR-112)_

- A student opening an admin route sees a "not authorised" view, never admin data or a blank page.
- An unauthenticated user is sent to login and returned to the intended route after signing in.
- Every blocked route is listed in `docs/api-contracts.md` as a backend enforcement obligation.

### US-C2 — Recover from failure

**As a** user on an unstable connection, **I want** failures handled gracefully,
**so that** I do not lose work. _(NFR-006, NFR-014, E-10)_

- A failed request shows what failed and offers retry.
- Form input, quiz answers and lab checklists survive the failure.
- A component crash is contained by an error boundary with a recovery action.
