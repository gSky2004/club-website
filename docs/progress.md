# Project Progress

**Current phase:** Phase 4 — Assessments and practice
**Phase 4 status:** Complete, awaiting review
**Approved phases:** Phase 0, Phase 1, Phase 2, Phase 3, Phase 4
**Next approved task:** none — Phase 5 requires explicit approval
**Last updated:** 2026-12-22

---

## 1. Phase status

| Phase | Name                                    | Status                       |
| ----- | --------------------------------------- | ---------------------------- |
| 0     | Discovery and requirements              | Complete — approved          |
| 1     | Visual design and interactive prototype | Complete — approved          |
| 2     | Frontend foundation and authentication  | Complete — approved          |
| 3     | Student learning experience             | Complete — approved          |
| 4     | Assessments and practice                | Complete — awaiting review   |
| 5     | Instructor workspace                    | Not started — needs approval |
| 6     | Administration and MVP completion       | Not started                  |
| 7     | Community and gamification              | Not started                  |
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

## 3. Completed in Phase 4

| Area               | Output                                                                                                   |
| ------------------ | -------------------------------------------------------------------------------------------------------- |
| Grading engine     | `src/features/assessment/lib/grading.ts` — pure, 31 unit tests                                           |
| Question types     | All seven: multiple choice, multiple select, true/false, fill in the blank, short answer, code, matching |
| Quiz runner        | Instructions, attempt limits, countdown, navigator, flagging, autosave, submission confirmation          |
| Quiz results       | Per-question breakdown, explanations, provisional scoring, revision links, attempt history               |
| Assignments        | List, detail with rubric, submission by repository, live URL, files or written response                  |
| Submission history | Versioned, immutable earlier versions, resubmission after changes are requested                          |
| Practical labs     | Steps with expected results, progressive hints, persistent checklist, gated submission                   |
| Coding challenges  | List with filters, daily and weekly picks, detail with examples and hints, submission history            |
| Progress analytics | Per-course and per-component completion, skill areas, assessment performance, calendar, streak           |
| Notifications      | Store, centre, unread count in the top bar, deadline reminders, graded and submitted events              |
| Locking            | Assessment items obey the curriculum unlock rules in the service (ADR-021)                               |

---

## 4. Executed checks

Run on 2026-12-22 against the Phase 4 tree. Results as observed.

| Check              | Command               | Result                         |
| ------------------ | --------------------- | ------------------------------ |
| Type check         | `npm run typecheck`   | **Pass** — no errors           |
| Lint               | `npm run lint`        | **Pass** — no diagnostics      |
| Unit and component | `npm test`            | **Pass** — 12 files, 170 tests |
| Browser tests      | `npx playwright test` | **Pass** — 114 of 114          |
| Production build   | `npm run build`       | **Pass**                       |

### What the new tests cover

- **Grading (31 unit tests)** — every question type, all-or-nothing versus partial credit,
  case sensitivity, matching marked proportionally, subjective questions left unmarked, an
  expired attempt graded on what it has, the answer key stripped before delivery, and the
  timer including the untimed case.
- **Assessment integration (20 tests)** — the instructions screen, attempt history, the
  attempt limit, answering every type and submitting, a passed quiz counting towards
  progress, result explanations, rubric visibility, empty and malformed submissions, late
  submission accepted and refused, lab checklist restoration, hint reveal, challenge
  submission, and the claim that code is never executed.
- **Browser (14 new)** — answers and flags surviving a refresh mid-attempt, the navigator's
  three states, the unanswered warning, an attempt expiring while the tab was closed, a
  result with revision links, two versions of an assignment with the first intact, the lab
  checklist persisting across a reload, notification and progress updates after a pass, and
  challenge filtering and submission.

### Scenario coverage from §16 of the brief

| Scenario              | Covered by                                                   |
| --------------------- | ------------------------------------------------------------ |
| 3 — Assessment        | `e2e/assessment.spec.ts`, journey J3 block                   |
| 4 — Assignment        | `e2e/assessment.spec.ts`, J4 and J5 block (student half)     |
| 5 — Resubmission      | Two versions submitted, version 1 still readable             |
| 7 — Progress tracking | A passed quiz moves the dashboard, course page and analytics |
| 10 — Failure recovery | Refresh mid-attempt; failing-network error states            |

Scenarios 4 and 5 are complete on the student side. The instructor half — grading and
requesting changes — is Phase 5.

### Bundle sizes (gzipped)

| Chunk                       | Size     | Loaded by                      |
| --------------------------- | -------- | ------------------------------ |
| `index` (shared)            | 191.5 kB | every route                    |
| `auth.schema` (Zod)         | 38.7 kB  | form routes only               |
| `quiz-pages`                | 6.0 kB   | the quiz runner                |
| `CartesianChart` (Recharts) | 105.3 kB | chart panels only, after paint |

Critical path per route is roughly **195 kB** to **231 kB** against the 250 kB budget in
NFR-005. The shared chunk has grown every phase and now needs splitting before Phase 6 —
raised to P0 as B-903.

### Not executed, with reasons

| Check                          | Reason                                                   |
| ------------------------------ | -------------------------------------------------------- |
| Screen-reader passes           | Needs a human listening.                                 |
| Firefox and Safari             | Only Chromium is installed in this environment.          |
| Real-device testing on Android | No device available here.                                |
| Marking of written answers     | Grading is the instructor workspace, Phase 5.            |
| Automated code evaluation      | Needs an approved isolated environment (constraint C-6). |

---

## 5. Important design decisions

Added in Phase 4 (full reasoning in `docs/decisions.md`):

- **ADR-019** The answer key never reaches the browser. `DeliveredQuestion` is a separate
  type, so leaving a key in is a type error rather than a silent leak.
- **ADR-020** A submission carries its own answers. Autosave raced submission and lost the
  last answer about one run in three under load — a quiz that should have scored 100% came
  out at 62%.
- **ADR-021** Assessment items obey the curriculum lock in the service, not only on the page.
  A failing test found that typing a locked assignment's URL opened it.

---

## 6. Current blockers

None blocking Phase 4 completion.

| Item                                       | Needed by | Default if unanswered                      |
| ------------------------------------------ | --------- | ------------------------------------------ |
| Official club branding (colours, wordmark) | Phase 5   | Current palette and temporary wordmark     |
| Real course content                        | Phase 5   | Demonstration content, one course authored |
| ESLint vs oxlint (ADR-007)                 | Any time  | oxlint stays                               |

---

## 7. Known limitations at the end of Phase 4

1. Written and code answers are marked "awaiting review" and stay there: marking is the
   instructor workspace in Phase 5. The provisional score says so plainly.
2. Assignments and labs are submitted but never graded, for the same reason. The seeded
   feedback demonstrates what a graded submission looks like.
3. File uploads record a name and a size only. Storing a file is a backend obligation.
4. The quiz timer runs in the browser against a deadline the mock service set. A real
   backend must own it; a determined learner could currently change the clock.
5. Challenge experience points are defined but not awarded, because awarding depends on a
   mentor accepting the submission (Phase 5), and on the gamification module (Phase 7).
6. Notifications are generated when something happens and when a deadline comes within two
   days of a page load. There is no scheduler in a frontend-only build.
7. The instructor and administration dashboards still read `src/mocks/preview` (B-217).
8. The shared bundle is 191 kB gzipped and needs splitting before Phase 6 (B-903).

---

## 8. Relevant implementation files

| Path                                            | Purpose                                    |
| ----------------------------------------------- | ------------------------------------------ |
| `src/features/assessment/lib/grading.ts`        | Grading, delivery and timer logic          |
| `src/types/assessment.ts`                       | Quiz, assignment, lab and challenge models |
| `src/mocks/data/quizzes.ts`                     | Authored quizzes, all seven question types |
| `src/mocks/data/practice.ts`                    | Assignments, labs and challenges           |
| `src/mocks/handlers/assessment.ts`              | Attempts, submissions, labs, notifications |
| `src/features/assessment/pages/`                | Quiz runner, assignments, labs, challenges |
| `src/features/progress/pages/progress-page.tsx` | Progress analytics                         |
| `src/features/notifications/`                   | Notification centre                        |
| `e2e/assessment.spec.ts`                        | Journeys J3, J4, J5                        |

---

## 9. Phase review format

1. **Completed work** · 2. **Screens and features** · 3. **Engineering decisions** ·
2. **Testing results** · 5. **How I can review** · 6. **Remaining issues** ·
3. **Next phase** · 8. **Approval status**

Then stop and wait for `APPROVE PHASE [N] AND CONTINUE`, `REVISE PHASE [N]`, or
`PAUSE DEVELOPMENT`.
