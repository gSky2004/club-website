# API Contracts (proposed)

The backend does not exist yet. This document is the contract the mock service layer
implements now and the future Express API must satisfy. Changing it is a design decision;
record the reason in `docs/decisions.md`.

Base path: `/api/v1` · JSON request and response bodies · UTC ISO 8601 timestamps with offset.

---

## 1. Conventions

### 1.1 Success envelope

Single resource:

```json
{ "data": {} }
```

Collection:

```json
{
  "data": [],
  "meta": { "page": 1, "pageSize": 20, "total": 134, "totalPages": 7 }
}
```

### 1.2 Error envelope

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Some fields need attention.",
    "fieldErrors": { "email": "This email is already registered." }
  }
}
```

| Status | Code                    | Meaning                                                      |
| ------ | ----------------------- | ------------------------------------------------------------ |
| 400    | `BAD_REQUEST`           | Malformed request.                                           |
| 401    | `UNAUTHENTICATED`       | Missing or expired session.                                  |
| 403    | `FORBIDDEN`             | Authenticated but not permitted.                             |
| 403    | `MEMBERSHIP_INACTIVE`   | Pending, rejected or suspended membership.                   |
| 404    | `NOT_FOUND`             | No such resource, or not visible to this caller.             |
| 409    | `CONFLICT`              | Duplicate enrolment, duplicate email, stale version.         |
| 409    | `PREREQUISITE_NOT_MET`  | Enrolment or unlock blocked; `details.missing[]` names them. |
| 422    | `VALIDATION_FAILED`     | Field-level validation failed.                               |
| 423    | `ATTEMPT_LIMIT_REACHED` | No quiz attempts remaining.                                  |
| 423    | `DEADLINE_PASSED`       | Late submission not permitted.                               |
| 429    | `RATE_LIMITED`          | Too many requests.                                           |
| 500    | `INTERNAL_ERROR`        | Unexpected server fault.                                     |

### 1.3 Collection parameters

`page`, `pageSize` (default 20, max 100), `sort` (`field:asc|desc`), `q` (free text),
plus documented per-endpoint filters.

### 1.4 Authentication

httpOnly, Secure, SameSite=Lax session cookie issued by the backend. The frontend stores
no token and no password. `GET /auth/session` resolves the current user, roles and
membership status on load.

---

## 2. Authentication and membership

| Method | Path                        | Body / params         | Returns                                                          | Rules                             |
| ------ | --------------------------- | --------------------- | ---------------------------------------------------------------- | --------------------------------- |
| POST   | `/auth/register`            | `RegistrationInput`   | `201 { user }`                                                   | BR-001, BR-007                    |
| POST   | `/auth/login`               | `{ email, password }` | `200 { user, roles, membershipStatus }`                          | —                                 |
| POST   | `/auth/logout`              | —                     | `204`                                                            | —                                 |
| GET    | `/auth/session`             | —                     | `200 { user, roles, permissions, membershipStatus, onboarding }` | —                                 |
| POST   | `/auth/verify-email`        | `{ token }`           | `200 { verified: true }`                                         | —                                 |
| POST   | `/auth/verify-email/resend` | `{ email }`           | `202`                                                            | rate limited                      |
| POST   | `/auth/forgot-password`     | `{ email }`           | `202`                                                            | always 202, no account disclosure |
| POST   | `/auth/reset-password`      | `{ token, password }` | `200`                                                            | —                                 |
| PATCH  | `/me/profile`               | `ProfileInput`        | `200 { user }`                                                   | own record only                   |
| POST   | `/me/onboarding`            | `{ step, payload }`   | `200 { onboarding }`                                             | FR-107                            |

`RegistrationInput`:

```ts
{
  fullName: string;          // 3–80 chars
  email: string;             // unique
  registrationNumber: string;// institution format
  phone: string;             // +255 or local format
  institution: string;
  programme: string;
  yearOfStudy: 1 | 2 | 3 | 4;
  interests: string[];       // ≥ 1
  skillLevel: 'beginner' | 'intermediate' | 'advanced';
  githubUsername?: string;
  password: string;          // ≥ 8, letter + digit
}
```

---

## 3. Learning content

| Method | Path                      | Returns                                      | Notes                                                                 |
| ------ | ------------------------- | -------------------------------------------- | --------------------------------------------------------------------- |
| GET    | `/paths`                  | `LearningPath[]`                             | public                                                                |
| GET    | `/paths/:slug`            | `LearningPathDetail`                         | includes ordered courses and per-user stage state when authenticated  |
| POST   | `/paths/:id/enrolments`   | `201 { enrolment }`                          | BR-020                                                                |
| GET    | `/courses`                | `Course[]`                                   | filters: `category`, `difficulty`, `pathId`, `status`, `instructorId` |
| GET    | `/courses/:slug`          | `CourseDetail`                               | drafts visible only to assigned instructor and admins (BR-023)        |
| POST   | `/courses/:id/enrolments` | `201 { enrolment }`                          | 409 `PREREQUISITE_NOT_MET`, 409 `CONFLICT` (BR-021, BR-024)           |
| GET    | `/me/courses`             | `EnrolledCourse[]`                           | grouped progress                                                      |
| GET    | `/courses/:id/curriculum` | `Module[]`                                   | includes per-item completion and lock reason                          |
| GET    | `/lessons/:id`            | `Lesson`                                     | content blocks and resources                                          |
| POST   | `/lessons/:id/completion` | `200 { progress }`                           | BR-034; returns recomputed course progress                            |
| DELETE | `/lessons/:id/completion` | `200 { progress }`                           | undo                                                                  |
| PUT    | `/lessons/:id/bookmark`   | `200` / `DELETE` to remove                   | FR-411                                                                |
| PUT    | `/lessons/:id/notes`      | `{ body }` → `200`                           | FR-412                                                                |
| POST   | `/lessons/:id/issues`     | `{ description }` → `201`                    | FR-414                                                                |
| GET    | `/me/resume`              | `{ courseSlug, itemType, itemId, position }` | FR-409                                                                |

---

## 4. Assessment

### 4.1 Quizzes

| Method | Path                    | Returns                                                                  | Rules                                    |
| ------ | ----------------------- | ------------------------------------------------------------------------ | ---------------------------------------- |
| GET    | `/quizzes/:id`          | `QuizMeta` — instructions, limits, question count. **No answers.**       | FR-502                                   |
| POST   | `/quizzes/:id/attempts` | `201 { attemptId, questions, expiresAt }`                                | 423 `ATTEMPT_LIMIT_REACHED` (BR-040)     |
| GET    | `/attempts/:id`         | `{ answers, flags, expiresAt }`                                          | restores an in-progress attempt (BR-048) |
| PATCH  | `/attempts/:id/answers` | `{ questionId, value, flagged? }` → `204`                                | autosave (FR-507)                        |
| POST   | `/attempts/:id/submit`  | `200 { result }`                                                         | BR-042, BR-043                           |
| GET    | `/attempts/:id/result`  | `AttemptResult` — per-question correctness, explanations, revision links | BR-046                                   |
| GET    | `/quizzes/:id/attempts` | `AttemptSummary[]`                                                       | FR-513                                   |

`AttemptResult` separates `provisionalScore`, `pendingReviewCount` and `finalScore` (BR-044).

### 4.2 Assignments

| Method | Path                           | Returns                                                              | Rules                                      |
| ------ | ------------------------------ | -------------------------------------------------------------------- | ------------------------------------------ |
| GET    | `/me/assignments`              | `AssignmentSummary[]`                                                | filters: `status`, `courseId`, `dueBefore` |
| GET    | `/assignments/:id`             | `AssignmentDetail` — requirements, rubric, resources, accepted types | FR-602                                     |
| POST   | `/assignments/:id/submissions` | `201 { submission }`                                                 | 423 `DEADLINE_PASSED` (BR-050, BR-051)     |
| GET    | `/assignments/:id/submissions` | `Submission[]` — every version, newest first                         | BR-052                                     |
| GET    | `/submissions/:id`             | `SubmissionDetail` with feedback                                     | —                                          |

`SubmissionInput`: `{ files?: FileRef[]; repositoryUrl?: string; liveUrl?: string; response?: string }`
— the backend validates against the assignment's `acceptedSubmissionTypes`.

### 4.3 Labs and challenges

| Method | Path                             | Returns                                                         |
| ------ | -------------------------------- | --------------------------------------------------------------- |
| GET    | `/labs/:id`                      | `LabDetail` — steps, tools, hints, checklist                    |
| PUT    | `/labs/:id/checklist`            | `{ itemId, checked }` → `200 { checklist }`                     |
| POST   | `/labs/:id/hints/:hintId/reveal` | `200 { hint }` (BR-062)                                         |
| POST   | `/labs/:id/submissions`          | `201 { submission }`                                            |
| GET    | `/challenges`                    | `Challenge[]` — filters `technology`, `difficulty`, `completed` |
| GET    | `/challenges/featured`           | `{ daily, weekly }` (BR-065)                                    |
| GET    | `/challenges/:id`                | `ChallengeDetail`                                               |
| POST   | `/challenges/:id/submissions`    | `201 { submission }` — never executed (BR-063)                  |

---

## 5. Progress, notifications, administration

| Method  | Path                           | Returns                                                               |
| ------- | ------------------------------ | --------------------------------------------------------------------- |
| GET     | `/me/progress`                 | `{ overall, byCourse[], bySkill[], weeklyActivity[], streak }`        |
| GET     | `/courses/:id/progress`        | `{ components[], overall, mandatoryOutstanding[] }` (BR-030 – BR-032) |
| GET     | `/me/notifications`            | `Notification[]` — `unreadCount` in `meta`                            |
| PATCH   | `/notifications/:id`           | `{ read: true }` → `200`                                              |
| POST    | `/notifications/read-all`      | `204`                                                                 |
| GET/PUT | `/me/notification-preferences` | `Preferences`                                                         |
| GET     | `/announcements`               | `Announcement[]` — filter `scope=global\|course`                      |
| GET     | `/me/dashboard`                | aggregated dashboard payload (one request, FR-2xx)                    |

### 5.1 Instructor

Built in Phase 5 and exercised by `src/mocks/handlers/instructor.ts`. Every path below is
implemented against the mock store, so these are the shapes the Express API has to match.

**Authoring**

| Method | Path                                             | Returns                                                                |
| ------ | ------------------------------------------------ | ---------------------------------------------------------------------- |
| GET    | `/teach/dashboard`                               | `InstructorDashboardView` — queue, courses, flagged students           |
| GET    | `/teach/courses`                                 | `InstructorCourseSummary[]`                                            |
| POST   | `/teach/courses`                                 | `{ slug }` — always created as a draft (BR-070)                        |
| GET    | `/teach/courses/:slug`                           | `CourseBuilderView`, including `publishBlockers`                       |
| PATCH  | `/teach/courses/:slug`                           | `CourseBuilderView`; 422 `{ fieldErrors }` on invalid meta             |
| PUT    | `/teach/courses/:slug/publication`               | `{ published }` → `{ status, blockers }`; 422 with `details.blockers`  |
| POST   | `/teach/courses/:slug/modules`                   | `CourseBuilderView`                                                    |
| PATCH  | `/teach/courses/:slug/modules/:moduleId`         | `CourseBuilderView`                                                    |
| DELETE | `/teach/courses/:slug/modules/:moduleId`         | `CourseBuilderView`; 422 if a student has completed any item in it     |
| POST   | `/teach/courses/:slug/modules/:moduleId/move`    | `{ direction }` → `CourseBuilderView`                                  |
| POST   | `/teach/courses/:slug/modules/:moduleId/items`   | `ItemPayload` → `CourseBuilderView`; creates the empty record too      |
| PATCH  | `/teach/courses/:slug/items/:itemId`             | partial `ItemPayload` → `CourseBuilderView`                            |
| DELETE | `/teach/courses/:slug/items/:itemId`             | `CourseBuilderView`; 422 once a student has completed it               |
| POST   | `/teach/courses/:slug/items/:itemId/move`        | `{ direction }` → `CourseBuilderView`                                  |
| GET    | `/teach/courses/:slug/lessons/:itemId`           | `LessonEditorView`                                                     |
| PUT    | `/teach/courses/:slug/lessons/:itemId`           | `{ summary, blocks, resources }` → `LessonEditorView`                  |
| GET    | `/teach/courses/:slug/quizzes/:itemId`           | `QuizEditorView` — **with** the answer key (author only)               |
| PUT    | `/teach/courses/:slug/quizzes/:itemId`           | `QuizSettingsPayload` → `QuizEditorView`                               |
| PUT    | `/teach/courses/:slug/quizzes/:itemId/questions` | `Question` → `QuizEditorView`; 422 per question-type rule              |
| DELETE | `…/questions/:questionId`                        | `QuizEditorView`                                                       |
| POST   | `…/questions/:questionId/move`                   | `{ direction }` → `QuizEditorView`                                     |
| POST   | `…/questions/import`                             | `{ entryId }` → `QuizEditorView`; copies, never references (ADR-024)   |
| GET    | `/teach/questions`                               | `QuestionBankEntry[]`; filters `q`, `type`, `courseSlug`               |
| POST   | `/teach/questions`                               | `{ courseSlug, question, tags }` → `QuestionBankEntry`                 |
| DELETE | `/teach/questions/:entryId`                      | `{ deleted: true }`                                                    |
| GET    | `/teach/courses/:slug/assignments/:itemId`       | `AssignmentEditorView`                                                 |
| PUT    | `/teach/courses/:slug/assignments/:itemId`       | assignment body → `AssignmentEditorView`; 422 unless rubric totals 100 |
| GET    | `/teach/courses/:slug/labs/:itemId`              | `LabEditorView`                                                        |
| PUT    | `/teach/courses/:slug/labs/:itemId`              | lab body → `LabEditorView`; 422 if a step has no expected result       |
| GET    | `/teach/challenges`                              | `Challenge[]`                                                          |
| PUT    | `/teach/challenges`                              | `Challenge` → `{ slug }`; creates when `id` is empty                   |

**Review, grading and monitoring**

| Method | Path                                      | Returns                                                                     |
| ------ | ----------------------------------------- | --------------------------------------------------------------------------- |
| GET    | `/teach/review`                           | `{ items, courses }`; filters `kind`, `courseSlug`, `q`; oldest first       |
| GET    | `/teach/review/submissions/:submissionId` | `SubmissionReviewView`, including every earlier version                     |
| POST   | `/teach/review/submissions/:submissionId` | `GradePayload` → `SubmissionReviewView`; 422 without feedback (BR-057)      |
| GET    | `/teach/review/attempts/:attemptId`       | `AttemptReviewView` — the questions a human must mark, with model answers   |
| POST   | `/teach/review/attempts/:attemptId`       | `AttemptMarkPayload` → `AttemptReviewView`; 422 if a mark exceeds the marks |
| GET    | `/teach/students`                         | `{ rows, courses }`; optional `courseSlug`                                  |
| GET    | `/teach/announcements`                    | `{ announcements, courses }`                                                |
| POST   | `/teach/courses/:slug/announcements`      | `{ title, body }` → `{ id }`; notifies every enrolled student               |

**Status codes used by these endpoints**

- `403 FORBIDDEN` — the course is assigned to another instructor (BR-070), or the caller
  lacks the permission.
- `404 NOT_FOUND` — including a draft course requested by anyone but its author or an
  administrator (FR-1015).
- `422 VALIDATION_FAILED` — publish blockers (in `details.blockers`), rubric weights,
  missing feedback, a mark out of range, deleting content with student records against it.

### 5.2 Administration

Built in Phase 6 and exercised by `src/mocks/handlers/administration.ts`.

| Method | Path                                         | Returns                                                                      |
| ------ | -------------------------------------------- | ---------------------------------------------------------------------------- |
| GET    | `/admin/dashboard`                           | `AdminDashboardView` — counted, not stored (ADR-029)                         |
| GET    | `/admin/membership-requests`                 | `MembershipRequest[]`, longest wait first                                    |
| POST   | `/admin/membership-requests/:userId/approve` | `200`; 422 if already active (BR-002)                                        |
| POST   | `/admin/membership-requests/:userId/reject`  | `{ reason }` → `200`; 422 if the reason is empty (BR-003)                    |
| POST   | `/admin/membership-requests/approve-bulk`    | `{ userIds }` → `{ approved[], failed[] }` — a refusal per id, not per batch |
| GET    | `/admin/members`                             | `MemberPage`; filters `q`, `status`, `role`, `programme`, `year`, `page`     |
| GET    | `/admin/members/:userId`                     | `MemberDetail` with enrolments, submissions, activity and assignable roles   |
| POST   | `/admin/members/:userId/suspend`             | `{ reason }` → `200`; refuses the last super administrator (BR-014)          |
| POST   | `/admin/members/:userId/reactivate`          | `200`; restores access and loses nothing (BR-006)                            |
| PUT    | `/admin/members/:userId/roles`               | `{ roles }` → `200`; 403 per BR-011 to BR-013                                |
| GET    | `/admin/courses`                             | `{ courses, instructors }`, each course with its publish checklist           |
| PUT    | `/admin/courses/:slug/instructor`            | `{ instructorId }` → `200`; 422 unless they hold an active instructor role   |
| PUT    | `/admin/courses/:slug/publication`           | `{ published }` → `200` or 422 with `details.blockers` (BR-073)              |
| GET    | `/admin/paths`                               | `{ paths, courses }`; each path reports courses that are not published       |
| PUT    | `/admin/paths/:slug/courses`                 | `{ courseSlugs }` → `200`; 422 if empty or unknown                           |
| GET    | `/admin/announcements`                       | `AdminAnnouncement[]` — club-wide and course, with reach                     |
| POST   | `/admin/announcements`                       | `{ title, body }` → `201`; notifies every active member                      |
| DELETE | `/admin/announcements/:id`                   | `200`; notifications already sent are not recalled                           |
| GET    | `/admin/reports/:kind`                       | `ReportTable` for `membership`, `completion`, `submissions`, `engagement`    |
| GET    | `/admin/analytics`                           | `PlatformAnalytics`                                                          |
| GET    | `/admin/activity`                            | `{ entries, actors }`; filters `action`, `actorId`, `q`                      |
| GET    | `/admin/settings`                            | `PlatformSettings`                                                           |
| PUT    | `/admin/settings`                            | `PlatformSettings` → `200`; 422 on name, address or window                   |
| GET    | `/admin/system/admins`                       | administrators; super administrator only (FR-1116)                           |

CSV export is done in the browser from the report payload, so there is no export endpoint.
A backend that prefers to stream large exports may add `?format=csv`, which the client would
then use instead.

---

## 6. Backend enforcement obligations

Frontend checks are user-experience only (BR-017, NFR-011). The backend **must** independently enforce:

1. **Authentication** on every non-public endpoint.
2. **Membership status** — only `active` members reach learning content (BR-001, BR-020).
3. **Every row of the permission matrix** in `docs/information-architecture.md` §3, including
   `assigned`-scoped instructor permissions and `own`-scoped record access.
4. **Prerequisites** on enrolment and module unlock, applied to every item endpoint and not
   only to the pages that list them (BR-021, BR-026, ADR-021).
5. **Quiz integrity** — never send correct answers before submission (ADR-019); authoritative
   server-side timer, which the browser only displays; attempt-limit enforcement; server-side
   grading, treating any score sent by the client as untrusted (BR-040 – BR-046).
6. **Deadlines** evaluated server-side in Africa/Dar_es_Salaam (BR-051, BR-101).
7. **Submission immutability** — prior versions and their feedback cannot be altered (BR-052, BR-057).
8. **Grading authority** — only the assigned instructor or an administrator (BR-054).
9. **Publishing validation** — the server re-runs every rule in BR-071.
10. **Role-change restrictions**, including the last-super-administrator guard (BR-011 – BR-014).
11. **Reward idempotency** — experience points and achievements granted at most once (BR-064, BR-090).
12. **Privacy defaults** — portfolio and leaderboard visibility opt-in (BR-091, BR-092).
13. **Uploads** — type and size validation, virus scanning, no execution of submitted code (BR-063).
14. **Rate limiting** on registration, login, password reset and verification resend.
15. **Audit logging** of every membership, role, publication and grading action.
16. **Certificate verification** against real issuance records before any authenticity claim (C-7).
17. **Marking arithmetic** — recompute both the rubric score and the settled quiz percentage
    server-side with the rules in `src/features/instructor/lib/marking.ts`; a score sent by a
    client is a suggestion (BR-055, ADR-025).
18. **One mark per version** — refuse a second grade on a submission already graded or
    approved; a change of mind is a new version (BR-052, ADR-022).
19. **Mandatory feedback** — refuse any grading action whose feedback is empty, including a
    pass (BR-057, ADR-022).
20. **Draft visibility** — a draft course is readable only by its assigned instructor and
    administrators, and is absent from every catalogue listing (FR-1015, BR-023).
21. **Content deletion** — refuse to delete a module or item that any student has a
    completion or submission against.
22. **Self-administration** — refuse any membership or role change a user makes to their own
    account, whatever their role (BR-013).
23. **Bulk operations** — report a per-item outcome; never fail a whole batch because one
    member of it was refused.
24. **Activity log** — write an entry, with the actor, for every membership, role,
    assignment, publication, grading and settings change, and never let a client write one.

---

## 7. Not yet contracted

Realtime notifications (polling in the MVP), file storage URLs and signing, email delivery,
automated code evaluation, and search beyond simple field matching.
