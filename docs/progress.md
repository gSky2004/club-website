# Project Progress

**Current phase:** Phase 5 — Instructor workspace
**Phase 5 status:** Complete, awaiting review
**Approved phases:** Phase 0, Phase 1, Phase 2, Phase 3, Phase 4, Phase 5
**Next approved task:** none — Phase 6 requires explicit approval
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
| 5     | Instructor workspace                    | Complete — awaiting review   |
| 6     | Administration and MVP completion       | Not started — needs approval |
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
- **Phase 4** — the grading engine, all seven question types, the quiz runner and results,
  assignments, labs, challenges, submission history, progress analytics and notifications.

## 3. Completed in Phase 5

| Area                 | Output                                                                                               |
| -------------------- | ---------------------------------------------------------------------------------------------------- |
| Teaching dashboard   | Rebuilt on real records: queue, courses, flagged students, marked-this-week (closes B-217 for it)    |
| Course builder       | Meta, objectives, prerequisites, modules and items with reordering, delete guards, publish checklist |
| Lesson editor        | All seven content block types, summary, resource manager                                             |
| Quiz builder         | Settings, question editor for every type, reorder, bank import, save-to-bank                         |
| Question bank        | Search and filter, reuse by copy, usage count, delete                                                |
| Assignment builder   | Brief, requirements, rubric with weight validation, deadline, late policy, submission types          |
| Lab builder          | Objectives, tools, steps with expected results and hints, checklist, deliverables                    |
| Challenge builder    | Create and edit, difficulty, technologies, examples, constraints, hints, XP                          |
| Review queue         | Assignments, labs, challenges and quizzes needing a human, longest wait first, filters               |
| Grading              | Rubric marking, direct scoring, mandatory feedback, request changes, one mark per version            |
| Written-answer marks | Per-question marking beside the model answer; settles the score and the student's progress           |
| Student monitoring   | Per-enrolment progress, average, pending work, flags with the reason                                 |
| Announcements        | Posted per course, notifying every enrolled student                                                  |
| Unsaved changes      | Browser warning plus an exit confirmation on every builder                                           |
| Draft preview        | The author and administrators can open an unpublished course; everyone else gets 404                 |

### Phase 4 revisions completed first

- The flaky `auth-flows` test: per-query timeouts were 5 s against a 20 s test timeout, so the
  suite failed under load. All three integration suites now share a 15 s query timeout.
- `npm run format:check` was failing on seven files and was not in the check table. Formatted,
  and the check is now run as part of every phase.
- The curriculum lock (ADR-021) covered only read paths. `submitAssignment`, `submitLab`,
  `setLabChecklistItem` and `revealLabHint` now run it too.
- The test named for that lock was passing on a 404: it used an item id that does not exist.
  It now opens a genuinely locked assignment and asserts the reason.

---

## 4. Executed checks

Run on 2026-12-23 against the Phase 5 tree. Results as observed.

| Check              | Command                | Result                              |
| ------------------ | ---------------------- | ----------------------------------- |
| Type check         | `npm run typecheck`    | **Pass** — no errors                |
| Lint               | `npm run lint`         | **Pass** — 0 diagnostics, 167 files |
| Formatting         | `npm run format:check` | **Pass** — added to the routine     |
| Unit and component | `npm test`             | **Pass** — 14 files, 216 tests      |
| Browser tests      | `npx playwright test`  | **Pass** — 163 of 163               |
| Production build   | `npm run build`        | **Pass**                            |

### What the new tests cover

- **Marking (17 unit tests)** — rubric weights, weighting to an assignment total, an unmarked
  criterion counting as zero rather than full marks, bounds, and the settled quiz percentage
  including the case that proves it is not the provisional one.
- **Instructor integration (28 tests)** — a student kept out of the workspace; one
  instructor refused another's course, submission and announcement; the queue's contents and
  order; marking an assignment through the interface and the mark reaching the student's
  record and notifications; feedback refused when empty; a second mark on one version
  refused; changes requested reopening submission while version 1 stays intact; written
  answers marked and settled; publish blockers; the full empty-draft-to-published path;
  deletion refused once a student has a record; rubric and question validation; a banked
  question copied rather than referenced; monitoring flags; announcements.
- **Browser (33 new, including 26 preview captures)** — scenario 4 end to end, scenario 5
  across two versions, scenario 6 from `New course` to a student finding it in the catalogue,
  written-answer marking settling a provisional score, and the monitoring and announcement
  screens.

### Scenario coverage from §16 of the brief

| Scenario              | Covered by                                                           |
| --------------------- | -------------------------------------------------------------------- |
| 4 — Assignment        | `e2e/instructor.spec.ts` scenario 4 — **now complete on both sides** |
| 5 — Resubmission      | `e2e/instructor.spec.ts` scenario 5 — instructor and student halves  |
| 6 — Course publishing | `e2e/instructor.spec.ts` scenario 6 — draft to catalogue             |
| 7 — Progress tracking | A mark moves the student's completion, dashboard and analytics       |
| 8 — Authorisation     | A student at `/teach`, and cross-instructor refusals in the service  |

Scenarios 1, 2, 3, 9 and 10 remain covered by the earlier phases. Scenario 6's final step —
an administrator assigning an instructor to a course — is Phase 6.

### Bundle sizes (gzipped)

| Chunk                       | Size     | Loaded by                      |
| --------------------------- | -------- | ------------------------------ |
| `index` (shared)            | 158.3 kB | every route                    |
| stylesheet                  | 14.4 kB  | every route                    |
| `auth.schema` (Zod)         | 38.7 kB  | form routes only               |
| `latency` + `transport`     | 43.7 kB  | first API call (mock only)     |
| `CartesianChart` (Recharts) | 105.3 kB | chart panels only, after paint |

The critical path is **172.7 kB**, and 211.4 kB on form routes, against the 250 kB budget in
NFR-005 — down from 205.6 kB at the end of Phase 4, because the mock backend no longer sits in
the shared chunk (ADR-026). B-903 is closed.

### Not executed, with reasons

| Check                          | Reason                                                                         |
| ------------------------------ | ------------------------------------------------------------------------------ |
| Screen-reader passes           | Needs a human listening.                                                       |
| Firefox and Safari             | Only Chromium is installed in this environment.                                |
| Real-device testing on Android | No device available here.                                                      |
| Automated code evaluation      | Needs an approved isolated environment (constraint C-6).                       |
| Concurrent editing             | Two instructors editing one course is untested; the mock store is single-user. |

---

## 5. Important design decisions

Added in Phase 5 (full reasoning in `docs/decisions.md`):

- **ADR-022** Grading is a decision plus feedback, and feedback is mandatory, including on a
  pass. A second mark on the same version is refused.
- **ADR-023** A draft cannot be published until its curriculum is complete; the same checklist
  drives the builder and the refusal.
- **ADR-024** The question bank stores copies. Importing one into a quiz copies it, so a paper
  a student has already sat cannot change under them.
- **ADR-025** A human's marks settle the paper over the whole total; the provisional score
  never becomes the grade.
- **ADR-026** The mock backend is imported on demand, which took the shared chunk from 204 kB
  to 158 kB.

Two defects were found and fixed while building this phase, both worth recording:

- The mock transport returned the store's own objects, so grading mutated the object React
  Query already held. The data changed without its identity changing and the screen kept the
  stale render. Every response is now a copy, as it would be over HTTP.
- A select-all question lost the first of two quick taps, because each toggle was computed
  from the rendered answer rather than the latest one. The runner now composes toggles.

---

## 6. Current blockers

None blocking Phase 5 completion.

| Item                                       | Needed by | Default if unanswered                      |
| ------------------------------------------ | --------- | ------------------------------------------ |
| Official club branding (colours, wordmark) | Phase 6   | Current palette and temporary wordmark     |
| Real course content                        | Phase 6   | Demonstration content, one course authored |
| ESLint vs oxlint (ADR-007)                 | Any time  | oxlint stays                               |

---

## 7. Known limitations at the end of Phase 5

1. In-app navigation away from a dirty editor is confirmed only on the editor's own exit
   link; blocking every route change needs a data router (B-512).
2. A draft previewed as a student looks exactly like a published course; there is no "draft"
   banner on it (B-513).
3. File resources are a label, a kind, a note and a URL. Storing a file is a backend
   obligation, so nothing here pretends to accept an upload.
4. Instructors cannot assign themselves to a course they do not own; assignment is an
   administrator's job in Phase 6.
5. The administration dashboard still reads `src/mocks/preview` and its membership badge is
   still a fixed number (B-217, B-514). Phase 6 owns both.
6. Challenge experience points are awarded on acceptance, once per challenge, but there is no
   level or leaderboard to spend them in until Phase 7.
7. Marking is one submission at a time. A queue this shape invites bulk actions (B-515).
8. Two instructors editing the same course at once is untested and the mock store has no
   conflict handling.

---

## 8. Relevant implementation files

| Path                                     | Purpose                                           |
| ---------------------------------------- | ------------------------------------------------- |
| `src/mocks/handlers/instructor.ts`       | Authoring, review, grading and monitoring         |
| `src/mocks/handlers/shared.ts`           | Membership, permission, ownership and lock guards |
| `src/features/instructor/lib/marking.ts` | Rubric and settled-score arithmetic               |
| `src/types/instructor.ts`                | Builder, review and monitoring models             |
| `src/features/instructor/pages/`         | Dashboard, courses, builders, review, students    |
| `src/features/instructor/components/`    | Question editor, resource manager, queue row      |
| `src/mocks/data/cohort.ts`               | The teaching cohort and the work waiting on it    |
| `src/mocks/data/question-bank.ts`        | Seeded reusable questions                         |
| `e2e/instructor.spec.ts`                 | Scenarios 4, 5 and 6                              |

---

## 9. Phase review format

1. **Completed work** · 2. **Screens and features** · 3. **Engineering decisions** ·
2. **Testing results** · 5. **How I can review** · 6. **Remaining issues** ·
3. **Next phase** · 8. **Approval status**

Then stop and wait for `APPROVE PHASE [N] AND CONTINUE`, `REVISE PHASE [N]`, or
`PAUSE DEVELOPMENT`.
