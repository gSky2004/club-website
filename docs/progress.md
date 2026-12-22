# Project Progress

**Current phase:** Phase 3 — Student learning experience
**Phase 3 status:** Complete, awaiting review
**Approved phases:** Phase 0, Phase 1, Phase 2, Phase 3
**Next approved task:** none — Phase 4 requires explicit approval
**Last updated:** 2026-12-22

---

## 1. Phase status

| Phase | Name                                    | Status                       |
| ----- | --------------------------------------- | ---------------------------- |
| 0     | Discovery and requirements              | Complete — approved          |
| 1     | Visual design and interactive prototype | Complete — approved          |
| 2     | Frontend foundation and authentication  | Complete — approved          |
| 3     | Student learning experience             | Complete — awaiting review   |
| 4     | Assessments and practice                | Not started — needs approval |
| 5     | Instructor workspace                    | Not started                  |
| 6     | Administration and MVP completion       | Not started                  |
| 7     | Community and gamification              | Not started                  |
| 8     | Projects and career development         | Not started                  |
| 9     | Quality assurance and delivery          | Not started                  |

---

## 2. Completed in earlier phases

- **Phase 0** — requirements (104 FR, 14 NFR), actors, 45-permission matrix, 103 business
  rules, user stories, the 10 journeys, information architecture, API contracts with 16
  backend obligations, design direction, roadmap.
- **Phase 1** — design tokens with contrast enforced by tests, typography, 13 primitives on
  Radix, navigation shell, themed charts, five prototype screens.
- **Phase 2** — service abstraction with a transport switch, mock backend with one store,
  error taxonomy, session in the query cache, route guards, authentication and membership
  screens, onboarding, and the full public site.

## 3. Completed in Phase 3

| Area                    | Output                                                                                               |
| ----------------------- | ---------------------------------------------------------------------------------------------------- |
| Progress engine         | `src/features/progress/lib/progress.ts` — pure, 20 unit tests. Weighting, renormalisation, unlocking |
| Learning domain models  | `src/types/learning.ts` — enrolment, completion, bookmarks, notes, lesson blocks, submissions        |
| Lesson content          | `src/mocks/data/lessons.ts` — JavaScript Programming authored end to end, plus a sample elsewhere    |
| Seeded activity         | Enrolments, completions, deadlines, graded submissions and announcements, dated relative to today    |
| Mock handlers           | Enrolment, curriculum, lesson view, completion, bookmark, notes, resume, path progress, dashboard    |
| Student dashboard       | Resume card, deadlines, active courses, instructor feedback, weekly activity — all from real records |
| My courses              | Grouped into in progress, not started and completed                                                  |
| Authenticated catalogue | Search, filter, sort, pagination, enrol in place, and per-card state                                 |
| Course overview         | Curriculum with per-item state, weighting breakdown, outstanding mandatory items                     |
| Learning paths          | Index and roadmap with stage state, per-course progress and a locked final project                   |
| Learning workspace      | Real lesson rendering, curriculum rail, notes, resources, bookmark, completion, previous and next    |
| Resume                  | The last item opened is recorded and the dashboard returns the member to it                          |
| Content issue reporting | Recorded against the item, not merely acknowledged (FR-414)                                          |

---

## 4. Executed checks

Run on 2026-12-22 against the Phase 3 tree. Results as observed.

| Check              | Command               | Result                         |
| ------------------ | --------------------- | ------------------------------ |
| Type check         | `npm run typecheck`   | **Pass** — no errors           |
| Lint               | `npm run lint`        | **Pass** — no diagnostics      |
| Unit and component | `npm test`            | **Pass** — 10 files, 119 tests |
| Browser tests      | `npx playwright test` | **Pass** — 100 of 100          |
| Production build   | `npm run build`       | **Pass**                       |

### What the new tests cover

- **Progress engine (20 unit tests)** — weighting across components, renormalisation when a
  course has no quizzes or no project, a failed quiz counting as recorded but not complete,
  optional items counting towards progress but not completion, module unlocking, the reason
  a module is locked, the current item, and a course with no items at all.
- **Learning integration (14 tests)** — the dashboard's resume card and deadline ordering,
  real instructor feedback, the empty state for a member with no enrolments, My Courses
  grouping, enrolment blocked by an unmet prerequisite, successful enrolment, locked modules
  with reasons, lesson rendering with resources, completing an item and seeing the figure
  recomputed, a locked item refusing to show content, and the roadmap.
- **Browser (11 new)** — journey J2 end to end, journey J7 proving one completion changes
  the course page, My Courses and the dashboard, notes surviving a reload, bookmarking,
  copying code, prerequisites, and journey J9 completing a lesson at 360px.

### Bundle sizes (gzipped)

| Chunk                       | Size     | Loaded by                      |
| --------------------------- | -------- | ------------------------------ |
| `index` (shared)            | 175.0 kB | every route                    |
| `auth.schema` (Zod)         | 38.7 kB  | form routes only               |
| `student-dashboard`         | 3.7 kB   | `/app`                         |
| `lesson-workspace`          | 5.8 kB   | `/learn/*`                     |
| `CartesianChart` (Recharts) | 105.3 kB | chart panels only, after paint |

Critical path per route is roughly **179 kB** (dashboard) to **214 kB** (registration),
against the 250 kB budget in NFR-005. The shared chunk has grown with each phase and will
need splitting before Phase 6 — tracked as B-903.

### Not executed, with reasons

| Check                          | Reason                                                                                                    |
| ------------------------------ | --------------------------------------------------------------------------------------------------------- |
| Screen-reader passes           | Needs a human listening.                                                                                  |
| Firefox and Safari             | Only Chromium is installed in this environment.                                                           |
| Real-device testing on Android | No device available here.                                                                                 |
| Quiz, lab and assignment flows | Phase 4. The items exist in the curriculum and count towards progress, but their interfaces do not exist. |

---

## 5. Important design decisions

Added in Phase 3 (full reasoning in `docs/decisions.md`):

- **ADR-017** Lesson content is typed blocks rather than HTML or Markdown: no injection
  risk, consistent rendering, and an explicit set of what an author may produce.
- **ADR-018** Per-item state is remounted rather than synchronised — the notes panel is
  keyed by item id, which removes a whole class of stale-draft bug.

The progress rules themselves were decided in **ADR-010**: computed on read, never stored.

---

## 6. Current blockers

None blocking Phase 3 completion.

| Item                                       | Needed by | Default if unanswered                      |
| ------------------------------------------ | --------- | ------------------------------------------ |
| Official club branding (colours, wordmark) | Phase 5   | Current palette and temporary wordmark     |
| Real course content                        | Phase 5   | Demonstration content, one course authored |
| ESLint vs oxlint (ADR-007)                 | Any time  | oxlint stays                               |

---

## 7. Known limitations at the end of Phase 3

1. Quizzes, labs and assignments appear in the curriculum and count towards progress, but
   opening one shows an honest note that its interface arrives in Phase 4. A member can mark
   one complete, which is how progress propagation can be demonstrated today.
2. Only JavaScript Programming is authored end to end. Other courses have outlines; an
   unauthored lesson says so rather than showing placeholder text.
3. Graded submissions are seeded, not created. Submitting and resubmitting is Phase 4.
4. The instructor and administration dashboards still read `src/mocks/preview` (B-217);
   Phases 5 and 6 move them onto the service layer.
5. The resume point records the item, and the scroll ratio is stored but not yet restored on
   load — the lesson opens at the top.
6. Progress weighting is configurable in the engine but no interface exposes it yet.
7. Notification counts in the top bar are still placeholder figures.

---

## 8. Relevant implementation files

| Path                                    | Purpose                                         |
| --------------------------------------- | ----------------------------------------------- |
| `src/features/progress/lib/progress.ts` | The progress and unlocking engine               |
| `src/types/learning.ts`                 | Learning domain models                          |
| `src/mocks/data/lessons.ts`             | Authored lesson content                         |
| `src/mocks/data/activity.ts`            | Enrolments, completions, deadlines, submissions |
| `src/mocks/handlers/learning.ts`        | Enrolment, curriculum, completion, dashboard    |
| `src/features/learning/`                | Hooks and the course, catalogue and path pages  |
| `src/features/lessons/`                 | The learning workspace                          |
| `src/features/dashboard/`               | The student dashboard                           |
| `e2e/learning.spec.ts`                  | Journeys J2, J7 and J9                          |

---

## 9. Phase review format

1. **Completed work** · 2. **Screens and features** · 3. **Engineering decisions** ·
2. **Testing results** · 5. **How I can review** · 6. **Remaining issues** ·
3. **Next phase** · 8. **Approval status**

Then stop and wait for `APPROVE PHASE [N] AND CONTINUE`, `REVISE PHASE [N]`, or
`PAUSE DEVELOPMENT`.
