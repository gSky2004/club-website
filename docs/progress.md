# Project Progress

**Current phase:** Phase 2 — Frontend foundation and authentication
**Phase 2 status:** Complete, awaiting review
**Approved phases:** Phase 0, Phase 1, Phase 2
**Next approved task:** none — Phase 3 requires explicit approval
**Last updated:** 2026-12-22

---

## 1. Phase status

| Phase | Name                                    | Status                       |
| ----- | --------------------------------------- | ---------------------------- |
| 0     | Discovery and requirements              | Complete — approved          |
| 1     | Visual design and interactive prototype | Complete — approved          |
| 2     | Frontend foundation and authentication  | Complete — awaiting review   |
| 3     | Student learning experience             | Not started — needs approval |
| 4     | Assessments and practice                | Not started                  |
| 5     | Instructor workspace                    | Not started                  |
| 6     | Administration and MVP completion       | Not started                  |
| 7     | Community and gamification              | Not started                  |
| 8     | Projects and career development         | Not started                  |
| 9     | Quality assurance and delivery          | Not started                  |

---

## 2. Completed in Phase 0

Requirements analysis (104 functional, 14 non-functional), 7 actors, a 45-permission role
matrix, 103 business rules, 32 user stories, the 10 critical journeys, the information
architecture, the proposed frontend architecture, the API contracts with 16 backend
enforcement obligations, the design direction and the development roadmap. Full detail in
the documents listed in §7.

## 3. Completed in Phase 1

Design tokens in light and dark with contrast enforced by tests, self-hosted typography,
13 interface primitives built on Radix under the shadcn/ui pattern, the navigation shell,
themed charts with tabular alternatives, and five interactive prototype screens.

## 4. Completed in Phase 2

| Area                   | Output                                                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Domain models          | `src/types/` — user, roles, membership, onboarding, catalogue, events, projects, certificates                                                                                   |
| Permission model       | `src/lib/permissions.ts` — the matrix from the information architecture, with tests                                                                                             |
| Validation             | `src/schemas/auth.schema.ts` — registration, login, recovery, onboarding, contact, certificate codes                                                                            |
| Service abstraction    | `src/services/api/client.ts` — one client, transport chosen by configuration (mock today, HTTP later)                                                                           |
| Error model            | `ApiError` with a code taxonomy matching `docs/api-contracts.md` §1.2                                                                                                           |
| Mock backend           | `src/mocks/` — one in-memory store, per-domain handlers, path-matched routing, local persistence                                                                                |
| Network simulation     | Configurable latency and failure rate, so loading, error and retry states can be reviewed on demand                                                                             |
| Query layer            | TanStack Query with centralised keys and a retry policy that does not retry a 404 or a validation failure                                                                       |
| Session                | `AuthProvider` over the query cache; no password or token is ever held client-side                                                                                              |
| Route guards           | `RequireAuth` → `RequireActive` → `RequireOnboarded` → `RequirePermission`, composed per route subtree                                                                          |
| Authentication screens | Sign in, registration, email verification, forgot password, reset password                                                                                                      |
| Membership screens     | Pending, rejected, suspended, and the not-authorised page                                                                                                                       |
| Onboarding             | Four-step resumable wizard: profile, interests, level, learning path                                                                                                            |
| Role-aware navigation  | Workspace switcher showing only the workspaces a member's roles allow; sign-out in the top bar                                                                                  |
| Demo session           | Development-only panel: account switcher, simulated network, reset demo data, and `?demo=` links                                                                                |
| Public site            | Home, about, learning paths and detail, catalogue with search/filter/sort/pagination, course detail, projects, events with registration, certificate verification, contact, 404 |
| Form primitives        | Field, Select, Textarea, Checkbox, CheckboxChip, RadioCard, Alert, Toast, Pagination                                                                                            |

---

## 5. Executed checks

Run on 2026-12-22 against the Phase 2 tree. Results as observed.

| Check              | Command               | Result                       |
| ------------------ | --------------------- | ---------------------------- |
| Type check         | `npm run typecheck`   | **Pass** — no errors         |
| Lint               | `npm run lint`        | **Pass** — no diagnostics    |
| Unit and component | `npm test`            | **Pass** — 8 files, 85 tests |
| Browser tests      | `npx playwright test` | **Pass** — 63 of 63          |
| Production build   | `npm run build`       | **Pass**                     |

### What the tests cover

- **Unit** — permission resolution across roles, contrast of every token pair, registration
  and login validation rules including phone and password formats.
- **Integration** (17 tests, against the real provider stack and the mock services) —
  unauthenticated redirect to sign-in, a student blocked from `/teach` and `/admin` with no
  administrative data rendered, each membership state, onboarding resumption, sign-in failure
  that does not reveal which half was wrong, registration creating a pending membership,
  duplicate email reported on the email field, input preserved through validation failure, and
  a failed request showing an error with a retry action.
- **Browser** (63 checks) — journeys J1 and J8 end to end, membership states, catalogue
  search and empty state, drafts never listed, plus the Phase 1 responsive matrix: five
  screens at 360, 390, 768, 1024, 1366 and 1440px in both themes.

### Bundle sizes (gzipped)

| Chunk                                 | Size     | Loaded by                      |
| ------------------------------------- | -------- | ------------------------------ |
| `index` (React, Router, Query, Radix) | 163.6 kB | every route                    |
| `index.css`                           | ~13 kB   | every route                    |
| `auth.schema` (Zod + schemas)         | 38.7 kB  | form routes only               |
| `home-page`                           | 4.3 kB   | `/`                            |
| `courses-page`                        | 3.5 kB   | `/courses`                     |
| `register-page`                       | 2.8 kB   | `/register`                    |
| `CartesianChart` (Recharts)           | 105.3 kB | chart panels only, after paint |

Critical path per route is roughly **168 kB** (home, catalogue) to **205 kB** (registration,
which pulls in Zod), against the 250 kB budget in NFR-005.

### Not executed, with reasons

| Check                          | Reason                                                            |
| ------------------------------ | ----------------------------------------------------------------- |
| Screen-reader passes           | Needs a human listening; automated checks cannot replace it.      |
| Firefox and Safari             | Only Chromium is installed in this environment.                   |
| Real-device testing on Android | No device available here.                                         |
| Real authentication            | There is no backend. Nothing here verifies a credential (see §8). |
| Email delivery                 | No mail service; verification and reset are interface-only.       |

---

## 6. Important design decisions

Full reasoning in `docs/decisions.md`. Added in Phase 2:

- **ADR-014** The session lives in the query cache rather than component state plus an effect.
- **ADR-015** `?demo=` is resolved inside the session query, before any guard can redirect.
- **ADR-016** Select-driven numeric fields stay strings in the schema and convert at the
  service boundary, so form input and output types match.

Carried forward: ADR-001 to ADR-013.

---

## 7. Current blockers

None blocking Phase 2 completion.

**Awaiting a decision:**

| Item                                       | Needed by | Default if unanswered                        |
| ------------------------------------------ | --------- | -------------------------------------------- |
| Official club branding (colours, wordmark) | Phase 3   | Current palette and temporary wordmark       |
| Platform display name confirmation         | Phase 3   | "DIT Software Club" via `VITE_PLATFORM_NAME` |
| ESLint vs oxlint (ADR-007)                 | Any time  | oxlint stays                                 |
| Real course content                        | Phase 3   | Demonstration content                        |

---

## 8. Known limitations at the end of Phase 2

1. **Nothing here is authentication.** The mock service checks that an account exists and
   that the password is well formed. It verifies no credential, and the guards shape the
   interface only. Every rule is listed in `docs/api-contracts.md` §6 as a backend obligation.
2. There are no passwords in this repository, by design. Any demonstration account signs in
   with any password of valid shape.
3. The Phase 1 dashboards and the learning workspace still read `src/mocks/preview` directly.
   They move onto the service layer as Phases 3 to 6 build them properly (backlog B-217).
4. Email verification and password reset are interface-only; there is no mail service.
5. The `/preview` index and the demo panel are development aids. The demo panel is absent
   from a production build unless `VITE_ENABLE_DEMO_SESSION` is set.
6. Course enrolment is not implemented. The course page sends a member to the catalogue;
   enrolment arrives in Phase 3.
7. Notification counts in the top bar are still placeholder figures from the prototypes.

---

## 9. Relevant implementation files

| Path                        | Purpose                                                   |
| --------------------------- | --------------------------------------------------------- |
| `src/types/`                | Domain models                                             |
| `src/schemas/`              | Zod validation, shared by forms and API payloads          |
| `src/services/`             | API client, error model, per-domain services, query keys  |
| `src/mocks/`                | Seed data, in-memory store, handlers, transport, latency  |
| `src/lib/permissions.ts`    | The permission matrix                                     |
| `src/lib/dates.ts`          | All user-facing date formatting, in the platform timezone |
| `src/features/auth/`        | Session provider, guards, sign-in, registration, recovery |
| `src/features/onboarding/`  | The four-step wizard                                      |
| `src/features/membership/`  | Status pages and the not-authorised page                  |
| `src/features/catalogue/`   | Hooks and the course card                                 |
| `src/features/public-site/` | Every public page                                         |
| `src/app/router/index.tsx`  | The route tree and its guards                             |
| `e2e/`                      | Responsive matrix, authentication journeys, previews      |

---

## 10. Phase review format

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
