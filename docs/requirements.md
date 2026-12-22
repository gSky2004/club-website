# Requirements Specification

**Project:** DIT Software Club Learning Platform
**Status:** Phase 0 baseline
**Last updated:** 2026-12-22

---

## 1. Purpose and context

DIT Software Club is a technology-focused student community at Dar es Salaam Institute of
Technology. Training currently depends on in-person sessions, scattered files and informal
messaging, so learning material is hard to find, progress is invisible, and instructors
cannot see who is struggling.

This platform centralises structured learning (paths, courses, lessons, labs), assessment
(quizzes, assignments, challenges), progression tracking, and club administration in one
role-aware application.

## 2. System actors

| Id  | Actor                       | Description                                                                                                                   |
| --- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| A-1 | Guest                       | Unauthenticated visitor browsing public pages, registering, or verifying a certificate.                                       |
| A-2 | Applicant                   | Registered user whose club membership is pending or rejected.                                                                 |
| A-3 | Student                     | Approved member who learns, is assessed and builds a portfolio.                                                               |
| A-4 | Instructor / Mentor         | Creates and manages assigned courses, assessments and feedback. Also learns as a student.                                     |
| A-5 | Administrator / Club Leader | Manages membership, people, catalogue, events, projects and reports.                                                          |
| A-6 | Super Administrator         | Manages administrators, system permissions, platform settings and system-wide analytics.                                      |
| A-7 | Future backend services     | Authentication, persistence, grading validation, file storage, notifications, certificate verification. Out of current scope. |

A single user account may hold multiple roles (commonly Instructor + Student).

## 3. Functional requirements

Priority: **M** = MVP (phases 1–6), **L** = later approved phase (7–8).

### 3.1 Public website (FR-0xx)

| Id     | Requirement                                                                                                                                                      | Priority |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-001 | Public home page presenting the club's value proposition, learning paths, featured courses, student projects, upcoming events, FAQ and a primary call to action. | M        |
| FR-002 | About page describing the club, its training approach and how to join.                                                                                           | M        |
| FR-003 | Public learning path index and detail pages showing objectives, difficulty, duration and the ordered course list.                                                | M        |
| FR-004 | Public course catalogue with search, category/difficulty/duration filters and sorting.                                                                           | M        |
| FR-005 | Public course detail page showing curriculum outline, instructor, prerequisites and an enrol or sign-in call to action.                                          | M        |
| FR-006 | Public project showcase listing completed student projects with technologies and repository links.                                                               | M        |
| FR-007 | Public events listing and event detail pages with Africa/Dar_es_Salaam times.                                                                                    | M        |
| FR-008 | Certificate verification page accepting a certificate code and reporting a demonstration result, clearly labelled as unverified mock data.                       | M        |
| FR-009 | Contact page with a validated enquiry form.                                                                                                                      | M        |
| FR-010 | Global public navigation, footer and 404 page.                                                                                                                   | M        |

### 3.2 Authentication, onboarding and membership (FR-1xx)

| Id     | Requirement                                                                                                                                                                                      | Priority |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| FR-101 | Student registration capturing full name, email, registration number, phone, institution, programme, year of study, learning interests, skill level, GitHub username, password and confirmation. | M        |
| FR-102 | Field-level and form-level validation with specific, actionable error messages.                                                                                                                  | M        |
| FR-103 | Login with email and password, including invalid-credential and locked-account feedback.                                                                                                         | M        |
| FR-104 | Email verification interface (request, pending, success, expired-token states).                                                                                                                  | M        |
| FR-105 | Forgot-password request and reset-password interfaces.                                                                                                                                           | M        |
| FR-106 | Pending-approval, rejected-membership and suspended-account status pages explaining state and next action.                                                                                       | M        |
| FR-107 | Onboarding wizard: profile completion, learning interests, skill level and initial learning path selection, resumable across sessions.                                                           | M        |
| FR-108 | Development-only demo session with a role switcher to preview each actor.                                                                                                                        | M        |
| FR-109 | Sign-out that clears client session state.                                                                                                                                                       | M        |
| FR-110 | Role-aware navigation showing only permitted destinations.                                                                                                                                       | M        |
| FR-111 | Protected routes that redirect unauthenticated users to login and preserve the intended destination.                                                                                             | M        |
| FR-112 | Authorisation guard that blocks users without the required role and shows an explanatory "not authorised" view rather than a blank screen.                                                       | M        |
| FR-113 | Workspace switcher for users holding multiple roles.                                                                                                                                             | M        |

### 3.3 Student dashboard (FR-2xx)

| Id     | Requirement                                                                                | Priority |
| ------ | ------------------------------------------------------------------------------------------ | -------- |
| FR-201 | Personalised greeting and "continue learning" entry point resuming the most recent lesson. | M        |
| FR-202 | Active course list with real computed progress.                                            | M        |
| FR-203 | Pending and overdue assignment summary ordered by deadline.                                | M        |
| FR-204 | Upcoming deadlines across courses, labs, assignments and challenges.                       | M        |
| FR-205 | Recent instructor feedback with a link to the graded submission.                           | M        |
| FR-206 | Learning activity summary derived from recorded activity.                                  | M        |
| FR-207 | Recommended next challenge based on skill level and completed content.                     | M        |
| FR-208 | Announcements and upcoming events relevant to the student.                                 | M        |
| FR-209 | Achievement summary.                                                                       | L        |
| FR-210 | Meaningful empty state for a newly approved student with no enrolments.                    | M        |

### 3.4 Learning paths (FR-3xx)

| Id     | Requirement                                                                                                  | Priority |
| ------ | ------------------------------------------------------------------------------------------------------------ | -------- |
| FR-301 | Two initial paths: Software Development and Artificial Intelligence.                                         | M        |
| FR-302 | Path detail with description, objectives, difficulty, estimated duration, prerequisites and ordered courses. | M        |
| FR-303 | Accessible roadmap visualisation marking completed, current and locked stages.                               | M        |
| FR-304 | Each locked stage states the specific unmet prerequisite.                                                    | M        |
| FR-305 | Path enrolment and progress indicator.                                                                       | M        |
| FR-306 | Final path project presented as the closing stage.                                                           | M        |

### 3.5 Courses and learning (FR-4xx)

| Id     | Requirement                                                                                                                 | Priority |
| ------ | --------------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-401 | Content hierarchy: Learning Path → Course → Module → (Lesson / Quiz / Lab / Assignment) → Final Assessment → Final Project. | M        |
| FR-402 | Authenticated course catalogue with search, filter, sort and enrolment state per card.                                      | M        |
| FR-403 | Course enrolment with prerequisite enforcement and an explanation when blocked.                                             | M        |
| FR-404 | "My courses" grouped by in-progress, completed and not-started.                                                             | M        |
| FR-405 | Course overview showing curriculum, progress, instructor and requirements for completion.                                   | M        |
| FR-406 | Curriculum navigation with per-item completion indicators and locked-item reasons.                                          | M        |
| FR-407 | Lesson viewer supporting rich text, images, code blocks with copy, external video links and downloadable resources.         | M        |
| FR-408 | Mark lesson complete, with progress propagating to course, path, dashboard and analytics.                                   | M        |
| FR-409 | Resume learning from the last incomplete item at course and platform level.                                                 | M        |
| FR-410 | Previous/next lesson navigation respecting curriculum order.                                                                | M        |
| FR-411 | Lesson bookmarking.                                                                                                         | M        |
| FR-412 | Personal lesson notes with local persistence.                                                                               | M        |
| FR-413 | Distraction-free learning layout with collapsible curriculum and expandable content area.                                   | M        |
| FR-414 | Report a content issue on a lesson.                                                                                         | M        |
| FR-415 | Resource downloads covering PDF, documents, presentations, images, source archives and GitHub links.                        | M        |
| FR-416 | Lesson discussion thread.                                                                                                   | L        |

### 3.6 Quizzes and examinations (FR-5xx)

| Id     | Requirement                                                                                                              | Priority |
| ------ | ------------------------------------------------------------------------------------------------------------------------ | -------- |
| FR-501 | Question types: multiple choice, multiple selection, true/false, fill in the blank, short answer, code answer, matching. | M        |
| FR-502 | Pre-attempt instructions screen showing attempt limits, time limit, passing score and question count.                    | M        |
| FR-503 | Attempt limit enforcement with remaining attempts displayed.                                                             | M        |
| FR-504 | Timed attempts with a visible countdown and expiry handling that submits recorded answers.                               | M        |
| FR-505 | Question navigator distinguishing answered, unanswered and flagged questions.                                            | M        |
| FR-506 | Question flagging for later review.                                                                                      | M        |
| FR-507 | Automatic answer saving so a refresh or navigation away does not lose progress.                                          | M        |
| FR-508 | Submission confirmation dialog listing unanswered questions.                                                             | M        |
| FR-509 | Automatic grading of objective question types.                                                                           | M        |
| FR-510 | Subjective answers marked "awaiting instructor review" and excluded from the provisional score.                          | M        |
| FR-511 | Result breakdown per question with correctness, the correct answer and an explanation.                                   | M        |
| FR-512 | Revision recommendations linking to the lessons covering failed topics.                                                  | M        |
| FR-513 | Attempt history with scores, dates and best attempt.                                                                     | M        |

### 3.7 Assignments (FR-6xx)

| Id     | Requirement                                                                                                                    | Priority |
| ------ | ------------------------------------------------------------------------------------------------------------------------------ | -------- |
| FR-601 | Assignment list filtered by status and deadline.                                                                               | M        |
| FR-602 | Assignment detail with requirements, deadline, marking rubric and starter resources.                                           | M        |
| FR-603 | Submission supporting file selection, GitHub repository URL, live site URL and written response, as configured per assignment. | M        |
| FR-604 | Status lifecycle: not started, in progress, submitted, under review, changes requested, approved, graded, overdue.             | M        |
| FR-605 | Submission history preserving every prior attempt and its feedback.                                                            | M        |
| FR-606 | Resubmission after "changes requested" without destroying earlier submissions.                                                 | M        |
| FR-607 | Instructor feedback and rubric-based grade display.                                                                            | M        |
| FR-608 | Clear deadline and late-submission indication.                                                                                 | M        |

### 3.8 Practical labs (FR-7xx)

| Id     | Requirement                                                                                            | Priority |
| ------ | ------------------------------------------------------------------------------------------------------ | -------- |
| FR-701 | Lab detail with objectives, difficulty, duration, required tools, prerequisites and starter materials. | M        |
| FR-702 | Step-by-step instructions with expected results per step.                                              | M        |
| FR-703 | Progressive hints revealed on request.                                                                 | M        |
| FR-704 | Completion checklist whose state persists between sessions.                                            | M        |
| FR-705 | Lab submission and instructor feedback.                                                                | M        |

### 3.9 Coding challenges (FR-8xx)

| Id     | Requirement                                                                                                  | Priority |
| ------ | ------------------------------------------------------------------------------------------------------------ | -------- |
| FR-801 | Challenge list with search and technology, difficulty and completion filters.                                | M        |
| FR-802 | Difficulty levels easy, medium, hard, expert, shown with text and shape as well as colour.                   | M        |
| FR-803 | Daily and weekly featured challenges.                                                                        | M        |
| FR-804 | Challenge detail with description, requirements, worked example, sample input/output, constraints and hints. | M        |
| FR-805 | Submission via GitHub link, written answer or pasted source code.                                            | M        |
| FR-806 | Submission history and instructor feedback per challenge.                                                    | M        |
| FR-807 | Experience points awarded on accepted completion, once per challenge.                                        | L        |
| FR-808 | No execution of untrusted submitted code anywhere in the frontend.                                           | M        |

### 3.10 Progress and analytics (FR-9xx)

| Id     | Requirement                                                                                                                                                | Priority |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-901 | Overall learning progress computed from recorded activity, never hard-coded.                                                                               | M        |
| FR-902 | Per-course and per-module completion.                                                                                                                      | M        |
| FR-903 | Quiz, assignment, lab and challenge performance summaries.                                                                                                 | M        |
| FR-904 | Skill-level performance across technology areas.                                                                                                           | M        |
| FR-905 | Learning calendar and weekly activity visualisation.                                                                                                       | M        |
| FR-906 | Learning streak and weekly goal tracking.                                                                                                                  | L        |
| FR-907 | Configurable progress weighting, default 20% each for lessons, quizzes, labs, assignments and final project, renormalised when a course omits a component. | M        |
| FR-908 | Course completion distinguished from assessment performance in the interface.                                                                              | M        |
| FR-909 | Mandatory-requirement checklist that must be satisfied before certification.                                                                               | M        |

### 3.11 Instructor workspace (FR-10xx)

| Id      | Requirement                                                                                                | Priority |
| ------- | ---------------------------------------------------------------------------------------------------------- | -------- |
| FR-1001 | Instructor dashboard surfacing review queue size, enrolled students, recent submissions and course health. | M        |
| FR-1002 | Assigned courses list.                                                                                     | M        |
| FR-1003 | Course creation wizard and course editing.                                                                 | M        |
| FR-1004 | Module builder with reordering.                                                                            | M        |
| FR-1005 | Lesson editor with rich content and resource attachment.                                                   | M        |
| FR-1006 | Learning resource manager per course.                                                                      | M        |
| FR-1007 | Quiz builder covering all supported question types, with per-question marks and explanations.              | M        |
| FR-1008 | Reusable question bank.                                                                                    | M        |
| FR-1009 | Assignment builder including rubric definition.                                                            | M        |
| FR-1010 | Practical lab builder.                                                                                     | M        |
| FR-1011 | Coding challenge builder.                                                                                  | M        |
| FR-1012 | Submission review queue filtered by course, type and status.                                               | M        |
| FR-1013 | Grading interface with rubric scoring, written feedback and a request-changes action.                      | M        |
| FR-1014 | Draft and published course states with validation before publishing.                                       | M        |
| FR-1015 | Student-facing preview of unpublished content.                                                             | M        |
| FR-1016 | Unsaved-change protection on all builder interfaces.                                                       | M        |
| FR-1017 | Enrolled-student monitoring with per-student progress.                                                     | M        |
| FR-1018 | Course announcements.                                                                                      | M        |

### 3.12 Administration (FR-11xx)

| Id      | Requirement                                                                                                                                              | Priority |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-1101 | Admin dashboard with pending registrations, unreviewed submissions, inactive students, completion trends, students needing help and instructor workload. | M        |
| FR-1102 | Membership request queue with approve, reject-with-reason and bulk approve.                                                                              | M        |
| FR-1103 | Member management with search, filtering, pagination and member detail.                                                                                  | M        |
| FR-1104 | Suspend and reactivate accounts.                                                                                                                         | M        |
| FR-1105 | Instructor management and course assignment.                                                                                                             | M        |
| FR-1106 | Role assignment and change, restricted by the permission matrix.                                                                                         | M        |
| FR-1107 | Course and learning path management, including publication state.                                                                                        | M        |
| FR-1108 | Club-wide announcement management.                                                                                                                       | M        |
| FR-1109 | Event management.                                                                                                                                        | M        |
| FR-1110 | Project management.                                                                                                                                      | M        |
| FR-1111 | Reports with export to CSV.                                                                                                                              | M        |
| FR-1112 | Platform analytics overview.                                                                                                                             | M        |
| FR-1113 | Activity log view with filtering.                                                                                                                        | M        |
| FR-1114 | Platform settings including the configurable platform name and branding tokens.                                                                          | M        |
| FR-1115 | Confirmation dialogs for every destructive or sensitive action.                                                                                          | M        |
| FR-1116 | Super administrator management of administrators and system permissions.                                                                                 | M        |

### 3.13 Notifications and announcements (FR-12xx)

| Id      | Requirement                                                                                                                                                                  | Priority |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-1201 | Notification centre with read/unread state and mark-all-as-read.                                                                                                             | M        |
| FR-1202 | Each notification links directly to the item it concerns.                                                                                                                    | M        |
| FR-1203 | Notification preference settings per category.                                                                                                                               | M        |
| FR-1204 | Announcement list and detail, separating club-wide from course announcements.                                                                                                | M        |
| FR-1205 | Triggers: membership decision, new material, new assignment, approaching deadline, graded submission, instructor feedback, new challenge, course completion, upcoming event. | M        |

### 3.14 Gamification (FR-13xx) — later phase

| Id      | Requirement                                                               | Priority |
| ------- | ------------------------------------------------------------------------- | -------- |
| FR-1301 | Experience points and student levels.                                     | L        |
| FR-1302 | Achievement badges with award criteria.                                   | L        |
| FR-1303 | Daily streaks and weekly goals.                                           | L        |
| FR-1304 | Weekly, monthly, all-time and per-course leaderboards.                    | L        |
| FR-1305 | Duplicate reward prevention for repeated completion of the same activity. | L        |
| FR-1306 | Opt-out of public rankings, honoured everywhere rankings appear.          | L        |

### 3.15 Community (FR-14xx) — later phase

| Id      | Requirement                                                        | Priority |
| ------- | ------------------------------------------------------------------ | -------- |
| FR-1401 | Discussion forum with technical categories, questions and answers. | L        |
| FR-1402 | Code formatting in posts and replies.                              | L        |
| FR-1403 | Upvotes and accepted answers.                                      | L        |
| FR-1404 | Content reporting and moderation queue.                            | L        |
| FR-1405 | Mentor directory and mentorship requests.                          | L        |
| FR-1406 | Peer review workflow.                                              | L        |

### 3.16 Project hub (FR-15xx)

| Id      | Requirement                                                                        | Priority |
| ------- | ---------------------------------------------------------------------------------- | -------- |
| FR-1501 | Available project list and project detail.                                         | L        |
| FR-1502 | Project application and team formation with roles.                                 | L        |
| FR-1503 | Mentor assignment and GitHub repository links.                                     | L        |
| FR-1504 | Milestones and Kanban task board with to do / in progress / in review / completed. | L        |
| FR-1505 | Project resources, submissions and feedback.                                       | L        |
| FR-1506 | Real-world problem bank.                                                           | L        |

### 3.17 Portfolio and certificates (FR-16xx)

| Id      | Requirement                                                                                 | Priority |
| ------- | ------------------------------------------------------------------------------------------- | -------- |
| FR-1601 | Personal profile with biography, skills, completed courses, achievements and projects.      | L        |
| FR-1602 | GitHub and LinkedIn links.                                                                  | L        |
| FR-1603 | Certificate history and preview, every demonstration certificate visibly labelled a sample. | L        |
| FR-1604 | Portfolio privacy settings; public visibility is opt-in and off by default.                 | L        |

### 3.18 Events and club activities (FR-17xx)

| Id      | Requirement                                            | Priority |
| ------- | ------------------------------------------------------ | -------- |
| FR-1701 | Event catalogue, detail and registration.              | L        |
| FR-1702 | Calendar view.                                         | L        |
| FR-1703 | Attendance management, manual and QR-based interfaces. | L        |
| FR-1704 | Career opportunity listings.                           | L        |

---

## 4. Non-functional requirements

| Id      | Requirement                                                         | Acceptance measure                                                                                                                                 |
| ------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-001 | Responsive from 360px to large desktop with no horizontal overflow. | Verified at 360, 390, 768, 1024, 1366 and 1440px.                                                                                                  |
| NFR-002 | WCAG 2.2 Level AA.                                                  | Semantic landmarks, keyboard reachability, visible focus, 4.5:1 text contrast, labelled icon-only controls, accessible dialogs.                    |
| NFR-003 | Maintainability.                                                    | Feature-based structure, no component over ~300 lines without justification, no duplicated business logic.                                         |
| NFR-004 | Type safety.                                                        | TypeScript strict mode; build fails on type errors; `any` only with an inline justification.                                                       |
| NFR-005 | Performance on low-powered devices and limited bandwidth.           | Route-level code splitting, lazy images, no blocking third-party fonts, initial route JS budget ≤ 250KB gzipped.                                   |
| NFR-006 | Offline-tolerant interactions.                                      | In-progress quiz answers, lab checklists and notes survive a refresh.                                                                              |
| NFR-007 | Consistent design system.                                           | All colour, spacing, radius and typography values come from tokens.                                                                                |
| NFR-008 | Reduced-motion support.                                             | `prefers-reduced-motion` disables non-essential animation.                                                                                         |
| NFR-009 | Light and dark theme parity, with contrast validated in both.       | Every screen usable and compliant in both themes.                                                                                                  |
| NFR-010 | Backend integration readiness.                                      | UI never calls transport directly; one service layer, documented contracts.                                                                        |
| NFR-011 | Security hygiene in the frontend.                                   | No credentials in the repository or client storage; no execution of untrusted code; authorisation treated as advisory pending backend enforcement. |
| NFR-012 | Testability.                                                        | Critical journeys covered by Vitest unit/integration tests and Playwright end-to-end tests.                                                        |
| NFR-013 | Internationalisation readiness.                                     | User-facing strings centralised; dates and times formatted through one utility defaulting to Africa/Dar_es_Salaam.                                 |
| NFR-014 | Error resilience.                                                   | Every async surface has loading, empty, error and retry states; an error boundary prevents a blank application.                                    |

---

## 5. Constraints

| Id  | Constraint                                                                                                                 |
| --- | -------------------------------------------------------------------------------------------------------------------------- |
| C-1 | No production backend or database in the current scope. All behaviour runs on mock services and local persistence.         |
| C-2 | Frontend permission checks are user-experience only; real enforcement is a backend obligation, documented per permission.  |
| C-3 | No real personal data. All student and instructor profiles are fictional.                                                  |
| C-4 | No invented testimonials, partnerships, accreditation or institutional statistics.                                         |
| C-5 | No official institutional logo is created; a configurable temporary wordmark is used.                                      |
| C-6 | Arbitrary submitted code is never executed. Automated code evaluation requires a separately approved isolated environment. |
| C-7 | Certificate verification cannot claim authenticity without a backend and is labelled as demonstration output.              |
| C-8 | Target audience often uses metered mobile data and low-end Android devices.                                                |
| C-9 | Default display timezone is Africa/Dar_es_Salaam; initial interface language is English.                                   |

---

## 6. Assumptions

| Id   | Assumption                                                                                                                                   |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| AS-1 | Membership requires administrator approval; registration alone does not grant access to learning content.                                    |
| AS-2 | One course has exactly one lead instructor, assigned by an administrator.                                                                    |
| AS-3 | Instructors can enrol in courses they do not teach, as learners.                                                                             |
| AS-4 | Lesson, lab and quiz completion is per enrolment, so re-enrolment does not duplicate rewards.                                                |
| AS-5 | A course's final project is reviewed manually; there is no automated project grading.                                                        |
| AS-6 | Students have GitHub accounts; the GitHub username field is optional at registration and required before challenge submission by repository. |
| AS-7 | Email verification and password reset are simulated client-side until the backend exists.                                                    |
| AS-8 | Demo data resets are acceptable during development and are exposed through a development-only control.                                       |
| AS-9 | The club will supply official branding later; colour tokens are structured so rebranding is a token change only.                             |

---

## 7. Dependencies

| Id  | Dependency                                | Impact if unavailable                                                       |
| --- | ----------------------------------------- | --------------------------------------------------------------------------- |
| D-1 | Approved club branding and platform name. | Temporary wordmark and starting palette remain in use.                      |
| D-2 | Real course content from instructors.     | Demonstration content stands in; one course is complete end to end.         |
| D-3 | Future Express/PostgreSQL backend.        | Persistence, enforcement, grading validation and notifications stay mocked. |
| D-4 | File storage service.                     | Uploads are simulated; file metadata only, no durable binaries.             |
| D-5 | Email delivery service.                   | Verification and reset flows remain interface-only.                         |
| D-6 | Isolated execution sandbox.               | Coding challenges stay manually reviewed.                                   |

---

## 8. Edge cases to handle explicitly

| Id   | Case                                                    | Expected behaviour                                                                                       |
| ---- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| E-1  | Quiz timer expires while the tab is backgrounded.       | Attempt is submitted with recorded answers and marked time-expired.                                      |
| E-2  | Page refreshed mid-quiz.                                | Saved answers, flags and remaining time are restored.                                                    |
| E-3  | Assignment submitted after the deadline.                | Accepted where late submission is permitted, clearly marked late; otherwise blocked with an explanation. |
| E-4  | Student attempts a locked course or module.             | Blocked with the specific unmet prerequisite named.                                                      |
| E-5  | Student enrols, completes nothing, returns later.       | Course shows 0% with a "start first lesson" action, not an error.                                        |
| E-6  | Instructor publishes a course with an empty module.     | Publication validation fails and lists each problem.                                                     |
| E-7  | Instructor unpublishes a course with active enrolments. | Confirmation explains the effect on enrolled students; existing enrolments retain access.                |
| E-8  | Administrator rejects a membership request.             | A reason is mandatory and shown to the applicant.                                                        |
| E-9  | Role is removed while the user is in that workspace.    | Next navigation redirects to a permitted workspace with an explanation.                                  |
| E-10 | Mock service fails.                                     | Error state with a retry action; unsent user input is preserved.                                         |
| E-11 | Course has no quizzes or no final project.              | Progress weighting renormalises across the components that exist.                                        |
| E-12 | Same challenge completed twice.                         | Experience points are awarded once.                                                                      |
| E-13 | Student opted out of leaderboards.                      | Excluded from every public ranking surface while still seeing personal statistics.                       |
| E-14 | Very long course, lesson or user names.                 | Truncated with accessible full text, no layout break.                                                    |
| E-15 | Empty search or filter result.                          | Empty state explaining the filter and offering to clear it.                                              |
| E-16 | Concurrent grading of a resubmitted assignment.         | Latest submission is graded; earlier submissions and feedback stay readable.                             |

---

## 9. Traceability

Each requirement id above is referenced by:

- the user stories in `docs/user-stories.md`,
- the routes and screens in `docs/information-architecture.md`,
- the backlog items in `docs/backlog.md`,
- and the test cases in `docs/testing.md`.

Implementation files reference requirement ids in a header comment where the mapping is
not obvious from the feature folder name.
