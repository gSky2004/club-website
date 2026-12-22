# Project Progress

**Current phase:** Phase 1 — Visual design and interactive prototype
**Phase 1 status:** Complete, awaiting review
**Approved phases:** Phase 0, Phase 1
**Next approved task:** none — Phase 2 requires explicit approval
**Last updated:** 2026-12-22

---

## 1. Phase status

| Phase | Name                                   | Status                      |
| ----- | -------------------------------------- | --------------------------- |
| 0     | Discovery and requirements             | Complete — approved         |
| 1     | Visual design and interactive prototype| Complete — awaiting review  |
| 2     | Frontend foundation and authentication | Not started — needs approval|
| 3     | Student learning experience            | Not started                 |
| 4     | Assessments and practice               | Not started                 |
| 5     | Instructor workspace                   | Not started                 |
| 6     | Administration and MVP completion      | Not started                 |
| 7     | Community and gamification             | Not started                 |
| 8     | Projects and career development        | Not started                 |
| 9     | Quality assurance and delivery         | Not started                 |

---

## 2. Completed in Phase 0

| Task                      | Output                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------- |
| Repository inspection     | Directory was empty; no existing code or architecture to preserve                             |
| Requirements analysis     | `docs/requirements.md` — 104 functional, 14 non-functional requirements                       |
| Actors and permissions    | 7 actors; 45-permission role matrix in `docs/information-architecture.md` §3                  |
| User stories              | `docs/user-stories.md` — 32 stories with acceptance criteria                                  |
| Business rules            | `docs/business-rules.md` — BR-001 to BR-103                                                   |
| Information architecture  | Sitemap, route table, navigation model, content hierarchy                                     |
| User journeys             | `docs/user-journeys.md` — the 10 critical acceptance scenarios                                |
| Risks and dependencies    | `docs/requirements.md` §7, §8 — 6 dependencies, 16 edge cases                                 |
| MVP and future scope      | `docs/backlog.md` — phases 1–9, priority-tagged                                               |
| Frontend architecture     | `docs/frontend-architecture.md`                                                               |
| API contracts             | `docs/api-contracts.md` — endpoints, payloads, errors, 16 backend enforcement obligations     |
| Design direction          | `docs/design-system.md`                                                                       |
| Toolchain                 | Vite + React 19 + TypeScript strict, Tailwind v4, oxlint, Prettier, Vitest, Playwright        |

## 3. Completed in Phase 1

| Task                      | Output                                                                                        |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| Design tokens             | `src/styles/tokens.css` — colour, type, spacing, radius, elevation, motion, light and dark      |
| Tailwind token exposure   | `src/index.css` — semantic utilities (`bg-surface`, `text-ink`, `border-line`) and a type scale |
| Typography                | Self-hosted variable subsets: Inter, Plus Jakarta Sans, JetBrains Mono                          |
| Theme management          | `ThemeProvider` plus an inline pre-paint script; preference persisted, system default honoured  |
| Interface primitives      | Button, Badge, Card, Input, Progress, Avatar, Skeleton, Separator, Tabs, Table, Dialog, Sheet, Tooltip |
| Shared components         | PageHeader, SectionHeader, CodeBlock, EmptyState, ErrorState, RouteFallback                     |
| Navigation                | Sidebar with collapse, TopBar with breadcrumbs and workspace switcher, mobile drawer, bottom nav |
| Charts                    | ActivityChart and CompletionChart, themed, each with a tabular alternative                      |
| Layouts                   | PublicLayout, AppLayout, and the dedicated learning workspace layout                            |
| Prototype: home page      | `src/features/public-site/pages/home-page.tsx`                                                  |
| Prototype: student dashboard | `src/features/dashboard/pages/student-dashboard.tsx`                                         |
| Prototype: learning workspace | `src/features/lessons/pages/lesson-workspace.tsx`                                            |
| Prototype: instructor dashboard | `src/features/instructor/pages/instructor-dashboard.tsx`                                   |
| Prototype: admin dashboard | `src/features/administration/pages/admin-dashboard.tsx`                                        |
| Prototype content         | `src/mocks/preview/` — fictional courses, deadlines, feedback, queues, membership requests      |
| Responsive verification   | `e2e/responsive.spec.ts` — 39 Playwright checks                                                 |
| Previews                  | `docs/previews/` — desktop and mobile captures, plus two dark-theme captures                    |

---

## 4. Executed checks

Run on 2026-12-22 against the Phase 1 tree. Results as observed.

| Check            | Command                 | Result                                                      |
| ---------------- | ----------------------- | ----------------------------------------------------------- |
| Type check       | `npm run typecheck`     | **Pass** — no errors                                         |
| Lint             | `npm run lint`          | **Pass** — no diagnostics (oxlint 1.99.0)                    |
| Unit + component | `npm test`              | **Pass** — 5 files, 45 tests                                 |
| Production build | `npm run build`         | **Pass** — 2.0s                                              |
| Responsive / E2E | `npx playwright test`   | **Pass** — 39 of 39 (5 screens × 6 widths, plus 9 behaviours) |
| Formatting       | `npx prettier --write`  | Applied to all sources and documents                          |

### Bundle sizes (gzipped)

| Chunk                      | Size      | Loaded by                      |
| -------------------------- | --------- | ------------------------------ |
| `index` (React, Router, Radix) | 135.29 kB | every route                |
| `index.css`                | 13.07 kB  | every route                    |
| `home-page`                | 5.30 kB   | `/`                            |
| `student-dashboard`        | 3.31 kB   | `/app`                         |
| `instructor-dashboard`     | 2.56 kB   | `/teach`                       |
| `admin-dashboard`          | 3.67 kB   | `/admin`                       |
| `lesson-workspace`         | 5.33 kB   | `/learn/*`                     |
| `CartesianChart` (Recharts)| 105.33 kB | chart panels only, after paint |
| `activity-chart`           | 9.39 kB   | student dashboard, after paint |
| `completion-chart`         | 17.69 kB  | admin dashboard, after paint   |

Critical path per route is roughly **141 kB** (home) to **152 kB** (admin) gzipped, against the
250 kB budget in NFR-005. Recharts is deliberately outside that path (ADR-012).

### Accessibility checks performed

- Contrast: all token pairs asserted numerically in both themes (45 unit tests).
- Keyboard: skip link is the first focusable element and moves focus to `main`; dialogs trap
  focus, close on `Escape` and restore focus; the sidebar, drawer and switcher are reachable.
- Status is always text plus icon, never colour alone.
- Charts carry a screen-reader table; icon-only controls carry labels.
- `prefers-reduced-motion` reduces every transition to ~1ms.

### Not executed, with reasons

| Check                          | Reason                                                              |
| ------------------------------ | ------------------------------------------------------------------- |
| Screen-reader passes (NVDA, VoiceOver) | Needs a human listening; automated checks cannot replace it. |
| Firefox and Safari             | Only Chromium is installed; layout uses no engine-specific features but this is unverified. |
| Real-device testing on Android | No device available in this environment.                            |
| Integration tests of flows     | Features are prototypes; real flows arrive with the service layer in Phase 2. |
| Lighthouse / field performance | Meaningful only once the app serves real data.                      |

---

## 5. Important design decisions

Full reasoning in `docs/decisions.md`. Added in Phase 1:

- **ADR-011** Radix primitives under the shadcn/ui pattern rather than the shadcn CLI.
- **ADR-012** Code splitting at the route and again at the chart, to meet the bundle budget.
- **ADR-013** A scroll container holding screen-reader-only text must be positioned — this was a
  real defect that overflowed `/teach` and `/admin` at 768px and 1024px.

Carried from Phase 0: ADR-001 to ADR-010, including the two contrast corrections in ADR-006.

---

## 6. Current blockers

None blocking Phase 1 completion.

**Awaiting a decision:**

| Item                                       | Needed by | Default if unanswered                       |
| ------------------------------------------ | --------- | ------------------------------------------- |
| Official club branding (colours, wordmark) | Phase 2   | Current palette and temporary wordmark      |
| Platform display name confirmation         | Phase 2   | "DIT Software Club" via `VITE_PLATFORM_NAME`|
| ESLint vs oxlint (ADR-007)                 | Any time  | oxlint stays                                |
| Real course content                        | Phase 3   | Demonstration content                       |

---

## 7. Relevant implementation files

| Path                              | Purpose                                              |
| --------------------------------- | ---------------------------------------------------- |
| `src/styles/tokens.css`           | Design tokens, light and dark                        |
| `src/index.css`                   | Tailwind entry, token exposure, type scale, base layer |
| `src/components/ui/`              | Interface primitives                                 |
| `src/components/navigation/`      | Sidebar, top bar, mobile nav, wordmark, theme toggle  |
| `src/components/feedback/`        | Empty, error and loading states                      |
| `src/components/charts/`          | Themed charts with tabular alternatives              |
| `src/app/layouts/`                | Public and authenticated shells                      |
| `src/app/router/`                 | Route tree and navigation model                      |
| `src/features/*/pages/`           | The five prototype screens                           |
| `src/mocks/preview/`              | Prototype content, replaced by the service layer in Phase 2 |
| `e2e/responsive.spec.ts`          | Responsive and behaviour verification                |
| `e2e/previews.spec.ts`            | Preview capture                                      |
| `docs/previews/`                  | Desktop and mobile captures                          |

---

## 8. Known limitations at the end of Phase 1

1. Prototype pages read `src/mocks/preview` directly. This breaks the rule that components never
   import datasets; it is deliberate for the prototype and is removed in Phase 2 when the service
   layer lands.
2. There is no authentication, no route guard and no real session. The workspace switcher moves
   between workspaces without checking anything.
3. Only five screens exist. Every other route in the information architecture renders an honest
   "not built yet" page naming the phase that builds it.
4. The `/preview` index is a review aid, not part of the product; it is removed once the real
   routes exist.
5. Charts use demonstration figures. No figure on any screen reflects real club data.

---

## 9. Phase review format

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
