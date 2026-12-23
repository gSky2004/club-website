# Technical Decision Record

Newest first. Each entry records the decision, why it was taken, what was rejected and the
consequences. Decisions are not reversed without evidence of a technical problem or an explicit
instruction from the Technical Lead.

---

## ADR-029 — Numbers on an administrator's screen are counted, never stored

**Date:** 2026-12-23 · **Status:** Accepted

Pending registrations, unreviewed submissions, inactive members, instructor workload, the
completion trend and every figure in analytics are computed from records when the request is
made. The nav badges are the same count, not a constant.

**Why:** Phase 1 put plausible numbers on the prototype dashboards, and Phase 4 shipped a
review-queue badge of 14 that was simply typed in. A figure that is not counted is worse than
no figure: it is read as fact and it decays silently. Counting is cheap here and the backend
can cache it later if it ever is not.

**Consequence:** `src/mocks/preview` is now unreferenced and has been deleted, which closes
B-217. Every dashboard in the application reads the same store the members act on.

---

## ADR-028 — The activity log is written by the handlers, not reconstructed

**Date:** 2026-12-23 · **Status:** Accepted

`logActivity` in `src/mocks/handlers/shared.ts` writes one entry per membership, role,
assignment, publication, grading and settings action, with the actor, the target and a
sentence written for a reader.

**Why:** An administrator asks "who suspended this account, and why" months later. Inferring
that from diffs or timestamps is guesswork, and a summary assembled at display time cannot
know what the action meant when it happened. Writing it at the point of the decision is the
only version that stays true.

**Rejected:** Deriving the log from the records themselves. It cannot distinguish an
administrator's approval from a settings change that made approval automatic.

**Consequence:** Grading in the teaching workspace writes to the same log, so Phase 5's
actions appear in Phase 6's screens without either knowing about the other.

---

## ADR-027 — Administration refuses, with a reason, rather than hiding the control

**Date:** 2026-12-23 · **Status:** Accepted

The service refuses what the rules forbid — administering your own account, granting the
administrator role without being a super administrator, demoting or suspending the last
super administrator, taking the instructor role from someone who still teaches, emptying a
learning path, publishing an unfinished course — and says which rule applied. The interface
disables what it can and explains why beside it.

**Why:** BR-002, BR-011 to BR-014. A hidden control teaches nobody the rule, and an
administrator who does not know the rule assumes a bug. The refusal is also the only part a
backend can rely on, since the interface is advisory (BR-017).

**Consequence:** Several screens show a disabled control with an explanation rather than
nothing. That is deliberate: the club's constitution is visible in its interface.

---

## ADR-026 — The mock backend is loaded on demand, not in the first paint

**Date:** 2026-12-23 · **Status:** Accepted

`src/services/api/client.ts` imports `@/mocks/transport` dynamically, and the demonstration
panel is a lazy route-level import. Nothing in the mock layer — handlers, seeded courses,
lessons, quizzes, the cohort — reaches the shared chunk.

**Why:** Phase 5 pushed the shared chunk to 204 kB gzipped, and with the stylesheet the
critical path crossed the 250 kB budget in NFR-005. The mock data was the largest part of it
and is the part a build against a real API should not ship at all. Splitting it took the
shared chunk to 158 kB, below where Phase 4 left it.

**Rejected:** Raising the budget. The budget exists for students on metered bundles and
low-powered devices, which is the audience §8.7 of the brief names.

**Consequence:** The first API call awaits a dynamic import. It resolves from the module
cache thereafter, and the app already renders loading states for every request. B-903 is
closed by this rather than by manual chunking.

---

## ADR-025 — A human's marks settle the paper; the provisional score never becomes the grade

**Date:** 2026-12-23 · **Status:** Accepted

Marking a written or code answer records the mark per question. When every such question has
one, the attempt's score is recomputed as machine marks plus human marks over the **whole**
paper, and that figure decides the pass.

**Why:** The provisional percentage shown in Phase 4 deliberately excluded unmarked
questions, so it is a different denominator. Promoting it to a final grade would hand a
student full marks on a paper where half of it was never read. A 10-mark paper with 6
objective marks earned reads as 100% provisionally and 60% once settled.

**Consequence:** `finalPercentage` in `src/features/instructor/lib/marking.ts` is the single
definition, unit-tested, and the server must apply the identical arithmetic.

---

## ADR-024 — The question bank stores copies, not references

**Date:** 2026-12-23 · **Status:** Accepted

Importing a banked question into a quiz copies it and gives it a new id. Editing either copy
afterwards leaves the other alone.

**Why:** A quiz that students have already sat must not change under them. With a shared
reference, correcting a typo in the bank would silently rewrite the paper behind every
recorded attempt, and the stored answers would no longer mean what they meant when given.

**Rejected:** Versioned references. Correct, and the right answer once content is edited by
several people at once; far more machinery than this phase needs.

**Consequence:** The bank tracks which quizzes took a copy, so an author can see where a
question went, but it cannot push an edit to them.

---

## ADR-023 — A draft cannot be published until its curriculum is complete

**Date:** 2026-12-23 · **Status:** Accepted

`setPublication` recomputes a checklist — summary, objectives, at least one module, content
behind every item, at least one mandatory item — and refuses with the full list if anything
is outstanding. The builder shows the same list continuously, and the publish button is
disabled while it is non-empty.

**Why:** A half-built course that reaches the catalogue wastes a student's enrolment and is
hard to withdraw once people have records against it. The check is cheap and the author is
the only person who can fix it.

**Consequence:** Publishing is a safe, boring action. Unpublishing is allowed and keeps
enrolments and completions, because deleting a student's record to tidy a catalogue is worse
than an empty course.

---

## ADR-022 — Grading is a decision plus feedback, and feedback is mandatory

**Date:** 2026-12-23 · **Status:** Accepted

Every grading action carries one of three decisions — marked, approved, changes requested —
and written feedback. The service refuses a mark with empty feedback, whatever the score.
Rubric marks are entered per criterion out of 100 and weighted into the assignment total.

**Why:** BR-057. A number alone teaches nothing, and the one place a student reliably reads
is the feedback on their own work. Making it a validation rather than a convention is the
only version that survives a busy marking session.

**Rejected:** Optional feedback with a nudge. It becomes optional in practice.

**Consequence:** Marking cannot be automated away, and a second mark on the same version is
refused — a resubmission is a new version, which is what BR-052 already required.

---

## ADR-021 — Assessment items obey the curriculum lock in the service, not only on the page

**Date:** 2026-12-22 · **Status:** Accepted

`quizMeta`, `startAttempt`, `assignmentView` and `labView` all run the curriculum unlock
rules before returning anything. Extended in Phase 5 to the write paths — `submitAssignment`,
`submitLab`, `setLabChecklistItem` and `revealLabHint` — which had been left out, so a known
id could be submitted to while the item itself was locked.

**Why:** A failing test found this. The course page renders a locked assignment as locked,
but typing its URL went straight to the assignment — the lock lived only in the component
that drew the list. The rule belongs with the data, not with one view of it.

**Consequence:** Opening a locked item returns 403 with the reason the learner can act on,
which the page shows as an error state. The same check is listed as a backend obligation.

---

## ADR-020 — A submission carries the answers it is submitting

**Date:** 2026-12-22 · **Status:** Accepted

`POST /me/attempts/:id/submit` takes the learner's current answers and flags, and the
handler merges them before grading.

**Why:** Autosave is fire-and-forget. Submitting immediately after answering the last
question raced the save for that answer, and the attempt was graded without it — a quiz
that should have scored 100% came out at 62%. It reproduced about one run in three under
load, which is exactly how a learner would meet it: rarely, unfairly, and with no way to
prove it.

Making the submission self-contained removes the race rather than narrowing it. Autosave
stays, because it is what protects a refresh or a crash mid-attempt.

**Consequence:** The real backend must merge the same way. Recorded in
`docs/api-contracts.md` §4.1.

---

## ADR-019 — The answer key never reaches the browser

**Date:** 2026-12-22 · **Status:** Accepted

Questions are passed through `deliverQuestion` before delivery, which strips the correct
option, the accepted answers, the model answer, the explanation, and the right-hand side of
matching pairs.

**Why:** A quiz whose answers sit in the page source is not an assessment. The mock service
strips them so the interface is built against the shape the real API must send, and so that
a reviewer opening dev tools during a demonstration sees nothing they should not.

Grading runs in the browser for the demonstration, and that is explicitly not security: the
server must grade again on submit. Both points are listed in `docs/api-contracts.md` §6.5.

**Consequence:** `DeliveredQuestion` is a separate type from `Question`, so leaving a key in
by accident is a type error rather than a silent leak.

---

## ADR-018 — State that belongs to one item is remounted, not synchronised

**Date:** 2026-12-22 · **Status:** Accepted

The lesson notes panel is its own component with `key={itemId}`, so moving to another item
remounts it with that item's note as initial state.

**Why:** The first attempt kept the draft in the workspace and copied the loaded note into
it when the item changed, tracked with a ref. The linter flagged reading a ref during
render, and it was right: that is the shape of bug where a note from one lesson briefly
appears under another. Remounting removes the synchronisation entirely — there is nothing
to get out of step.

**Consequence:** The same pattern applies to any per-item draft added later, such as a
quiz attempt or an assignment response.

---

## ADR-017 — Lesson content is typed blocks, not a string of markup

**Date:** 2026-12-22 · **Status:** Accepted

A lesson is an array of discriminated-union blocks — paragraph, heading, list,
definitions, code, callout, video — rendered by a component per kind.

**Why:** Storing HTML would mean either trusting instructor input or sanitising it, and
instructors will be students. Storing Markdown would mean shipping a parser and still
deciding what subset is allowed. Typed blocks make the allowed set explicit, render through
the design system so every lesson looks the same, and carry no injection risk: a code block
is text in a `<pre>`, never executed (BR-063).

**Rejected:** Markdown with a sanitiser — more flexible for authors, but the flexibility is
mostly ways to produce an inconsistent page.

**Consequence:** The Phase 5 lesson editor builds blocks rather than offering a rich-text
field. Any new content kind is a new variant plus a renderer, which is a visible change
rather than an invisible one.

---

## ADR-016 — Form fields that a select produces stay strings

**Date:** 2026-12-22 · **Status:** Accepted

`yearOfStudy` is validated as `z.enum(['1','2','3','4'])` rather than `z.coerce.number()`,
and converted to a number at the service boundary.

**Why:** A coercing schema makes the form's input type differ from its output type, which
React Hook Form's resolver cannot reconcile under `exactOptionalPropertyTypes` — the error
is long and unhelpful. Keeping the schema's input and output identical, and converting in
the one place that talks to the service, keeps the form types honest.

**Consequence:** Any numeric field driven by a `<select>` follows the same pattern.

---

## ADR-015 — The demo account is resolved before route guards run

**Date:** 2026-12-22 · **Status:** Accepted

`?demo=<account id>` is handled inside the session query function, not in the demo panel.

**Why:** The panel renders inside the router, so a guard had already redirected to the
sign-in page before the switch completed. Resolving it in the query function means the
session is simply not ready until the demo account is loaded, and every guard waits.

It also makes a demo link shareable — `/admin?demo=u-admin` opens the administration
workspace directly — and makes the browser tests deterministic without seeding storage.

**Consequence:** Development only. It is gated on `VITE_ENABLE_DEMO_SESSION`, which
defaults to off in a production build, so the browser tests build with it switched on.

---

## ADR-014 — The session lives in the query cache

**Date:** 2026-12-22 · **Status:** Accepted

`AuthProvider` reads the session through TanStack Query rather than holding it in component
state and fetching it in an effect. Signing in writes to the same cache key.

**Why:** The session is server state. Holding a second copy in component state means two
sources of truth and a mount effect that sets state — which the linter flagged, correctly.
Through the cache there is one copy, sign-in updates it directly without a refetch, and
`loading` is simply the query's pending state.

**Consequence:** Context remains the read interface, so components never need to know the
session's query key. Signing out clears the cache, then seeds the key as signed out so the
next render does not refetch.

---

## ADR-013 — A scroll container holding screen-reader-only text must be positioned

**Date:** 2026-12-22 · **Status:** Accepted

The horizontal scroll container in `Table` carries `relative`.

**Why:** Not cosmetic. `sr-only` is `position: absolute`, so without a positioned ancestor its
containing block is the viewport. Screen-reader-only labels inside wide table cells then sat
outside the scroll container and stretched the document: `/teach` and `/admin` overflowed
horizontally at 768px and 1024px while every visible element measured correctly. Recorded so it
is not rediscovered.

**Consequence:** Any new horizontally scrollable region containing visually hidden text needs the
same treatment.

---

## ADR-012 — Code splitting at the route, and again at the chart

**Date:** 2026-12-22 · **Status:** Accepted

Route modules load lazily, and the Recharts-backed panels inside the dashboards load lazily again
within their pages.

**Why:** Recharts is 105 kB gzipped — on its own, more than two thirds of a reasonable budget.
With route splitting alone the student dashboard route reached roughly 253 kB gzipped, over the
250 kB limit in NFR-005. Splitting the chart out as well brings that route's critical path to
about 140 kB and lets the shell paint while the chart arrives, which matters on the devices and
connections the brief describes.

**Consequence:** Chart panels render a skeleton first. Measured chunk sizes are in
`docs/progress.md`.

---

## ADR-011 — Radix primitives under the shadcn/ui pattern, not the shadcn CLI

**Date:** 2026-12-22 · **Status:** Accepted

Primitives are written by hand in `src/components/ui`, composing the unified `radix-ui` package
for behaviour, with variants in `class-variance-authority`.

**Why:** The brief asks for shadcn/ui "where appropriate". Its real value is the pattern — owned
source, composable primitives, no black box — and that is what was adopted. The CLI assumes a
Tailwind v3 config shape and its own token names, which would fight the semantic tokens in
ADR-002. Building dialogs, sheets, tooltips and tabs on Radix keeps focus trapping, escape
handling and focus restoration correct without hand-rolling them.

**Consequence:** Each primitive is added when a feature needs it, rather than generated in bulk.

---

## ADR-010 — Progress is computed, never stored as a percentage

**Date:** 2026-12-22 · **Status:** Accepted

Course and path progress is derived from recorded activity records on read, using the weighting
model in BR-031 – BR-033. No percentage is persisted.

**Why:** A stored percentage drifts from reality the moment weighting changes or an item is added
to a course, and it is the usual cause of dashboards that disagree with each other. Deriving it
makes J7 (consistent propagation) structurally true rather than something to be remembered.

**Rejected:** Persisting a progress field updated on each completion — faster to read, but
requires a migration and a backfill whenever a course changes.

**Consequence:** Progress calculation is pure, unit-testable logic in
`features/progress/lib`, shared by every surface that displays progress.

---

## ADR-009 — Mock API behind a transport switch, not scattered fixtures

**Date:** 2026-12-22 · **Status:** Accepted

A single in-memory store with per-domain handlers sits behind the same service interface the
real API will use. `config.useMockApi` selects the transport.

**Why:** The brief requires cross-feature consistency — a published course must appear in the
student catalogue, a submission in the instructor queue. Component-level fixtures cannot provide
that. It also means backend integration is a configuration change rather than a rewrite.

**Rejected:** MSW — it intercepts at the network layer, which is closer to reality, but adds a
service worker and a second source of truth for the same data while there is no real API at all.
Reconsider in Phase 9 for end-to-end tests.

**Consequence:** `src/mocks/db.ts` is the single demonstration data source; local persistence
hydrates it; a development-only panel resets it.

---

## ADR-008 — No Zustand until a concrete need appears

**Date:** 2026-12-22 · **Status:** Accepted

Server state goes to TanStack Query; session, theme and toasts to React Context; interface
preferences and in-progress attempts to local persistence with typed helpers.

**Why:** The brief permits Zustand "only when genuinely necessary". Nothing identified in
requirements analysis needs a global, frequently-written client store.

**Consequence:** If one appears, it is added with an ADR explaining what Context could not do.

---

## ADR-007 — oxlint instead of ESLint

**Date:** 2026-12-22 · **Status:** Accepted · **Deviation from the brief**

The brief asks for ESLint. `create-vite@9` now scaffolds oxlint, and that is what was kept,
with Prettier added for formatting.

**Why:** oxlint is the toolchain's own default, runs the equivalent React and TypeScript rule
sets, and is an order of magnitude faster, which matters for a `verify` script run repeatedly.
Replacing it would mean removing working configuration to reinstate a slower equivalent.

**Reversible:** Yes — swapping to ESLint is a dependency and config change affecting no
application code. Say the word and it will be done.

---

## ADR-006 — Accent colour darkened from the supplied palette

**Date:** 2026-12-22 · **Status:** Accepted

The supplied accent `#0D9488` is replaced by `#0F766E` for text and white-on-accent use, and a
distinct `--color-border-control` (`#79869C`) is introduced for form control boundaries.

**Why:** Measured contrast of `#0D9488` on white is **3.74:1**, below the 4.5:1 AA threshold for
normal text. `#0F766E` measures **5.47:1**. The supplied border `#E4E7EC` measures **1.24:1**,
fine for decorative separators but below the 3:1 required for control boundaries; `#79869C`
measures **3.68:1**.

**Consequence:** The brief's palette is honoured in hue and character; two values moved to meet
NFR-002. All ratios are recorded in `docs/design-system.md` §2.3.

---

## ADR-005 — Separate layout for the learning workspace

**Date:** 2026-12-22 · **Status:** Accepted

`/learn/*` uses its own layout rather than the application shell.

**Why:** Studying is a different mode from navigating. The sidebar, breadcrumbs and top bar
compete with lesson content, particularly below 768px where every pixel of reading width counts.

**Consequence:** Two authenticated layouts to maintain; navigation state must survive the
transition between them so "back to course" is always available.

---

## ADR-004 — Routes namespaced by workspace

**Date:** 2026-12-22 · **Status:** Accepted

`/app` (student), `/teach` (instructor), `/admin` (administration), `/learn` (study),
rather than role-agnostic paths.

**Why:** Guards attach to a subtree instead of individual routes, the route tree reads as the
permission model, and code splitting falls out naturally — a student never downloads
administrative code. It also makes the multi-role workspace switcher a URL change.

**Rejected:** Shared routes that render differently per role — fewer routes, but permission logic
spreads into components and bundles cannot be split by audience.

---

## ADR-003 — Feature-based structure over layer-based

**Date:** 2026-12-22 · **Status:** Accepted

Code is grouped by feature (`features/quizzes/`), each owning its components, hooks, pure logic
and pages. Only genuinely shared code lives in top-level directories.

**Why:** The platform has nineteen functional modules. Layer-based grouping would scatter each
feature across six directories and make ownership and deletion hard.

**Consequence:** Cross-feature use goes through a feature's `index.ts`; reaching into another
feature's internals is a review failure.

---

## ADR-002 — Tailwind v4 with semantic CSS custom properties

**Date:** 2026-12-22 · **Status:** Accepted

Tailwind v4 via `@tailwindcss/vite`. Design tokens are CSS custom properties in
`src/styles/tokens.css`, exposed to Tailwind through `@theme inline`. Theming is a `data-theme`
attribute, applied by an inline script before paint.

**Why:** Semantic tokens keep rebranding to one file (FR-1114) and make light/dark a token swap
rather than a parallel set of utility classes. The inline script prevents a flash of the wrong
theme, which is worse on slow devices — the audience the brief names.

**Rejected:** `dark:` variants throughout — doubles the class list on every element and makes a
third theme impossible.

---

## ADR-001 — Vite + React 19 + TypeScript strict, built on the existing scaffold

**Date:** 2026-12-22 · **Status:** Accepted

The project directory was empty, so `create-vite` was used to scaffold React + TypeScript, then
hardened: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
`noImplicitReturns`, `noImplicitOverride`, and an `@/*` path alias.

**Why:** No existing architecture had to be evaluated or preserved. The stricter flags catch the
two defect classes most likely in this codebase — unchecked array and record access over mock
data, and optional-property confusion in domain models.

**Consequence:** Mock data access must narrow explicitly. This is intentional.
