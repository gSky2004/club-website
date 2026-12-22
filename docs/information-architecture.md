# Information Architecture

---

## 1. Sitemap

```
Public
├── /                         Home
├── /about                    About the club
├── /paths                    Learning paths
│   └── /paths/:slug          Path detail
├── /courses                  Course catalogue
│   └── /courses/:slug        Course detail
├── /projects                 Project showcase
│   └── /projects/:slug       Project detail
├── /events                   Events
│   └── /events/:slug         Event detail
├── /verify                   Certificate verification
├── /contact                  Contact
├── /login                    Sign in
├── /register                 Register
├── /verify-email             Email verification
├── /forgot-password          Request reset
└── /reset-password           Set new password

Membership status (authenticated, non-active)
├── /membership/pending
├── /membership/rejected
└── /membership/suspended

Onboarding (authenticated, active, incomplete profile)
└── /onboarding/:step         profile → interests → level → path

Student workspace  /app
├── /app                      Dashboard
├── /app/paths                My learning paths
│   └── /app/paths/:slug      Path roadmap
├── /app/catalogue            Course catalogue
│   └── /app/catalogue/:slug  Course detail
├── /app/courses              My courses
│   └── /app/courses/:slug    Course overview
├── /app/assignments          My assignments
│   └── /app/assignments/:id  Assignment detail and submission
├── /app/labs                 My labs
│   └── /app/labs/:id         Lab detail
├── /app/challenges           Challenges
│   └── /app/challenges/:id   Challenge detail
├── /app/progress             Progress and analytics
├── /app/achievements         Achievements            (phase 7)
├── /app/leaderboard          Leaderboards            (phase 7)
├── /app/forum                Discussion forum        (phase 7)
├── /app/projects             Project hub             (phase 8)
│   └── /app/projects/:id     Project workspace
├── /app/certificates         My certificates         (phase 8)
├── /app/events               Events and registration (phase 7)
├── /app/notifications        Notification centre
├── /app/announcements        Announcements
├── /app/profile              Profile and portfolio
└── /app/settings             Account, theme, notification preferences

Learning workspace (dedicated distraction-free layout)
└── /learn/:courseSlug/:itemType/:itemId
    itemType ∈ lesson | quiz | lab | assignment

Quiz runner (focused layout)
├── /learn/:courseSlug/quiz/:quizId            Instructions
├── /learn/:courseSlug/quiz/:quizId/attempt    Attempt
└── /learn/:courseSlug/quiz/:quizId/result/:attemptId

Instructor workspace  /teach
├── /teach                    Instructor dashboard
├── /teach/courses            Assigned courses
│   ├── /teach/courses/new    Course creation wizard
│   └── /teach/courses/:id    Course editor
│       ├── /modules          Module builder
│       ├── /modules/:moduleId/lessons/:lessonId   Lesson editor
│       ├── /quizzes/:quizId  Quiz builder
│       ├── /assignments/:id  Assignment builder
│       ├── /labs/:id         Lab builder
│       ├── /resources        Resource manager
│       ├── /announcements    Course announcements
│       ├── /students         Enrolled students
│       └── /preview          Student preview
├── /teach/questions          Question bank
├── /teach/challenges         Challenge builder
├── /teach/review             Submission review queue
│   └── /teach/review/:id     Grading interface
└── /teach/students           Student monitoring

Administration  /admin
├── /admin                    Admin dashboard
├── /admin/membership         Membership requests
├── /admin/members            Member management
│   └── /admin/members/:id    Member detail
├── /admin/instructors        Instructor management
├── /admin/courses            Course management
├── /admin/paths              Learning path management
├── /admin/announcements      Announcement management
├── /admin/events             Event management
├── /admin/projects           Project management
├── /admin/reports            Reports
├── /admin/analytics          Platform analytics
├── /admin/activity           Activity log
└── /admin/settings           Platform settings

Super administration  /admin/system
├── /admin/system/admins      Administrator management
├── /admin/system/permissions System permissions
└── /admin/system/health      System activity

Utility
├── /unauthorised             Not authorised
└── *                         404
```

---

## 2. Route table

Guard key: `public` · `auth` (signed in) · `active` (approved member) · `role:<role>`.

| Route                                 | Guard                    | Layout           | Primary requirement |
| ------------------------------------- | ------------------------ | ---------------- | ------------------- |
| `/`                                   | public                   | PublicLayout     | FR-001              |
| `/about`                              | public                   | PublicLayout     | FR-002              |
| `/paths`, `/paths/:slug`              | public                   | PublicLayout     | FR-003              |
| `/courses`, `/courses/:slug`          | public                   | PublicLayout     | FR-004, FR-005      |
| `/projects`                           | public                   | PublicLayout     | FR-006              |
| `/events`                             | public                   | PublicLayout     | FR-007              |
| `/verify`                             | public                   | PublicLayout     | FR-008              |
| `/contact`                            | public                   | PublicLayout     | FR-009              |
| `/login`, `/register`                 | public                   | AuthLayout       | FR-101, FR-103      |
| `/verify-email`                       | public                   | AuthLayout       | FR-104              |
| `/forgot-password`, `/reset-password` | public                   | AuthLayout       | FR-105              |
| `/membership/*`                       | auth                     | StatusLayout     | FR-106              |
| `/onboarding/:step`                   | auth + active            | OnboardingLayout | FR-107              |
| `/app/**`                             | auth + active            | AppLayout        | FR-2xx – FR-9xx     |
| `/learn/**`                           | auth + active + enrolled | LearnLayout      | FR-407, FR-413      |
| `/teach/**`                           | role:instructor          | AppLayout        | FR-10xx             |
| `/admin/**`                           | role:admin               | AppLayout        | FR-11xx             |
| `/admin/system/**`                    | role:superadmin          | AppLayout        | FR-1116             |
| `/unauthorised`                       | auth                     | AppLayout        | FR-112              |

---

## 3. Role and permission matrix

`✓` permitted · `—` not permitted · `own` limited to own records · `assigned` limited to assigned courses.

| Permission               | Student | Instructor | Admin | Super Admin |
| ------------------------ | ------- | ---------- | ----- | ----------- |
| `public.view`            | ✓       | ✓          | ✓     | ✓           |
| `profile.manage.own`     | ✓       | ✓          | ✓     | ✓           |
| `course.view.published`  | ✓       | ✓          | ✓     | ✓           |
| `course.enrol`           | ✓       | ✓          | ✓     | ✓           |
| `lesson.complete`        | own     | own        | own   | own         |
| `quiz.attempt`           | ✓       | ✓          | ✓     | ✓           |
| `assignment.submit`      | ✓       | ✓          | ✓     | ✓           |
| `lab.submit`             | ✓       | ✓          | ✓     | ✓           |
| `challenge.submit`       | ✓       | ✓          | ✓     | ✓           |
| `progress.view.own`      | ✓       | ✓          | ✓     | ✓           |
| `certificate.view.own`   | ✓       | ✓          | ✓     | ✓           |
| `course.create`          | —       | ✓          | ✓     | ✓           |
| `course.edit`            | —       | assigned   | ✓     | ✓           |
| `course.publish`         | —       | assigned   | ✓     | ✓           |
| `course.delete`          | —       | —          | ✓     | ✓           |
| `lesson.manage`          | —       | assigned   | ✓     | ✓           |
| `quiz.manage`            | —       | assigned   | ✓     | ✓           |
| `assignment.manage`      | —       | assigned   | ✓     | ✓           |
| `lab.manage`             | —       | assigned   | ✓     | ✓           |
| `challenge.manage`       | —       | ✓          | ✓     | ✓           |
| `question-bank.manage`   | —       | own        | ✓     | ✓           |
| `submission.review`      | —       | assigned   | ✓     | ✓           |
| `submission.grade`       | —       | assigned   | ✓     | ✓           |
| `student.monitor`        | —       | assigned   | ✓     | ✓           |
| `announcement.course`    | —       | assigned   | ✓     | ✓           |
| `membership.approve`     | —       | —          | ✓     | ✓           |
| `membership.reject`      | —       | —          | ✓     | ✓           |
| `member.suspend`         | —       | —          | ✓     | ✓           |
| `member.view.all`        | —       | —          | ✓     | ✓           |
| `role.assign.instructor` | —       | —          | ✓     | ✓           |
| `role.assign.admin`      | —       | —          | —     | ✓           |
| `instructor.assign`      | —       | —          | ✓     | ✓           |
| `path.manage`            | —       | —          | ✓     | ✓           |
| `announcement.global`    | —       | —          | ✓     | ✓           |
| `event.manage`           | —       | —          | ✓     | ✓           |
| `project.manage`         | —       | —          | ✓     | ✓           |
| `report.view`            | —       | —          | ✓     | ✓           |
| `analytics.platform`     | —       | —          | ✓     | ✓           |
| `activity-log.view`      | —       | —          | ✓     | ✓           |
| `settings.platform`      | —       | —          | ✓     | ✓           |
| `admin.manage`           | —       | —          | —     | ✓           |
| `permission.manage`      | —       | —          | —     | ✓           |
| `system.monitor`         | —       | —          | —     | ✓           |

Every row is a backend enforcement obligation; see `docs/api-contracts.md` §6.

---

## 4. Navigation model

**Public header:** wordmark · Learning paths · Courses · Projects · Events · About ·
Verify certificate · Sign in · **Join the club**.

**Authenticated sidebar (student):** Dashboard · My courses · Learning paths · Catalogue ·
Assignments · Labs · Challenges · Progress · Projects · Achievements · Community ·
Certificates. Collapsible to icon rail; persisted per user.

**Authenticated sidebar (instructor):** Dashboard · My courses · Review queue · Question bank ·
Challenges · Students · Announcements.

**Authenticated sidebar (admin):** Dashboard · Membership · Members · Instructors · Courses ·
Learning paths · Announcements · Events · Projects · Reports · Analytics · Activity log · Settings.

**Top bar:** breadcrumbs · global search · notification bell · theme switcher · profile menu
containing the workspace switcher for multi-role users.

**Mobile:** sidebar becomes a bottom bar of five primary destinations (Dashboard, Courses,
Learn, Challenges, Profile) plus a "More" drawer holding the remainder.

**Learning workspace:** its own layout — curriculum rail (drawer on mobile), content column,
optional right panel for notes, bookmarks, resources and discussion.

---

## 5. Content hierarchy

```
LearningPath
└── Course (ordered, with prerequisites)
    ├── Module (ordered)
    │   ├── Lesson
    │   ├── Quiz
    │   ├── Lab
    │   └── Assignment
    ├── Final assessment
    └── Final project
```

Mandatory flags on each item drive unlocking (BR-026) and certification (FR-909).
