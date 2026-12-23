# Project Progress

**Current phase:** Phase 6 — Administration and MVP completion
**Phase 6 status:** Complete, awaiting review
**Approved phases:** Phase 0 to Phase 6
**Next approved task:** none — Phase 7 requires explicit approval
**Last updated:** 2026-12-23

---

## 1. Phase status

| Phase | Name                                    | Status                       |
| ----- | --------------------------------------- | ---------------------------- |
| 0     | Discovery and requirements              | Complete — approved          |
| 1     | Visual design and interactive prototype | Complete — approved          |
| 2     | Frontend foundation and authentication  | Complete — approved          |
| 3     | Student learning experience             | Complete — approved          |
| 4     | Assessments and practice                | Complete — approved          |
| 5     | Instructor workspace                    | Complete — approved          |
| 6     | Administration and MVP completion       | Complete — awaiting review   |
| 7     | Community and gamification              | Not started — needs approval |
| 8     | Projects and career development         | Not started                  |
| 9     | Quality assurance and delivery          | Not started                  |

---

## 2. Completed in earlier phases

- **Phase 0** — requirements, actors, permission matrix, business rules, journeys, API
  contracts with 16 backend obligations, design direction, roadmap.
- **Phase 1** — design tokens with contrast enforced by tests, 13 primitives on Radix,
  navigation shell, five prototype screens.
- **Phase 2** — service abstraction with a transport switch, mock backend, error taxonomy,
  session in the query cache, route guards, authentication, onboarding, public site.
- **Phase 3** — the progress engine, authored lesson content, enrolment, curriculum, the
  learning workspace, resume, and the student dashboard on real records.
- **Phase 4** — the grading engine, all seven question types, the quiz runner and results,
  assignments, labs, challenges, submission history, progress analytics and notifications.
- **Phase 5** — the instructor workspace: authoring, publishing with validation, the review
  queue, rubric marking, written-answer marking, student monitoring and announcements.

## 3. Completed in Phase 6

| Area               | Output                                                                                             |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| Admin dashboard    | Pending applications, unreviewed work, inactive members, trend, workload, who needs help, activity |
| Membership queue   | Approve, reject with a reason the applicant reads, bulk approve with per-person outcomes           |
| Members            | Search, filter by status, role and programme, pagination, and a member page                        |
| Member detail      | Profile, enrolments with computed progress, submissions, roles, activity on the account            |
| Suspend/reactivate | Suspension with a reason; reactivation restores access and loses nothing                           |
| Roles              | Grant and revoke within the matrix, with every restriction enforced in the service                 |
| Instructors        | Who teaches what; assignment notifies them and opens the course to them                            |
| Courses and paths  | Publish or withdraw any course against the same checklist; paths flag unpublished courses          |
| Announcements      | Club-wide posts that notify every active member, listed with course posts and their reach          |
| Reports            | Membership, completion, submissions, engagement — with CSV export                                  |
| Analytics          | Membership, learning and assessment figures, and progress by programme                             |
| Activity log       | Every administrative and marking action, filterable by action and person                           |
| Settings           | Platform name, institution, tagline, support address, registration and approval, inactivity window |
| Super admin        | The administrator list with effective permission counts (FR-1116)                                  |

### Cleanups this phase completed

- `src/mocks/preview` is deleted. Every dashboard now reads the service layer, which is what
  B-217 asked for since Phase 2.
- The administration nav badge counts waiting applications, as the review badge now counts
  waiting work (B-514).
- Registration honours both platform settings: closing registration refuses new applications,
  and switching approval off admits members immediately (B-619). A control that did nothing
  would have been a lie on the screen.

---

## 4. Executed checks

Run on 2026-12-23 against the Phase 6 tree. Results as observed.

| Check              | Command                | Result                                                  |
| ------------------ | ---------------------- | ------------------------------------------------------- |
| Type check         | `npm run typecheck`    | **Pass** — no errors                                    |
| Lint               | `npm run lint`         | **Pass** — 0 diagnostics, 178 files including the specs |
| Formatting         | `npm run format:check` | **Pass**                                                |
| Unit and component | `npm test`             | **Pass** — 15 files, 252 tests                          |
| Browser tests      | `npx playwright test`  | **Pass** — 198 of 198                                   |
| Production build   | `npm run build`        | **Pass**                                                |

### What the new tests cover

- **Administration integration (36 tests)** — an instructor refused administration; the
  dashboard counting what the service counts; approval through the interface followed by the
  approved member reaching onboarding; rejection refused without a reason and the reason
  reaching the applicant; bulk approval reporting one refusal among successes; a rejected
  applicant readmitted on the same account; self-administration refused; suspension keeping
  every completion and submission and reactivation clearing the reason; the last super
  administrator protected from suspension and demotion; an administrator refused the
  administrator role and a super administrator granted it; the instructor role held back
  while courses are still assigned; assignment opening a course to its new instructor; the
  publish checklist applied from administration too; a path warning about unpublished
  courses; announcements reaching every active member; each report's shape and summary;
  analytics counted rather than stored; the activity log naming actors, including for
  marking done in the teaching workspace; settings validation; and both settings driving
  registration.
- **Browser (35 new, including 24 preview captures)** — scenario 1 end to end from the
  registration form to an approved member, rejection carrying its reason, member search and
  detail, suspension telling the member their work is safe, the role matrix disabled for an
  administrator and usable by a super administrator, instructor assignment opening the
  teaching workspace, a draft refused publication, CSV download, the activity log, and the
  platform name saved.

### Scenario coverage from §16 of the brief

All ten scenarios are now covered by automated browser tests:

| Scenario              | Covered by                                                        |
| --------------------- | ----------------------------------------------------------------- |
| 1 — Membership        | `e2e/administration.spec.ts` — register, wait, approve, get in    |
| 2 — Learning          | `e2e/learning.spec.ts`                                            |
| 3 — Assessment        | `e2e/assessment.spec.ts`                                          |
| 4 — Assignment        | `e2e/assessment.spec.ts` + `e2e/instructor.spec.ts`               |
| 5 — Resubmission      | `e2e/assessment.spec.ts` + `e2e/instructor.spec.ts`               |
| 6 — Course publishing | `e2e/instructor.spec.ts` + `e2e/administration.spec.ts`           |
| 7 — Progress tracking | `e2e/learning.spec.ts`, `e2e/instructor.spec.ts`                  |
| 8 — Authorisation     | `e2e/authentication.spec.ts`, instructor and administration specs |
| 9 — Mobile learning   | `e2e/learning.spec.ts`, `e2e/responsive.spec.ts`                  |
| 10 — Failure recovery | `src/features/auth/auth-flows.test.tsx`, assessment spec          |

### Bundle sizes (gzipped)

| Chunk                       | Size     | Loaded by                      |
| --------------------------- | -------- | ------------------------------ |
| `index` (shared)            | 159.9 kB | every route                    |
| stylesheet                  | 14.4 kB  | every route                    |
| `auth.schema` (Zod)         | 38.7 kB  | form routes only               |
| `latency` + `transport`     | 49.7 kB  | first API call (mock only)     |
| `CartesianChart` (Recharts) | 105.3 kB | chart panels only, after paint |

Critical path **174.3 kB**, and 213 kB on form routes, against the 250 kB budget in NFR-005.
Phase 6 added thirteen screens for 1.6 kB of shared code, because each one is a lazy route.

### Not executed, with reasons

| Check                          | Reason                                                              |
| ------------------------------ | ------------------------------------------------------------------- |
| Screen-reader passes           | Needs a human listening.                                            |
| Firefox and Safari             | Only Chromium is installed in this environment.                     |
| Real-device testing on Android | No device available here.                                           |
| Automated code evaluation      | Needs an approved isolated environment (constraint C-6).            |
| Load and concurrency           | One browser against an in-memory store proves nothing about either. |

---

## 5. Important design decisions

Added in Phase 6 (full reasoning in `docs/decisions.md`):

- **ADR-027** Administration refuses with a reason rather than hiding the control, so the
  club's rules are visible in its interface.
- **ADR-028** The activity log is written by the handlers at the point of decision, not
  reconstructed from records afterwards.
- **ADR-029** Every number on an administrator's screen is counted from records. This is what
  finally removed `src/mocks/preview`.

---

## 6. Current blockers

None blocking Phase 6 completion.

| Item                                       | Needed by | Default if unanswered                        |
| ------------------------------------------ | --------- | -------------------------------------------- |
| Official club branding (colours, wordmark) | Phase 9   | Current palette and temporary wordmark       |
| Real course content                        | Phase 9   | Demonstration content, one course authored   |
| A backend decision for Phase 7 onwards     | Phase 7   | Keep building against the mock service layer |

---

## 7. Known limitations at the end of Phase 6

1. The platform name is saved and used by administration and reporting, but the wordmark and
   page title still read the compiled name (B-618).
2. Event and project management for administrators is not built; the brief places events in
   Phase 7 and projects in Phase 8 (B-616).
3. A member's enrolments can be seen but not revoked from their page (B-615).
4. Reports render their first 50 rows; the CSV holds all of them (B-617).
5. Notification preferences per category (FR-1203) are not built. Notifications are generated
   and read, but nobody can turn a category off.
6. Email verification, password reset and every other message are interface-only: nothing is
   sent anywhere, as §4 of the brief requires.
7. The whole platform still runs on an in-memory mock store. Everything in
   `docs/api-contracts.md` §6 — now twenty-four obligations — is a promise the backend has to
   keep, and none of it is enforced today.
8. Two administrators working at once is untested, and the store has no conflict handling.

---

## 8. Relevant implementation files

| Path                                                   | Purpose                                                                            |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `src/mocks/handlers/administration.ts`                 | Membership, people, catalogue, reports, settings                                   |
| `src/mocks/handlers/shared.ts`                         | Guards, notifications and the activity log                                         |
| `src/types/administration.ts`                          | Administration models                                                              |
| `src/features/administration/pages/people-pages.tsx`   | Membership queue, members, member detail                                           |
| `src/features/administration/pages/platform-pages.tsx` | Courses, paths, instructors, announcements, reports, analytics, activity, settings |
| `src/mocks/data/platform.ts`                           | Default settings and the seeded activity log                                       |
| `e2e/administration.spec.ts`                           | Scenario 1 and the administration screens                                          |

---

## 9. Phase review format

1. **Completed work** · 2. **Screens and features** · 3. **Engineering decisions** ·
2. **Testing results** · 5. **How I can review** · 6. **Remaining issues** ·
3. **Next phase** · 8. **Approval status**

Then stop and wait for `APPROVE PHASE [N] AND CONTINUE`, `REVISE PHASE [N]`, or
`PAUSE DEVELOPMENT`.
