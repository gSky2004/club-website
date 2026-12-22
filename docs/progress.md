# Project Progress

**Current phase:** Phase 0 — Project discovery and requirements
**Phase 0 status:** Complete, awaiting review
**Approved phases:** none yet
**Next approved task:** none — Phase 1 requires explicit approval
**Last updated:** 2026-12-22

---

## 1. Phase status

| Phase | Name                                    | Status                       |
| ----- | --------------------------------------- | ---------------------------- |
| 0     | Discovery and requirements              | Complete — awaiting review   |
| 1     | Visual design and interactive prototype | Not started — needs approval |
| 2     | Frontend foundation and authentication  | Not started                  |
| 3     | Student learning experience             | Not started                  |
| 4     | Assessments and practice                | Not started                  |
| 5     | Instructor workspace                    | Not started                  |
| 6     | Administration and MVP completion       | Not started                  |
| 7     | Community and gamification              | Not started                  |
| 8     | Projects and career development         | Not started                  |
| 9     | Quality assurance and delivery          | Not started                  |

---

## 2. Completed in Phase 0

| Task                             | Output                                                                                                        |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Inspect existing repository      | Directory was empty; no existing code, dependencies or architecture to preserve                               |
| Identify reusable components     | None existed                                                                                                  |
| Requirements analysis            | `docs/requirements.md` — 104 functional requirements across 18 groups, 14 non-functional requirements         |
| Actors and permissions           | 7 actors; 45-permission role matrix in `docs/information-architecture.md` §3                                  |
| User stories                     | `docs/user-stories.md` — 32 stories with acceptance criteria                                                  |
| Business rules                   | `docs/business-rules.md` — 103 rules, BR-001 to BR-103                                                        |
| Information architecture         | Sitemap, route table, navigation model, content hierarchy                                                     |
| User journeys                    | `docs/user-journeys.md` — 10 journeys matching the critical acceptance scenarios                              |
| Technical risks and dependencies | `docs/requirements.md` §7, §8 — 6 dependencies, 16 edge cases                                                 |
| MVP and future scope             | `docs/backlog.md` — phases 1–9, priority-tagged                                                               |
| Frontend architecture            | `docs/frontend-architecture.md`                                                                               |
| API contracts                    | `docs/api-contracts.md` — endpoints, payloads, errors, 16 backend enforcement obligations                     |
| Design direction                 | `docs/design-system.md` — tokens, typography, spacing, component language                                     |
| Decision record                  | `docs/decisions.md` — ADR-001 to ADR-010                                                                      |
| Test strategy                    | `docs/testing.md`                                                                                             |
| Toolchain                        | Vite + React 19 + TypeScript strict, Tailwind v4, oxlint, Prettier, Vitest, Playwright installed and verified |
| Design tokens                    | `src/styles/tokens.css` — light and dark, contrast validated                                                  |
| Contrast guard                   | `src/lib/contrast.ts` and its test suite enforcing WCAG 2.2 AA on every token pair                            |

---

## 3. Executed checks

Run on 2026-12-22 against the Phase 0 tree. Results as observed, not as expected.

| Check            | Command                | Result                                                                              |
| ---------------- | ---------------------- | ----------------------------------------------------------------------------------- |
| Type check       | `npm run typecheck`    | **Pass** — no errors (after removing `baseUrl`, removed in TypeScript 7)            |
| Lint             | `npm run lint`         | **Pass** — no diagnostics (oxlint 1.99.0)                                           |
| Unit tests       | `npm test`             | **Pass** — 1 file, 32 tests                                                         |
| Production build | `npm run build`        | **Pass** — 467ms; JS 219.44 kB raw / **68.63 kB gzip**, CSS 13.72 kB / 3.78 kB gzip |
| Formatting       | `npx prettier --write` | Applied to all sources and documents                                                |

Against the NFR-005 budget of 250 kB gzipped for the initial route, the current baseline is
68.63 kB. This is a toolchain baseline only — it carries no application code.

### Not executed, with reasons

| Check                                            | Reason                                                                      |
| ------------------------------------------------ | --------------------------------------------------------------------------- |
| Component and integration tests                  | No components exist yet; they arrive with Phase 1 and 2                     |
| Playwright end-to-end                            | No application routes exist yet; Playwright browsers are not yet downloaded |
| Browser console inspection                       | No application UI to exercise                                               |
| Responsive verification at the six target widths | No application UI to measure                                                |
| Light/dark visual review                         | Tokens are validated numerically; visual review is a Phase 1 task           |
| Screen-reader verification                       | Requires real interfaces                                                    |

---

## 4. Important design decisions

Full reasoning in `docs/decisions.md`.

1. **ADR-001** Vite + React 19 + TypeScript with extra strictness (`noUncheckedIndexedAccess`,
   `exactOptionalPropertyTypes`).
2. **ADR-002** Tailwind v4 with semantic CSS custom properties; theming via `data-theme`.
3. **ADR-003** Feature-based structure.
4. **ADR-004** Routes namespaced by workspace: `/app`, `/teach`, `/admin`, `/learn`.
5. **ADR-005** Dedicated learning-workspace layout.
6. **ADR-006** Accent darkened to `#0F766E` and a separate control-border token introduced,
   because the supplied accent measured 3.74:1 and the supplied border 1.24:1.
7. **ADR-007** oxlint kept instead of ESLint — a deviation from the brief, reversible on request.
8. **ADR-008** No Zustand until a concrete need appears.
9. **ADR-009** Mock API behind a transport switch, single in-memory store.
10. **ADR-010** Progress computed on read, never stored as a percentage.

---

## 5. Current blockers

None blocking Phase 0 completion.

**Awaiting a decision before the phases that need them:**

| Item                                       | Needed by | Default if unanswered                                  |
| ------------------------------------------ | --------- | ------------------------------------------------------ |
| Official club branding (colours, wordmark) | Phase 1   | Starting palette and temporary wordmark, as documented |
| Confirmation of the platform display name  | Phase 1   | "DIT Software Club" via `VITE_PLATFORM_NAME`           |
| ESLint vs oxlint (ADR-007)                 | Any time  | oxlint stays                                           |
| Real course content                        | Phase 3   | Demonstration content, one course complete end to end  |

---

## 6. Relevant implementation files

| Path                                                      | Purpose                                    |
| --------------------------------------------------------- | ------------------------------------------ |
| `AGENTS.md`                                               | Conventions and phase workflow             |
| `docs/`                                                   | All project documentation                  |
| `src/styles/tokens.css`                                   | Design tokens, light and dark              |
| `src/index.css`                                           | Tailwind entry, token exposure, base layer |
| `src/lib/contrast.ts`                                     | WCAG contrast utility                      |
| `src/lib/contrast.test.ts`                                | Token contrast guard                       |
| `src/App.tsx`                                             | Phase 0 placeholder — replaced in Phase 1  |
| `src/tests/setup.ts`                                      | Test environment setup                     |
| `vite.config.ts`, `vitest.config.ts`, `tsconfig.app.json` | Toolchain configuration                    |
| `.env.example`                                            | Configuration template, placeholders only  |

---

## 7. Phase review format

Every phase ends with a report in this structure:

1. **Completed work** — deliverables
2. **Screens and features** — pages, interactions, routes
3. **Engineering decisions** — decisions and assumptions
4. **Testing results** — executed, passed, failed, not executed with reasons
5. **How I can review** — commands, URL, routes, demo accounts, workflows to test
6. **Remaining issues** — limitations, bugs, deferrals
7. **Next phase** — name and scope
8. **Approval status** — `PHASE [N] COMPLETED — AWAITING YOUR REVIEW`

Then stop and wait for `APPROVE PHASE [N] AND CONTINUE`, `REVISE PHASE [N]`, or
`PAUSE DEVELOPMENT`.
