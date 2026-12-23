/**
 * Platform settings and the seeded activity log (Phase 6).
 *
 * The log is seeded with a handful of entries so the screen is not empty before anybody has
 * done anything, and so the format is visible: every line names a person, an action and a
 * target (FR-1113).
 */

import type { ActivityEntry, PlatformSettings } from '@/types/administration'

const DAY = 86_400_000

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString()
}

function daysAgo(days: number): string {
  return new Date(Date.now() - days * DAY).toISOString()
}

export const defaultSettings: PlatformSettings = {
  platformName: 'DIT Software Club',
  institution: 'Dar es Salaam Institute of Technology',
  tagline: 'Learn to build software, together.',
  supportEmail: 'softwareclub@dit.ac.tz',
  registrationOpen: true,
  requireApproval: true,
  inactivityDays: 21,
}

export const seedActivity: ActivityEntry[] = [
  {
    id: 'act-1',
    at: hoursAgo(2),
    actorId: 'u-admin',
    actorName: 'Asha Mwinyi',
    action: 'membership.approved',
    targetType: 'member',
    targetId: 'u-student-amina',
    summary: 'Asha Mwinyi approved the membership of Amina Chuwa',
  },
  {
    id: 'act-2',
    at: hoursAgo(5),
    actorId: 'u-instructor',
    actorName: 'Baraka Mushi',
    action: 'course.published',
    targetType: 'course',
    targetId: 'javascript-programming',
    summary: 'Baraka Mushi published JavaScript Programming module 4',
  },
  {
    id: 'act-3',
    at: daysAgo(1),
    actorId: 'u-admin',
    actorName: 'Asha Mwinyi',
    action: 'instructor.assigned',
    targetType: 'course',
    targetId: 'machine-learning-fundamentals',
    summary: 'Asha Mwinyi assigned Hawa Ndossi to Machine Learning Fundamentals',
  },
  {
    id: 'act-4',
    at: daysAgo(2),
    actorId: 'u-instructor',
    actorName: 'Baraka Mushi',
    action: 'submission.graded',
    targetType: 'submission',
    targetId: 'sub-js-transform-1',
    summary: 'Baraka Mushi marked the dataset transform lab for Neema Kileo',
  },
  {
    id: 'act-5',
    at: daysAgo(4),
    actorId: 'u-superadmin',
    actorName: 'Daniel Shirima',
    action: 'roles.changed',
    targetType: 'member',
    targetId: 'u-admin',
    summary: 'Daniel Shirima granted the administrator role to Asha Mwinyi',
  },
]
