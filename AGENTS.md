# AGENTS.md — DIT Software Club Learning Platform

Persistent conventions for any agent or developer working in this repository.

## Project

A learning platform for DIT Software Club (Dar es Salaam Institute of Technology).
Frontend-first build with realistic mock services; the production backend is **not**
in scope until explicitly authorised.

## Phase approval workflow (mandatory)

Work is organised into numbered phases (see `docs/progress.md` for the current one).

1. Work independently within the **currently approved phase**. Do not ask for approval
   per file, component, dependency or styling decision.
2. At the end of a phase, report using the format in `docs/progress.md` → "Phase review
   format", then **stop**.
3. Do not start the next phase until the Technical Lead explicitly approves it.
   Silence is never approval.
4. Requested revisions are completed inside the same phase without separate approval.

Escalate only for: destructive operations, deletion of working functionality, paid
services, external deploys/pushes beyond the agreed remote, protected external resources,
major stack or scope changes, or genuine blockers.

## Session start checklist

1. Read `AGENTS.md` (this file).
2. Read `docs/progress.md`.
3. Identify the current approved phase and the next approved task.
4. Inspect only the files relevant to that task.
5. Continue from the last confirmed state — do not rebuild working code.

## Stack

React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · shadcn/ui (added per need) ·
Lucide React · React Router · TanStack Query · React Hook Form + Zod · Recharts ·
Motion for React · Vitest + Testing Library · Playwright.

Future backend (not built yet): Node.js · Express · TypeScript · PostgreSQL · Drizzle ORM.

## Code conventions

- TypeScript strict; avoid `any`. Prefer `unknown` plus narrowing.
- Feature-based structure under `src/features/<feature>/`; shared UI in `src/components/`.
- Data flow is one direction: `components → hooks → services → mock API`.
  Components never import mock datasets directly.
- Presentation, business logic, data access, validation schemas and types stay separated.
- Design tokens live in CSS custom properties. No hard-coded hex values in components.
- Every interactive element has hover, focus-visible, active, disabled and loading states.
- Accessibility target is WCAG 2.2 AA. Never convey meaning through colour alone.
- No secrets in the repository. Configuration comes from `.env` files; `.env.example`
  holds placeholders only.

## Documentation

Update the existing document in `docs/` rather than creating a parallel version.
Keep entries concise. Record notable technical decisions in `docs/decisions.md`.

## Requirement traceability

Features reference requirement ids (`FR-xxx`, `NFR-xxx`) from `docs/requirements.md`.
Tests reference the same ids so coverage can be traced back to requirements.
