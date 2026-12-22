# Business Rules

Rules the interface must honour and the future backend must enforce.
`BR-xxx` ids are referenced from implementation and tests.

---

## 1. Membership

| Id     | Rule                                                                                                                                     |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| BR-001 | Registration creates an account with `membershipStatus = pending`. Pending accounts may sign in but reach only status and profile pages. |
| BR-002 | Only Administrator or Super Administrator may change membership status.                                                                  |
| BR-003 | Rejection requires a non-empty reason, which is shown to the applicant.                                                                  |
| BR-004 | A rejected applicant may reapply once the administrator permits it; reapplication reuses the same account.                               |
| BR-005 | Suspension revokes access to learning content but preserves all progress, submissions and grades.                                        |
| BR-006 | Reactivation restores the previous status and access without data loss.                                                                  |
| BR-007 | Email must be unique across accounts; registration number must be unique among students.                                                 |

## 2. Roles and permissions

| Id     | Rule                                                                                                   |
| ------ | ------------------------------------------------------------------------------------------------------ |
| BR-010 | A user may hold several roles; the effective permission set is the union of their roles.               |
| BR-011 | Super Administrator alone may grant or revoke the Administrator role.                                  |
| BR-012 | Administrator may grant or revoke the Instructor role and assign instructors to courses.               |
| BR-013 | No user may change their own role or membership status.                                                |
| BR-014 | At least one Super Administrator must exist at all times; the last one cannot be demoted or suspended. |
| BR-015 | Instructors may edit only courses they are assigned to.                                                |
| BR-016 | Instructors enrolled as learners in another course have student permissions there only.                |
| BR-017 | Every frontend permission check is advisory; the backend must re-check on every request.               |

## 3. Enrolment and prerequisites

| Id     | Rule                                                                               |
| ------ | ---------------------------------------------------------------------------------- |
| BR-020 | Only accounts with `membershipStatus = active` may enrol.                          |
| BR-021 | A course may be enrolled in only when every prerequisite course is completed.      |
| BR-022 | A blocked enrolment must name each unmet prerequisite.                             |
| BR-023 | Enrolment in a published course only; drafts are invisible to students.            |
| BR-024 | Enrolling twice in the same course is not possible; the action becomes "continue". |
| BR-025 | Unpublishing a course preserves access for already-enrolled students.              |
| BR-026 | A module unlocks when every mandatory item in the preceding module is complete.    |
| BR-027 | An instructor cannot enrol as a student in a course they teach.                    |

## 4. Progress and completion

| Id     | Rule                                                                                                                                 |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| BR-030 | Course progress is computed from recorded activity only. No progress value is stored as a literal.                                   |
| BR-031 | Default component weighting: lessons 20%, quizzes 20%, labs 20%, assignments 20%, final project 20%.                                 |
| BR-032 | When a course omits a component, its weight is redistributed proportionally across the remaining components so the total stays 100%. |
| BR-033 | Weighting is configurable per course; the course's own configuration overrides the default.                                          |
| BR-034 | A lesson counts as complete only when explicitly marked complete by the student.                                                     |
| BR-035 | A quiz counts toward progress when its best attempt reaches the passing score.                                                       |
| BR-036 | An assignment counts toward progress when its status is `approved` or `graded` at or above the pass mark.                            |
| BR-037 | A course is complete when every mandatory item is complete and the final assessment is passed.                                       |
| BR-038 | Course completion and assessment performance are distinct: a student may complete a course with a low average grade.                 |
| BR-039 | Progress is held per enrolment; re-enrolment after completion does not reset or duplicate it.                                        |

## 5. Quizzes and examinations

| Id     | Rule                                                                                                          |
| ------ | ------------------------------------------------------------------------------------------------------------- |
| BR-040 | An attempt may start only when attempts used are fewer than the attempt limit.                                |
| BR-041 | The timer starts when the attempt starts and continues while the tab is closed.                               |
| BR-042 | On expiry, the attempt is submitted automatically with recorded answers and marked `time_expired`.            |
| BR-043 | Objective question types are graded automatically; short answer and code answer require instructor review.    |
| BR-044 | The provisional score excludes questions awaiting review and is labelled provisional.                         |
| BR-045 | The best attempt determines pass/fail and progress contribution.                                              |
| BR-046 | Correct answers and explanations are revealed only after submission.                                          |
| BR-047 | Partial credit on multiple-selection questions follows the quiz configuration; the default is all-or-nothing. |
| BR-048 | In-progress answers persist locally and are restored on reload of the same attempt.                           |

## 6. Assignments

| Id     | Rule                                                                                                     |
| ------ | -------------------------------------------------------------------------------------------------------- |
| BR-050 | A submission is accepted only in the formats the assignment configures.                                  |
| BR-051 | Submitting after the deadline is accepted only when late submission is permitted, and is marked late.    |
| BR-052 | Every submission is versioned; earlier versions and their feedback are immutable.                        |
| BR-053 | Resubmission is permitted when status is `changes_requested`, or while `submitted` before review begins. |
| BR-054 | Only the assigned instructor or an administrator may grade.                                              |
| BR-055 | A grade requires a rubric score for each criterion; criterion weights total 100.                         |
| BR-056 | `changes_requested` requires written comments.                                                           |
| BR-057 | Grading the newest version never alters the recorded grade of an earlier version.                        |

## 7. Labs and challenges

| Id     | Rule                                                                                                     |
| ------ | -------------------------------------------------------------------------------------------------------- |
| BR-060 | Lab checklist state is per student per lab and persists between sessions.                                |
| BR-061 | A lab is complete when every mandatory checklist item is ticked and required deliverables are submitted. |
| BR-062 | Hints are revealed individually and the count revealed is recorded.                                      |
| BR-063 | Submitted code is never executed by the platform.                                                        |
| BR-064 | Challenge experience points are awarded at most once per challenge per student.                          |
| BR-065 | The daily challenge rotates at 00:00 Africa/Dar_es_Salaam; the weekly challenge rotates on Monday.       |

## 8. Content authoring

| Id     | Rule                                                                                                                                                                         |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-070 | New courses are created as `draft` and are invisible to students.                                                                                                            |
| BR-071 | Publishing requires: a title, a description, at least one learning objective, at least one module, every module holding at least one item, and every lesson holding content. |
| BR-072 | Preview renders student-facing content without recording progress.                                                                                                           |
| BR-073 | Reordering modules or lessons renumbers positions contiguously.                                                                                                              |
| BR-074 | Deleting a module or lesson with recorded student activity requires explicit confirmation and archives rather than destroys the activity record.                             |
| BR-075 | Unsaved builder changes must be confirmed before navigation.                                                                                                                 |

## 9. Notifications

| Id     | Rule                                                                                                                                                                                                                               |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-080 | A notification is created for: membership decision, new material in an enrolled course, new assignment, deadline within 48 hours, graded submission, new feedback, new challenge, course completion and upcoming registered event. |
| BR-081 | Each notification carries a deep link to the item it concerns.                                                                                                                                                                     |
| BR-082 | Notifications respect per-category preferences; a disabled category creates none.                                                                                                                                                  |
| BR-083 | Deadline reminders are generated once per assignment per student.                                                                                                                                                                  |

## 10. Gamification and privacy

| Id     | Rule                                                                                                              |
| ------ | ----------------------------------------------------------------------------------------------------------------- |
| BR-090 | Experience points are awarded once per qualifying activity; repeating an activity awards nothing further.         |
| BR-091 | A student who opts out of public rankings is excluded from every leaderboard while retaining personal statistics. |
| BR-092 | Portfolio and profile visibility is private by default; public exposure is opt-in.                                |
| BR-093 | Demonstration certificates are visibly labelled as samples and make no verification claim.                        |

## 11. Data and time

| Id     | Rule                                                                                      |
| ------ | ----------------------------------------------------------------------------------------- |
| BR-100 | All dates and times are displayed in Africa/Dar_es_Salaam unless the user sets otherwise. |
| BR-101 | Deadlines are evaluated against Africa/Dar_es_Salaam local time.                          |
| BR-102 | Stored timestamps are ISO 8601 with timezone offset.                                      |
| BR-103 | No credentials, tokens or passwords are written to browser storage.                       |
