# Testing Strategy

**Status:** Phase 0 — strategy defined, test suite not yet written. The only executed checks so
far are recorded in `docs/progress.md`; nothing below is claimed as passing.

---

## 1. Levels

| Level       | Tool                                     | Scope                                                                                                                                  | Runs                     |
| ----------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| Unit        | Vitest                                   | Pure logic: progress weighting, unlock rules, objective grading, permission resolution, date and deadline handling, validation schemas | On every change          |
| Component   | Vitest + Testing Library                 | A component's states: default, loading, empty, error, disabled; keyboard operation; accessible names                                   | On every change          |
| Integration | Vitest + Testing Library + mock handlers | A feature flow against the mock API, including failure and retry                                                                       | On every change          |
| End-to-end  | Playwright                               | The ten critical journeys, desktop and 360px mobile                                                                                    | Before each phase review |

## 2. Conventions

- Query by role and accessible name. A test that can only find an element by class name is
  testing the wrong thing, and usually means the element has no accessible name.
- Drive interaction with `@testing-library/user-event`, not synthetic events.
- One behaviour per test; the test name states the behaviour, not the implementation.
- Build domain objects with factories in `src/tests/factories` so fixtures stay consistent with
  the types in `src/types`.
- No snapshot tests of whole pages. Snapshots are permitted only for small, stable, purely
  presentational output.
- Every test that covers a requirement names its id in the test description.

## 3. Minimum coverage per feature

A feature is not complete until it has:

1. Unit tests for all pure logic it introduces.
2. Component tests for loading, empty and error states of every async surface.
3. An integration test for the primary success path.
4. An integration test for the primary failure path, asserting that user input survives.
5. Validation tests for every Zod schema: a valid case and one case per rule.

Coverage targets: 90% of `features/**/lib` and `src/lib`, 70% overall. Coverage is a floor, not a
goal; an untested branch in progress or grading logic is a defect regardless of the percentage.

## 4. Journey coverage

Spec names below are where each journey is actually covered, not the file names planned in
Phase 0 — related journeys were kept together rather than split one file per journey.

| Journey                 | Scenario | Playwright spec                                        | Phase   |
| ----------------------- | -------- | ------------------------------------------------------ | ------- |
| J1 Membership           | 1        | `e2e/authentication.spec.ts` (student half)            | 2, 6    |
| J2 Learning             | 2        | `e2e/learning.spec.ts`                                 | 3       |
| J3 Assessment           | 3        | `e2e/assessment.spec.ts`                               | 4       |
| J4 Assignment           | 4        | `e2e/assessment.spec.ts` + `e2e/instructor.spec.ts`    | 4, 5    |
| J5 Resubmission         | 5        | `e2e/assessment.spec.ts` + `e2e/instructor.spec.ts`    | 4, 5    |
| J6 Course publishing    | 6        | `e2e/instructor.spec.ts`                               | 5       |
| J7 Progress propagation | 7        | `e2e/learning.spec.ts`, `e2e/instructor.spec.ts`       | 3, 4, 5 |
| J8 Authorisation        | 8        | `e2e/authentication.spec.ts`, `e2e/instructor.spec.ts` | 2, 5    |
| J9 Mobile learning      | 9        | `e2e/learning.spec.ts`, `e2e/responsive.spec.ts`       | 4       |
| J10 Failure recovery    | 10       | `src/features/auth/auth-flows.test.tsx`                | 4       |

## 5. Non-functional checks

| Requirement              | How it is checked                                                                                                                                   | Automated                                   |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| NFR-001 responsive       | Playwright at 360, 390, 768, 1024, 1366, 1440; assert no horizontal overflow                                                                        | Yes                                         |
| NFR-002 accessibility    | Keyboard-only traversal of each journey; focus visibility; accessible names; dialog focus management. Contrast validated numerically against tokens | Partly — manual screen-reader passes remain |
| NFR-004 type safety      | `npm run typecheck` in `verify`                                                                                                                     | Yes                                         |
| NFR-005 performance      | Production build; bundle size assertion against the 250KB initial-route budget                                                                      | Yes                                         |
| NFR-006 persistence      | Integration tests that reload mid-quiz and mid-lab                                                                                                  | Yes                                         |
| NFR-008 reduced motion   | Component test with the media query forced                                                                                                          | Yes                                         |
| NFR-009 theme parity     | Playwright captures each key screen in both themes; token contrast validated numerically                                                            | Partly — visual review manual               |
| NFR-014 error resilience | Mock failure injection per feature; error boundary test                                                                                             | Yes                                         |

## 6. Pre-review gate

Before any phase is presented, all of the following are executed and their real results reported,
including failures:

```bash
npm run typecheck
npm run lint
npm run format:check   # added in Phase 5: it had been failing unnoticed
npm test
npm run build
npm run test:e2e       # from the phase that introduces the journey onward
```

The unit suite is run **more than once**. Phase 5 began by finding a test that failed only
when the machine was loaded; a single green run does not establish that a suite is stable.

Plus manual verification of: responsive layouts at the listed widths, light and dark themes,
keyboard traversal of new interfaces, loading/empty/error states, and every button and link
introduced in the phase.

A check that cannot be executed is reported as not executed, with the reason. No check is ever
described as passing unless it was run and its output seen.

## 7. Traceability

Requirement → story → journey → test is maintained across `docs/requirements.md`,
`docs/user-stories.md`, `docs/user-journeys.md` and this document. A requirement with no test
and no explicit deferral is treated as incomplete at the phase gate.
