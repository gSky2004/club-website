import { describe, expect, it } from 'vitest'

import { hasPermission, permissionsForRoles } from './permissions'

describe('permission resolution', () => {
  it('gives a student only learner permissions (IA §3)', () => {
    const granted = permissionsForRoles(['student'])

    expect(hasPermission(granted, 'course.enrol')).toBe(true)
    expect(hasPermission(granted, 'quiz.attempt')).toBe(true)
    expect(hasPermission(granted, 'course.create')).toBe(false)
    expect(hasPermission(granted, 'membership.approve')).toBe(false)
  })

  it('lets an instructor teach and still learn (AS-3)', () => {
    const granted = permissionsForRoles(['instructor'])

    expect(hasPermission(granted, 'course.enrol')).toBe(true)
    expect(hasPermission(granted, 'submission.grade')).toBe(true)
    expect(hasPermission(granted, 'membership.approve')).toBe(false)
    expect(hasPermission(granted, 'role.assign.admin')).toBe(false)
  })

  // BR-011: only a super administrator may grant the administrator role.
  it('reserves administrator role assignment for the super administrator', () => {
    expect(hasPermission(permissionsForRoles(['admin']), 'role.assign.admin')).toBe(false)
    expect(hasPermission(permissionsForRoles(['superadmin']), 'role.assign.admin')).toBe(true)
  })

  // BR-010: the effective set is the union across roles.
  it('unions the permissions of several roles without duplicates', () => {
    const granted = permissionsForRoles(['student', 'instructor'])

    expect(hasPermission(granted, 'submission.grade')).toBe(true)
    expect(hasPermission(granted, 'lesson.complete')).toBe(true)
    expect(new Set(granted).size).toBe(granted.length)
  })

  it('grants nothing to a user with no roles', () => {
    expect(permissionsForRoles([])).toEqual([])
  })
})
