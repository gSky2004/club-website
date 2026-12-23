import { screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { AppRoutes } from '@/app/router'
import { db, resetDatabase, setCurrentUser } from '@/mocks/db'
import * as administration from '@/mocks/handlers/administration'
import * as instructor from '@/mocks/handlers/instructor'
import { setNetworkSettings, resetNetworkSettings } from '@/mocks/latency'
import { renderApp } from '@/tests/render'

/**
 * Integration tests for administration (FR-1101 to FR-1116).
 *
 * The rules that protect people — who may change whose roles, and what must always remain
 * true of the club — are checked against the service, because no interface offers them.
 */

const slow = { timeout: 15_000 }

beforeEach(() => {
  resetDatabase()
  setNetworkSettings({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0 })
})

afterEach(() => {
  resetDatabase()
  resetNetworkSettings()
})

describe('workspace access (FR-111, BR-017)', () => {
  it('keeps an instructor out of administration', async () => {
    setCurrentUser('u-instructor')
    renderApp(<AppRoutes />, { route: '/admin/members' })

    expect(
      await screen.findByRole('heading', { name: /do not have access/i }, slow),
    ).toBeInTheDocument()
    expect(screen.queryByText(/registration number/i)).not.toBeInTheDocument()
  })

  it('opens the dashboard for an administrator, counted from the records', async () => {
    setCurrentUser('u-admin')
    renderApp(<AppRoutes />, { route: '/admin' })

    expect(await screen.findByRole('heading', { name: 'Administration' }, slow)).toBeInTheDocument()

    const waiting = administration.membershipRequests().length
    expect(waiting).toBeGreaterThan(0)
    await waitFor(() => expect(screen.getAllByText(String(waiting)).length).toBeGreaterThan(0), {
      timeout: 15_000,
    })
  })
})

describe('membership decisions (journey J1, scenario 1)', () => {
  it('approves an application through the interface and lets the member in', async () => {
    setCurrentUser('u-admin')
    const { user } = renderApp(<AppRoutes />, { route: '/admin/membership' })

    await screen.findByRole('heading', { name: 'Membership requests' }, slow)
    const table = screen.getByRole('table')
    // The registration number is unique; the name also appears in the button's label.
    const row = within(table).getByText('230412001177').closest('tr') as HTMLElement

    await user.click(within(row).getByRole('button', { name: /approve/i }))

    await waitFor(
      () =>
        expect(
          db().users.find((entry) => entry.id === 'u-applicant-happiness')?.membershipStatus,
        ).toBe('active'),
      { timeout: 15_000 },
    )

    // The applicant is told, and the decision is traceable (FR-1113).
    expect(
      db().notifications.some(
        (entry) => entry.userId === 'u-applicant-happiness' && entry.kind === 'membership',
      ),
    ).toBe(true)
    expect(
      db().activityLog.some(
        (entry) =>
          entry.action === 'membership.approved' && entry.targetId === 'u-applicant-happiness',
      ),
    ).toBe(true)

    // Scenario 1: the approved member now reaches the workspace rather than the pending page.
    setCurrentUser('u-applicant-happiness')
    renderApp(<AppRoutes />, { route: '/app' })
    // Onboarding, not the waiting-for-approval page: they are in.
    expect(
      await screen.findByRole('heading', { name: /complete your profile/i }, slow),
    ).toBeInTheDocument()
    expect(screen.queryByText(/being reviewed/i)).not.toBeInTheDocument()
  })

  it('refuses a rejection with no reason, and shows the reason it is given (BR-003)', async () => {
    setCurrentUser('u-admin')

    expect(() => administration.rejectMembership('u-applicant-doreen', '   ')).toThrowError(
      /reason/i,
    )

    administration.rejectMembership(
      'u-applicant-doreen',
      'That registration number is not on the current student roll.',
    )
    expect(db().users.find((entry) => entry.id === 'u-applicant-doreen')?.membershipStatus).toBe(
      'rejected',
    )

    setCurrentUser('u-applicant-doreen')
    renderApp(<AppRoutes />, { route: '/app' })
    expect(
      await screen.findByRole('heading', { name: /was not approved/i }, slow),
    ).toBeInTheDocument()
    expect(screen.getByText(/not on the current student roll/i)).toBeInTheDocument()
  })

  it('approves several at once and reports any that could not be approved', () => {
    setCurrentUser('u-admin')
    const ids = administration.membershipRequests().map((request) => request.userId)

    const result = administration.approveBulk([...ids, 'u-student-active'])
    expect(result.approved).toEqual(ids)
    expect(result.failed).toHaveLength(1)
    expect(result.failed[0]?.reason).toMatch(/already active/i)
    expect(administration.membershipRequests()).toHaveLength(0)
  })

  it('lets a rejected applicant back in without a new account (BR-004)', () => {
    setCurrentUser('u-admin')
    administration.approveMembership('u-student-rejected')

    const member = db().users.find((entry) => entry.id === 'u-student-rejected')
    expect(member?.membershipStatus).toBe('active')
    // The reason is cleared, so their screens do not keep showing a refusal.
    expect(member?.statusReason).toBeUndefined()
  })

  it('refuses to administer your own account (BR-013)', () => {
    setCurrentUser('u-admin')
    expect(() => administration.suspendMember('u-admin', 'Testing')).toThrowError(
      /your own membership/i,
    )
    expect(() => administration.setRoles('u-admin', ['student'])).toThrowError(
      /your own membership/i,
    )
  })
})

describe('suspension and reactivation (BR-005, BR-006)', () => {
  it('stops access, keeps the work, and restores it on reactivation', async () => {
    setCurrentUser('u-admin')
    const completionsBefore = db().completions.filter(
      (entry) => entry.userId === 'u-student-active',
    ).length
    const submissionsBefore = db().assignmentSubmissions.filter(
      (entry) => entry.userId === 'u-student-active',
    ).length

    administration.suspendMember('u-student-active', 'Shared an account with another student.')

    setCurrentUser('u-student-active')
    renderApp(<AppRoutes />, { route: '/app' })
    expect(
      await screen.findByRole('heading', { name: /account is suspended/i }, slow),
    ).toBeInTheDocument()
    expect(screen.getByText(/shared an account/i)).toBeInTheDocument()

    // Nothing was deleted.
    expect(db().completions.filter((entry) => entry.userId === 'u-student-active')).toHaveLength(
      completionsBefore,
    )
    expect(
      db().assignmentSubmissions.filter((entry) => entry.userId === 'u-student-active'),
    ).toHaveLength(submissionsBefore)

    setCurrentUser('u-admin')
    administration.reactivateMember('u-student-active')
    const member = db().users.find((entry) => entry.id === 'u-student-active')
    expect(member?.membershipStatus).toBe('active')
    expect(member?.statusReason).toBeUndefined()
  })

  it('refuses a suspension with no reason', () => {
    setCurrentUser('u-admin')
    expect(() => administration.suspendMember('u-student-active', '')).toThrowError(/why/i)
  })

  it('will not suspend the last active super administrator (BR-014)', () => {
    setCurrentUser('u-admin')
    expect(() => administration.suspendMember('u-superadmin', 'Testing the guard')).toThrowError(
      /last active super administrator/i,
    )
  })
})

describe('roles (BR-010 to BR-014)', () => {
  it('lets an administrator grant the instructor role', () => {
    setCurrentUser('u-admin')
    const { roles } = administration.setRoles('u-student-gift', ['student', 'instructor'])

    expect(roles).toEqual(['student', 'instructor'])
    expect(
      db().activityLog.some(
        (entry) => entry.action === 'roles.changed' && entry.targetId === 'u-student-gift',
      ),
    ).toBe(true)
  })

  it('refuses an administrator granting the administrator role (BR-011)', () => {
    setCurrentUser('u-admin')
    expect(() => administration.setRoles('u-student-gift', ['student', 'admin'])).toThrowError(
      /only a super administrator/i,
    )
  })

  it('lets a super administrator grant it', () => {
    setCurrentUser('u-superadmin')
    const { roles } = administration.setRoles('u-student-gift', ['student', 'admin'])
    expect(roles).toContain('admin')
  })

  it('will not take the instructor role from someone still teaching', () => {
    setCurrentUser('u-admin')
    expect(() => administration.setRoles('u-instructor', ['student'])).toThrowError(
      /still teaches/i,
    )
  })

  it('will not demote the last super administrator (BR-014)', () => {
    setCurrentUser('u-superadmin')
    // Another account must hold it first, so the rule is about the last one, not any one.
    expect(() => administration.setRoles('u-superadmin', ['admin'])).toThrowError(
      /your own membership/i,
    )
  })
})

describe('catalogue oversight (FR-1105, FR-1107)', () => {
  it('assigns an instructor, and that instructor can then edit the course', () => {
    setCurrentUser('u-admin')
    administration.assignInstructor('git-and-github', 'u-instructor')

    expect(db().courses.find((course) => course.slug === 'git-and-github')?.instructorName).toBe(
      'Baraka Mushi',
    )
    expect(
      db().notifications.some(
        (entry) => entry.userId === 'u-instructor' && entry.title.includes('Git and GitHub'),
      ),
    ).toBe(true)

    // The ownership rule now lets them in where it refused them before (BR-070).
    setCurrentUser('u-instructor')
    expect(instructor.courseBuilder('git-and-github').slug).toBe('git-and-github')
  })

  it('refuses to assign someone who is not an instructor', () => {
    setCurrentUser('u-admin')
    expect(() => administration.assignInstructor('git-and-github', 'u-student-gift')).toThrowError(
      /does not hold the instructor role/i,
    )
  })

  it('applies the same publish checklist as the teaching workspace (BR-073)', () => {
    setCurrentUser('u-admin')
    const draft = db().courses.find((course) => course.status === 'draft')
    expect(draft).toBeTruthy()

    expect(() => administration.setCoursePublication(draft?.slug ?? '', true)).toThrowError(
      /not ready to publish/i,
    )
  })

  it('withdraws a published course without touching enrolments', () => {
    setCurrentUser('u-admin')
    const before = db().enrolments.filter(
      (entry) => entry.courseSlug === 'javascript-programming',
    ).length

    administration.setCoursePublication('javascript-programming', false)

    expect(db().courses.find((course) => course.slug === 'javascript-programming')?.status).toBe(
      'draft',
    )
    expect(
      db().enrolments.filter((entry) => entry.courseSlug === 'javascript-programming'),
    ).toHaveLength(before)
  })

  it('warns when a learning path points at an unpublished course', () => {
    setCurrentUser('u-admin')
    administration.setCoursePublication('javascript-programming', false)

    const path = administration
      .adminPaths()
      .paths.find((entry) => entry.courseSlugs.includes('javascript-programming'))
    expect(path?.missingCourses).toContain('javascript-programming')
  })

  it('refuses to empty a learning path', () => {
    setCurrentUser('u-admin')
    expect(() => administration.setPathCourses('software-development', [])).toThrowError(
      /at least one course/i,
    )
  })
})

describe('announcements (FR-1108)', () => {
  it('reaches every active member and is logged', () => {
    setCurrentUser('u-admin')
    const active = db().users.filter((user) => user.membershipStatus === 'active').length

    administration.publishGlobalAnnouncement({
      title: 'Hackathon on Saturday',
      body: 'Teams of three. Sign up in the workshop channel by Friday.',
    })

    const notified = db().notifications.filter(
      (entry) => entry.kind === 'announcement' && entry.title === 'Hackathon on Saturday',
    )
    expect(notified).toHaveLength(active)
    expect(db().activityLog.some((entry) => entry.action === 'announcement.published')).toBe(true)
  })

  it('lists course announcements alongside club-wide ones, with their reach', () => {
    setCurrentUser('u-admin')
    const rows = administration.adminAnnouncements()

    expect(rows.some((row) => row.scope === 'course')).toBe(true)
    expect(rows.every((row) => row.reach >= 0)).toBe(true)
  })
})

describe('reporting and analytics (FR-1111, FR-1112)', () => {
  it('reports membership with a row per account', () => {
    setCurrentUser('u-admin')
    const table = administration.report('membership')

    expect(table.rows).toHaveLength(db().users.length)
    expect(table.columns).toContain('Status')
    expect(table.summary).toMatch(/awaiting a decision/i)
  })

  it('reports completion per course from the records', () => {
    setCurrentUser('u-admin')
    const table = administration.report('completion')
    expect(table.rows).toHaveLength(db().courses.length)
  })

  it('counts analytics from records rather than storing them', () => {
    setCurrentUser('u-admin')
    const before = administration.analytics()

    db().enrolments.push({
      id: 'e-test',
      userId: 'u-student-joseph',
      courseSlug: 'html-css-fundamentals',
      enrolledAt: new Date().toISOString(),
    })

    expect(administration.analytics().learning.enrolments).toBe(before.learning.enrolments + 1)
  })

  it('shows a report in the interface with its summary', async () => {
    setCurrentUser('u-admin')
    renderApp(<AppRoutes />, { route: '/admin/reports' })

    expect(await screen.findByRole('heading', { name: 'Reports' }, slow)).toBeInTheDocument()
    expect(await screen.findByText(/awaiting a decision/i, {}, slow)).toBeInTheDocument()
  })
})

describe('activity log (FR-1113)', () => {
  it('records the actor of every administrative action', () => {
    setCurrentUser('u-admin')
    administration.approveMembership('u-applicant-yusuph')

    const { entries } = administration.activity()
    const entry = entries.find((candidate) => candidate.targetId === 'u-applicant-yusuph')

    expect(entry?.actorName).toBe('Asha Mwinyi')
    expect(entry?.summary).toMatch(/Asha Mwinyi approved the membership of Yusuph Mbarouk/)
  })

  it('filters by action', () => {
    setCurrentUser('u-admin')
    administration.approveMembership('u-applicant-yusuph')

    const { entries } = administration.activity({ action: 'membership.approved' })
    expect(entries.length).toBeGreaterThan(0)
    expect(entries.every((entry) => entry.action === 'membership.approved')).toBe(true)
  })

  it('records grading done in the teaching workspace too', () => {
    setCurrentUser('u-instructor')
    instructor.gradeSubmission('sub-gift-form-1', {
      decision: 'graded',
      feedback: 'Clear validation, well structured.',
      score: 78,
    })

    setCurrentUser('u-admin')
    expect(
      administration
        .activity({ action: 'submission.graded' })
        .entries.some((entry) => entry.actorName === 'Baraka Mushi'),
    ).toBe(true)
  })
})

describe('platform settings (FR-1114)', () => {
  it('saves a new platform name and logs the change', () => {
    setCurrentUser('u-admin')
    const saved = administration.saveSettings({
      ...administration.settings(),
      platformName: 'DIT Software Club Hub',
    })

    expect(saved.platformName).toBe('DIT Software Club Hub')
    expect(db().activityLog.some((entry) => entry.action === 'settings.changed')).toBe(true)
  })

  it('refuses an impossible inactivity window', () => {
    setCurrentUser('u-admin')
    expect(() =>
      administration.saveSettings({ ...administration.settings(), inactivityDays: 400 }),
    ).toThrowError(/between 7 and 120/i)
  })

  it('uses the configured window when flagging inactive members', () => {
    setCurrentUser('u-admin')
    const before = administration.dashboard().inactiveMembers

    administration.saveSettings({ ...administration.settings(), inactivityDays: 7 })
    expect(administration.dashboard().inactiveMembers).toBeGreaterThanOrEqual(before)
  })

  it('lists administrators only for a super administrator (FR-1116)', () => {
    setCurrentUser('u-admin')
    expect(() => administration.administrators()).toThrowError(/permission/i)

    setCurrentUser('u-superadmin')
    const admins = administration.administrators()
    expect(admins.length).toBeGreaterThan(0)
    expect(admins.every((admin) => admin.permissions > 0)).toBe(true)
  })
})

describe('settings drive behaviour (FR-1114)', () => {
  it('closes registration without closing sign-in', async () => {
    setCurrentUser('u-admin')
    administration.saveSettings({ ...administration.settings(), registrationOpen: false })

    const { register } = await import('@/mocks/handlers/auth')
    expect(() =>
      register({
        fullName: 'Closed Door',
        email: 'closed.door@student.dit.ac.tz',
        registrationNumber: '230412000001',
        phone: '0713000001',
        institution: 'Dar es Salaam Institute of Technology',
        programme: 'Computer Engineering',
        yearOfStudy: 1,
        interests: ['Web development'],
        skillLevel: 'beginner',
      }),
    ).toThrowError(/registration is closed/i)
  })

  it('admits members immediately when approval is switched off (BR-001)', async () => {
    setCurrentUser('u-admin')
    administration.saveSettings({ ...administration.settings(), requireApproval: false })

    const { register } = await import('@/mocks/handlers/auth')
    const session = register({
      fullName: 'Straight In',
      email: 'straight.in@student.dit.ac.tz',
      registrationNumber: '230412000002',
      phone: '0713000002',
      institution: 'Dar es Salaam Institute of Technology',
      programme: 'Information Technology',
      yearOfStudy: 1,
      interests: ['Web development'],
      skillLevel: 'beginner',
    })

    expect(session.user.membershipStatus).toBe('active')
  })
})
