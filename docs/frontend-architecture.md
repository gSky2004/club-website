# Frontend Architecture

---

## 1. Principles

- **Feature-based organisation.** Code lives with the feature it serves, not with its technical kind.
- **One-way data flow.** `components → hooks → services → api client → mock or HTTP transport`.
  A component never imports a mock dataset and never calls transport directly.
- **Separation of concerns.** Presentation, business logic, data access, validation and types are distinct.
- **Low coupling.** Features talk to each other through shared types and services, never by reaching
  into another feature's internals.
- **No speculative abstraction.** A second use case justifies an abstraction; the first does not.

---

## 2. Directory structure

```
src/
├── app/
│   ├── providers/        QueryProvider, ThemeProvider, AuthProvider, ToastProvider, composition root
│   ├── router/           route tree, lazy route modules, guards
│   └── layouts/          PublicLayout, AuthLayout, AppLayout, LearnLayout, OnboardingLayout, StatusLayout
├── assets/               static assets (wordmark, illustrations)
├── components/
│   ├── ui/               primitives: Button, Input, Select, Dialog, Sheet, Tabs, Table, Badge, …
│   ├── shared/           composed, domain-agnostic: PageHeader, DataTable, Pagination, EmptyState, …
│   ├── navigation/       Sidebar, TopBar, Breadcrumbs, MobileNav, WorkspaceSwitcher
│   ├── feedback/         Skeletons, Spinner, ErrorState, RetryPanel, ConfirmDialog, Toast
│   └── charts/           Recharts wrappers with shared theming and accessible fallbacks
├── features/
│   └── <feature>/
│       ├── components/   feature-specific UI
│       ├── hooks/        TanStack Query hooks and feature logic
│       ├── lib/          pure feature logic (progress maths, grading, unlock rules)
│       ├── pages/        route-level components
│       └── index.ts      public surface of the feature
├── hooks/                cross-cutting hooks: useMediaQuery, useLocalStorage, useDebounce, useUnsavedChanges
├── services/             one module per domain: auth, courses, enrolments, quizzes, …
│   └── api/              apiClient, request/response types, error normalisation
├── mocks/
│   ├── data/             seed datasets, grouped by entity
│   ├── db.ts             in-memory store hydrated from local persistence
│   ├── handlers/         per-domain mock request handlers
│   └── latency.ts        configurable delay and failure simulation
├── types/                domain models shared across features
├── schemas/              Zod schemas; form and API payload validation
├── lib/                  framework-level helpers: cn, dates, formatters, permissions, storage
├── config/               env, platform config (name, branding), feature flags, constants
├── styles/               tokens.css, globals.css, typography.css
├── utils/                small pure helpers
└── tests/                setup, factories, render helpers, shared fixtures
```

Features for the MVP: `auth`, `onboarding`, `dashboard`, `courses`, `learning-paths`, `lessons`,
`quizzes`, `assignments`, `labs`, `challenges`, `progress`, `instructor`, `administration`,
`notifications`, `profile`, `public-site`. Later phases add `community`, `projects`,
`gamification`, `certificates`, `events`.

Directories are created when a feature is implemented, not in advance.

---

## 3. Data layer

### 3.1 Service abstraction

```ts
// services/courses.service.ts
export const coursesService = {
  list: (params: CourseQuery) => api.get<Paginated<Course>>('/courses', params),
  bySlug: (slug: string) => api.get<CourseDetail>(`/courses/${slug}`),
  enrol: (courseId: string) => api.post<Enrolment>(`/courses/${courseId}/enrolments`, {}),
}
```

`api` is a single client. In development it resolves against mock handlers; in production it
targets the Express API. Swapping transport is a configuration change, not a code change:

```ts
// services/api/client.ts
const transport = config.useMockApi ? mockTransport : httpTransport
```

### 3.2 Query layer

TanStack Query owns all server state: caching, loading and error states, retry and invalidation.
Query keys are centralised per feature (`queryKeys.courses.detail(slug)`) so invalidation after a
mutation is explicit and traceable — this is what makes progress propagate consistently (J7).

### 3.3 Client state

| Concern                       | Mechanism                                         | Reason                            |
| ----------------------------- | ------------------------------------------------- | --------------------------------- |
| Session and roles             | React Context (`AuthProvider`)                    | Read everywhere, written rarely.  |
| Theme                         | Context + `localStorage` + `data-theme` attribute | Must apply before paint.          |
| Toasts                        | Context                                           | Imperative, app-wide.             |
| Sidebar collapse, panel state | `useLocalStorage`                                 | Per-user interface preference.    |
| Quiz attempt in progress      | Reducer in the quiz feature + local persistence   | Must survive refresh (BR-048).    |
| Lab checklist, lesson notes   | Local persistence via a typed storage helper      | Must survive sessions.            |
| Everything from the API       | TanStack Query                                    | Server state is not client state. |

Zustand is not installed. It will be added only if a genuinely cross-cutting, frequently-written
store appears; the decision will be recorded in `docs/decisions.md`.

### 3.4 Mock backend

`src/mocks/db.ts` holds a single in-memory store seeded from `src/mocks/data/` and hydrated from
local persistence, so relational consistency holds across features: an instructor publishing a
course mutates the same records the student catalogue reads.

Mock handlers support asynchronous resolution with configurable latency, empty responses,
validation errors (422-shaped), simulated failures for retry testing, and create/read/update/delete.
A development-only panel exposes latency, failure rate and **Reset demo data**.

Local persistence holds non-sensitive demonstration data only. Passwords are never stored
(BR-103); the demo session keeps a role marker, not a credential.

---

## 4. Routing

React Router with a nested, lazily-loaded route tree. Guards compose:

```
<RequireAuth>            → redirects to /login, preserving the intended route
  <RequireActive>        → redirects to /membership/* by status
    <RequireOnboarded>   → redirects to /onboarding/:step
      <RequirePermission permission="course.edit">
```

A failed permission check renders `/unauthorised` with an explanation rather than a blank page,
and never requests the protected data (J8). Every guard maps to a row of the permission matrix.

Code splitting is per route module; the learning workspace, instructor workspace and admin
workspace are separate chunks so a student never downloads administrative code.

---

## 5. Styling and design system

Tailwind CSS v4 configured through `@tailwindcss/vite`. Design tokens are CSS custom properties
in `src/styles/tokens.css`, exposed to Tailwind via `@theme`. Components reference semantic token
names (`bg-surface`, `text-muted`, `border-default`), never raw hex values, so the whole platform
rebrands by editing one file.

Theming is a `data-theme` attribute on `<html>` with light and dark token sets. The initial theme
is applied by a small inline script before React mounts to avoid a flash.

Primitives in `components/ui` follow the shadcn/ui pattern — owned source, variants via
`class-variance-authority`, composition over configuration. Components are added as they are
needed rather than imported wholesale.

Details are specified in `docs/design-system.md`.

---

## 6. Forms and validation

React Hook Form for state and focus management; Zod schemas in `src/schemas/` for validation.
Each schema is the single source of truth for both the form and the documented API payload, with
types inferred rather than duplicated:

```ts
export type RegistrationInput = z.infer<typeof registrationSchema>
```

Conventions: validate on blur then on submit, focus the first invalid field, never clear user
input on failure, and guard navigation away from dirty forms with `useUnsavedChanges`.

---

## 7. Error handling

| Layer       | Mechanism                                                                |
| ----------- | ------------------------------------------------------------------------ |
| Transport   | Errors normalised to `ApiError { status, code, message, fieldErrors? }`. |
| Query       | Per-query error state rendered as `ErrorState` with a retry action.      |
| Mutation    | Toast plus inline field errors from `fieldErrors`; input preserved.      |
| Route       | Route-level error element.                                               |
| Application | `ErrorBoundary` per workspace with a recovery action.                    |

Technical detail is logged, not shown. User-facing messages state what failed and what to do next.

---

## 8. Performance

Route-level code splitting · `React.lazy` for heavy panels (charts, editors) · lazy images with
explicit dimensions to avoid layout shift · self-hosted variable fonts with `font-display: swap`
and preloaded subsets · query caching tuned per domain · list virtualisation only where a list can
realistically exceed a few hundred rows. Initial route budget: ≤ 250KB gzipped (NFR-005).

---

## 9. Testing architecture

| Level       | Tool                                     | Scope                                                                          |
| ----------- | ---------------------------------------- | ------------------------------------------------------------------------------ |
| Unit        | Vitest                                   | Pure logic: progress maths, unlock rules, grading, permissions, date handling. |
| Component   | Vitest + Testing Library                 | Rendering, states, keyboard interaction, accessible names.                     |
| Integration | Vitest + Testing Library + mock handlers | Feature flows against the mock API.                                            |
| End-to-end  | Playwright                               | The ten acceptance journeys, across desktop and 360px mobile viewports.        |

Tests query by role and accessible name, never by class name or test id where a role exists.
Shared factories in `src/tests/factories` build domain objects so fixtures stay consistent.

---

## 10. Configuration

`src/config/` reads typed, validated environment variables. Nothing secret lives in the repository;
`.env.example` carries placeholders only. The platform name, wordmark text and feature flags are
configuration values, not literals in components (C-5, FR-1114).
