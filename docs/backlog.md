# Feature Backlog

Priority: **P0** blocks the MVP · **P1** needed for a complete MVP · **P2** later approved phase ·
**P3** nice to have, unscheduled.

Status: `todo` · `in-progress` · `done` · `deferred`.

---

## Phase 1 — Visual design and interactive prototype

| Id    | Item                                                                                                                    | Priority | Requirements     | Status |
| ----- | ----------------------------------------------------------------------------------------------------------------------- | -------- | ---------------- | ------ |
| B-101 | Token implementation: colour, typography, spacing, radius, elevation, light and dark                                    | P0       | NFR-007, NFR-009 | done   |
| B-102 | Self-hosted font subsets (Inter, Plus Jakarta Sans, JetBrains Mono)                                                     | P0       | NFR-005          | done   |
| B-103 | Core primitives: Button, Badge, Card, Input, Progress, Avatar, Skeleton, Separator, Tabs, Table, Dialog, Sheet, Tooltip | P0       | NFR-007, FR 8.6  | done   |
| B-104 | Feedback components: EmptyState, ErrorState, RouteFallback                                                              | P0       | NFR-014          | done   |
| B-105 | Navigation shell: Sidebar, TopBar, Breadcrumbs, MobileNav, ThemeSwitcher                                                | P0       | FR-110           | done   |
| B-106 | Prototype: public home page                                                                                             | P0       | FR-001           | done   |
| B-107 | Prototype: student dashboard                                                                                            | P0       | FR-2xx           | done   |
| B-108 | Prototype: learning workspace                                                                                           | P0       | FR-407, FR-413   | done   |
| B-109 | Prototype: instructor dashboard                                                                                         | P0       | FR-1001          | done   |
| B-110 | Prototype: admin dashboard                                                                                              | P0       | FR-1101          | done   |
| B-111 | Desktop and mobile previews of each prototype screen                                                                    | P0       | NFR-001          | done   |

## Phase 2 — Foundation and authentication

| Id    | Item                                                                                                             | Priority | Requirements    | Status  |
| ----- | ---------------------------------------------------------------------------------------------------------------- | -------- | --------------- | ------- |
| B-215 | Remaining primitives the forms need: Select, Checkbox, Radio, Switch, Textarea, Toast, Pagination, ConfirmDialog | P0       | NFR-007         | done    |
| B-217 | Every dashboard now reads the service layer; `src/mocks/preview` deleted                                         | P0       | NFR-010         | done    |
| B-216 | Replace direct prototype-data imports with the service layer; remove src/mocks/preview and the /preview index    | P0       | NFR-010         | partial |
| B-201 | Route tree, lazy modules, layouts                                                                                | P0       | IA §2           | done    |
| B-202 | Providers: Query, Theme, Auth, Toast                                                                             | P0       | —               | done    |
| B-203 | API client, error normalisation, service modules                                                                 | P0       | NFR-010         | done    |
| B-204 | Mock store, handlers, latency and failure simulation, demo reset                                                 | P0       | §11             | done    |
| B-205 | Domain models and Zod schemas                                                                                    | P0       | §11             | done    |
| B-206 | Registration with validation                                                                                     | P0       | FR-101, FR-102  | done    |
| B-207 | Login, logout, session resolution                                                                                | P0       | FR-103, FR-109  | done    |
| B-208 | Email verification, forgot and reset password                                                                    | P1       | FR-104, FR-105  | done    |
| B-209 | Membership status pages                                                                                          | P0       | FR-106          | done    |
| B-210 | Onboarding wizard, resumable                                                                                     | P0       | FR-107          | done    |
| B-211 | Route guards and `/unauthorised`                                                                                 | P0       | FR-111, FR-112  | done    |
| B-212 | Role-aware navigation and workspace switcher                                                                     | P0       | FR-110, FR-113  | done    |
| B-213 | Demo session and role switcher (development only)                                                                | P0       | FR-108          | done    |
| B-214 | Public pages: home, about, paths, catalogue, course detail, projects, events, verify, contact, 404               | P0       | FR-001 – FR-010 | done    |

## Phase 3 — Student learning experience

| Id    | Item                                                          | Priority | Requirements    | Status |
| ----- | ------------------------------------------------------------- | -------- | --------------- | ------ |
| B-301 | Student dashboard, all sections, real data                    | P0       | FR-201 – FR-210 | done   |
| B-302 | Learning path index and roadmap with lock reasons             | P0       | FR-301 – FR-306 | done   |
| B-303 | Authenticated catalogue: search, filter, sort                 | P0       | FR-402          | done   |
| B-304 | Course detail and enrolment with prerequisite enforcement     | P0       | FR-403          | done   |
| B-305 | My Courses                                                    | P0       | FR-404          | done   |
| B-306 | Course overview and curriculum navigation                     | P0       | FR-405, FR-406  | done   |
| B-307 | Lesson viewer: rich text, code copy, images, video, resources | P0       | FR-407, FR-415  | done   |
| B-308 | Lesson completion and progress propagation                    | P0       | FR-408          | done   |
| B-309 | Resume learning                                               | P0       | FR-409          | done   |
| B-310 | Bookmarks and personal notes                                  | P1       | FR-411, FR-412  | done   |
| B-311 | Report content issue                                          | P2       | FR-414          | done   |
| B-312 | Progress calculation engine with weighting model              | P0       | FR-901, FR-907  | done   |

## Phase 4 — Assessments and practice

| Id    | Item                                                     | Priority | Requirements    | Status |
| ----- | -------------------------------------------------------- | -------- | --------------- | ------ |
| B-401 | Quiz instructions, attempt limits, timer                 | P0       | FR-502 – FR-504 | done   |
| B-402 | All seven question types                                 | P0       | FR-501          | done   |
| B-403 | Autosave, flagging, navigator, refresh restore           | P0       | FR-505 – FR-507 | done   |
| B-404 | Submission confirmation and grading                      | P0       | FR-508 – FR-510 | done   |
| B-405 | Results, explanations, revision recommendations, history | P0       | FR-511 – FR-513 | done   |
| B-406 | Assignment list, detail, rubric                          | P0       | FR-601, FR-602  | done   |
| B-407 | Submission forms and status lifecycle                    | P0       | FR-603, FR-604  | done   |
| B-408 | Submission history and resubmission                      | P0       | FR-605, FR-606  | done   |
| B-409 | Practical labs with persistent checklist and hints       | P0       | FR-701 – FR-705 | done   |
| B-410 | Coding challenges: list, filters, detail, submission     | P1       | FR-801 – FR-806 | done   |
| B-411 | Progress analytics with charts                           | P1       | FR-902 – FR-905 | done   |
| B-412 | Assessment notifications                                 | P1       | FR-1205         | done   |

## Phase 5 — Instructor workspace

| Id    | Item                                               | Priority | Requirements      | Status |
| ----- | -------------------------------------------------- | -------- | ----------------- | ------ |
| B-501 | Instructor dashboard                               | P0       | FR-1001, FR-1002  | done   |
| B-502 | Course creation wizard and editor, draft/published | P0       | FR-1003, FR-1014  | done   |
| B-503 | Module and lesson builders with reordering         | P0       | FR-1004, FR-1005  | done   |
| B-504 | Resource manager                                   | P1       | FR-1006           | done   |
| B-505 | Quiz builder and question bank                     | P0       | FR-1007, FR-1008  | done   |
| B-506 | Assignment, lab and challenge builders             | P0       | FR-1009 – FR-1011 | done   |
| B-507 | Publishing validation                              | P0       | FR-1014           | done   |
| B-508 | Student preview                                    | P1       | FR-1015           | done   |
| B-509 | Unsaved-change protection                          | P0       | FR-1016           | done   |
| B-510 | Review queue and grading interface                 | P0       | FR-1012, FR-1013  | done   |
| B-511 | Student monitoring and course announcements        | P1       | FR-1017, FR-1018  | done   |

## Phase 6 — Administration and MVP completion

| Id    | Item                                                  | Priority | Requirements               | Status |
| ----- | ----------------------------------------------------- | -------- | -------------------------- | ------ |
| B-601 | Admin dashboard with operational signals              | P0       | FR-1101                    | done   |
| B-602 | Membership queue: approve, reject with reason, bulk   | P0       | FR-1102                    | done   |
| B-603 | Member management: search, filter, pagination, detail | P0       | FR-1103                    | done   |
| B-604 | Suspend and reactivate                                | P0       | FR-1104                    | done   |
| B-605 | Instructor management and course assignment           | P0       | FR-1105                    | done   |
| B-606 | Role assignment with matrix restrictions              | P0       | FR-1106                    | done   |
| B-607 | Course and path management                            | P0       | FR-1107                    | done   |
| B-608 | Announcements and notification centre                 | P0       | FR-1108, FR-1201 – FR-1204 | done   |
| B-609 | Reports with CSV export                               | P1       | FR-1111                    | done   |
| B-610 | Platform analytics                                    | P1       | FR-1112                    | done   |
| B-611 | Activity log                                          | P1       | FR-1113                    | done   |
| B-612 | Platform settings                                     | P1       | FR-1114                    | done   |
| B-613 | Super administrator surfaces                          | P1       | FR-1116                    | done   |
| B-614 | Integrated MVP testing of all ten journeys            | P0       | §16                        | done   |

## Phase 7 — Community and gamification

| Id    | Item                                               | Priority | Requirements              | Status |
| ----- | -------------------------------------------------- | -------- | ------------------------- | ------ |
| B-701 | XP, levels, badges, streaks, goals                 | P2       | FR-1301 – FR-1303         | todo   |
| B-702 | Leaderboards with opt-out honoured                 | P2       | FR-1304, FR-1306          | todo   |
| B-703 | Duplicate reward prevention                        | P2       | FR-1305                   | todo   |
| B-704 | Discussion forum and lesson discussions            | P2       | FR-1401 – FR-1404, FR-416 | todo   |
| B-705 | Mentor directory, mentorship requests, peer review | P2       | FR-1405, FR-1406          | todo   |
| B-706 | Events, registration, calendar, attendance         | P2       | FR-1701 – FR-1703         | todo   |

## Phase 8 — Projects and career development

| Id    | Item                                        | Priority | Requirements     | Status |
| ----- | ------------------------------------------- | -------- | ---------------- | ------ |
| B-801 | Project hub, applications, team formation   | P2       | FR-1501, FR-1502 | todo   |
| B-802 | Project workspace, milestones, Kanban board | P2       | FR-1504          | todo   |
| B-803 | Problem bank and project showcase           | P2       | FR-1506, FR-006  | todo   |
| B-804 | Portfolio with opt-in privacy               | P2       | FR-1601, FR-1604 | todo   |
| B-805 | Certificates and verification interface     | P2       | FR-1603, FR-008  | todo   |
| B-806 | Career opportunities and talent discovery   | P3       | FR-1704          | todo   |
| B-807 | Advanced analytics                          | P3       | —                | todo   |

## Phase 9 — Quality assurance and delivery

| Id    | Item                                                 | Priority | Status |
| ----- | ---------------------------------------------------- | -------- | ------ |
| B-901 | Full journey suite in Playwright, desktop and mobile | P0       | todo   |
| B-902 | Accessibility audit and remediation                  | P0       | todo   |
| B-903 | Performance review against the bundle budget         | P1       | done   |
| B-904 | Duplicate code removal and refactor pass             | P1       | todo   |
| B-905 | Documentation review and handover report             | P0       | todo   |

## Found during Phase 5

| Id    | Item                                                                                                                          | Priority | Requirements | Status |
| ----- | ----------------------------------------------------------------------------------------------------------------------------- | -------- | ------------ | ------ |
| B-512 | In-app navigation blocking for dirty editors needs a data router; today the browser warning and an exit confirmation cover it | P2       | FR-1016      | todo   |
| B-513 | Instructor preview of a draft course renders the learner page; a banner saying "draft, not visible to students" is missing    | P2       | FR-1015      | todo   |
| B-514 | Admin nav still carries a hard-coded membership badge, as the instructor nav did                                              | P1       | FR-1101      | todo   |
| B-515 | Bulk marking of several submissions in one pass, asked for by the queue's shape rather than the brief                         | P3       | —            | todo   |

## Found during Phase 6

| Id    | Item                                                                                                          | Priority | Requirements     | Status |
| ----- | ------------------------------------------------------------------------------------------------------------- | -------- | ---------------- | ------ |
| B-615 | Member detail has no way to see or revoke a member's enrolments                                               | P2       | FR-1103          | todo   |
| B-616 | Event and project management for administrators; the brief places them with Phases 7 and 8                    | P2       | FR-1109, FR-1110 | todo   |
| B-617 | Reports render the first 50 rows; a long report needs paging in the table as well as in the CSV               | P3       | FR-1111          | todo   |
| B-618 | Settings changes do not yet drive the wordmark or the page title, which still read the compiled platform name | P1       | FR-1114          | todo   |
| B-619 | Registration honours both `registrationOpen` and `requireApproval`                                            | P1       | FR-1114, BR-001  | done   |

## Unscheduled

| Id    | Item                                     | Priority | Notes                                                             |
| ----- | ---------------------------------------- | -------- | ----------------------------------------------------------------- |
| B-950 | Internationalisation beyond English      | P3       | String centralisation prepares for it (NFR-013)                   |
| B-951 | Offline-first lesson caching             | P3       | Valuable for metered connections; needs a service worker strategy |
| B-952 | Automated code evaluation for challenges | P3       | Requires an approved isolated backend environment (C-6)           |
| B-953 | Realtime notifications                   | P3       | Polling in the MVP; needs backend transport                       |
