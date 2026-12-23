# DIT Software Club Learning Platform

A learning platform for the DIT Software Club at Dar es Salaam Institute of Technology:
structured learning paths, courses, practical labs, assessments, coding challenges, projects
and club administration in one role-aware application.

> **Status: Phase 6 — the frontend MVP is complete.**
> Students learn, are assessed and tracked; instructors author, publish and mark; and
> administrators run membership, people, the catalogue, announcements, reporting, the
> activity log and platform settings. All ten acceptance scenarios in the brief are covered
> by browser tests. Community, gamification, projects and certificates are Phases 7 and 8.
>
> **Nothing here authenticates anybody, and nothing here is a real assessment.** The mock
> service verifies no credential, and grading in the browser is for the demonstration only:
> the server must grade again and own the timer. Both are listed in
> [`docs/api-contracts.md`](docs/api-contracts.md) §6.

---

## Current scope

Frontend only. All data comes from typed mock services with local persistence; there is no
backend, no database and no real authentication yet. Anything described as verified here was
verified against mock data — see `docs/progress.md` for exactly what has and has not been tested.

## Stack

React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · React Router · TanStack Query ·
React Hook Form + Zod · Recharts · Lucide · Motion · Vitest + Testing Library · Playwright ·
oxlint + Prettier.

Planned backend, not yet built: Node.js · Express · TypeScript · PostgreSQL · Drizzle ORM.

## Trying it out

With `npm run dev`, a development-only panel sits in the bottom-left corner. It switches
between demonstration accounts, simulates a slow or failing connection so loading and error
states can be seen on demand, and resets the demo data.

Try a quiz: open `/learn/javascript-programming/quiz/i-js-12?demo=u-student-active`, answer a
question, refresh the page, and watch the answer and the clock survive.

Try the learning journey: open `/learn/javascript-programming/lesson/i-js-8?demo=u-student-active`,
mark it complete, then look at the course page, My Courses and the dashboard — the figure is
recomputed in all three from the same records.

Try teaching: open `/teach?demo=u-instructor`, take the oldest item in the review queue,
mark it with the rubric and some feedback, then open the same assignment as the student at
`/learn/javascript-programming/assignment/i-js-14?demo=u-student-gift` and read it back.

Try publishing: open `/teach/courses?demo=u-instructor`, start a course, give it a summary and
objectives, add a module, add a lesson, write one block, then publish — the checklist tells you
what is still missing until it is ready, and the course appears in the student catalogue.

Try administering: open `/admin?demo=u-admin`, approve somebody from the membership queue,
then open `/admin/activity` and read the line it wrote about you doing it.

You can also link straight to a workspace: `/app?demo=u-student-active`,
`/teach?demo=u-instructor`, `/admin?demo=u-admin`. Other accounts cover a pending
applicant, a rejected application, a suspended member, a member mid-onboarding and five
students in a taught cohort.

There are no passwords in this repository. Any demonstration account signs in with any
password of valid shape — see `src/mocks/data/users.ts`.

## Getting started

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

The development server prints its URL (default <http://localhost:5173>).

## Scripts

| Script              | Purpose                                      |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Start the development server                 |
| `npm run build`     | Type-check and produce a production build    |
| `npm run preview`   | Serve the production build locally           |
| `npm run typecheck` | TypeScript check only                        |
| `npm run lint`      | Lint with oxlint                             |
| `npm run format`    | Format with Prettier                         |
| `npm test`          | Run unit and component tests                 |
| `npm run test:e2e`  | Run Playwright end-to-end tests              |
| `npm run verify`    | Type-check, lint, test and build in sequence |

## Documentation

| Document                                                               | Contents                                                                                 |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [`docs/requirements.md`](docs/requirements.md)                         | Functional and non-functional requirements, actors, constraints, assumptions, edge cases |
| [`docs/user-stories.md`](docs/user-stories.md)                         | User stories with acceptance criteria                                                    |
| [`docs/user-journeys.md`](docs/user-journeys.md)                       | The ten critical end-to-end journeys                                                     |
| [`docs/business-rules.md`](docs/business-rules.md)                     | Rules the UI honours and the backend must enforce                                        |
| [`docs/information-architecture.md`](docs/information-architecture.md) | Sitemap, route table, role and permission matrix, navigation model                       |
| [`docs/frontend-architecture.md`](docs/frontend-architecture.md)       | Structure, data layer, routing, state, testing architecture                              |
| [`docs/design-system.md`](docs/design-system.md)                       | Design direction, validated colour tokens, typography, spacing, components               |
| [`docs/api-contracts.md`](docs/api-contracts.md)                       | Proposed endpoints, payloads, errors, backend enforcement obligations                    |
| [`docs/decisions.md`](docs/decisions.md)                               | Technical decision record                                                                |
| [`docs/testing.md`](docs/testing.md)                                   | Test strategy and traceability                                                           |
| [`docs/progress.md`](docs/progress.md)                                 | Current phase, completed and pending work, blockers                                      |
| [`docs/backlog.md`](docs/backlog.md)                                   | Prioritised feature backlog                                                              |
| [`AGENTS.md`](AGENTS.md)                                               | Conventions and the phase approval workflow                                              |

## Configuration

All configuration comes from environment variables; see `.env.example` for the full list.
The platform name is configurable (`VITE_PLATFORM_NAME`) and the entire colour system is
semantic CSS custom properties in `src/styles/tokens.css`, so rebranding is a token change.

No secrets are committed. `.env.local` is ignored by git and must stay that way.

## Content and branding notice

All students, instructors, courses and projects in demonstration data are fictional.
The platform makes no claim of accreditation or partnership, carries no official institutional
logo, and uses a temporary wordmark until official branding is supplied. Demonstration
certificates are labelled as samples and are not verifiable.
