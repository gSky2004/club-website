/**
 * Fictional people (constraint C-3). No real student or staff data appears here.
 *
 * There are no passwords in this repository. The mock authentication service checks that
 * an account exists and that the submitted password is well formed; verifying a credential
 * is a backend obligation (docs/api-contracts.md §6.1).
 */

import type { User } from '@/types/user'

function onboarded(): User['onboarding'] {
  return {
    profileComplete: true,
    interestsComplete: true,
    levelComplete: true,
    pathComplete: true,
    nextStep: null,
  }
}

export const seedUsers: User[] = [
  {
    id: 'u-student-active',
    fullName: 'Neema Kileo',
    email: 'neema.kileo@student.dit.ac.tz',
    registrationNumber: '220213452891',
    phone: '0712345678',
    institution: 'Dar es Salaam Institute of Technology',
    programme: 'Computer Engineering',
    yearOfStudy: 2,
    interests: ['Web development', 'Backend and APIs'],
    skillLevel: 'intermediate',
    githubUsername: 'neemakileo',
    bio: 'Second-year computer engineering student. Building things for campus.',
    roles: ['student'],
    membershipStatus: 'active',
    emailVerified: true,
    onboarding: onboarded(),
    selectedPathSlug: 'software-development',
    joinedAt: '2026-08-14T09:12:00+03:00',
    lastActiveAt: '2026-12-21T19:40:00+03:00',
  },
  {
    id: 'u-student-new',
    fullName: 'Juma Rashid',
    email: 'juma.rashid@student.dit.ac.tz',
    registrationNumber: '230145678023',
    phone: '0765432109',
    institution: 'Dar es Salaam Institute of Technology',
    programme: 'Information Technology',
    yearOfStudy: 1,
    interests: ['Web development'],
    skillLevel: 'beginner',
    roles: ['student'],
    membershipStatus: 'active',
    emailVerified: true,
    // A freshly approved member who has not finished onboarding (FR-107).
    onboarding: {
      profileComplete: true,
      interestsComplete: false,
      levelComplete: false,
      pathComplete: false,
      nextStep: 'interests',
    },
    joinedAt: '2026-12-18T11:05:00+03:00',
  },
  {
    id: 'u-student-pending',
    fullName: 'Frank Lyimo',
    email: 'frank.lyimo@student.dit.ac.tz',
    registrationNumber: '220213452899',
    phone: '0714998877',
    institution: 'Dar es Salaam Institute of Technology',
    programme: 'Computer Engineering',
    yearOfStudy: 1,
    interests: ['Web development', 'Cloud and DevOps'],
    skillLevel: 'beginner',
    roles: ['student'],
    membershipStatus: 'pending',
    emailVerified: true,
    onboarding: {
      profileComplete: false,
      interestsComplete: false,
      levelComplete: false,
      pathComplete: false,
      nextStep: 'profile',
    },
    joinedAt: '2026-12-22T08:30:00+03:00',
  },
  {
    id: 'u-student-rejected',
    fullName: 'Peter Mwakalinga',
    email: 'peter.mwakalinga@example.com',
    registrationNumber: '000000000000',
    phone: '0755001122',
    institution: 'Not verified',
    programme: 'Unknown',
    yearOfStudy: 1,
    interests: ['Web development'],
    skillLevel: 'beginner',
    roles: ['student'],
    membershipStatus: 'rejected',
    statusReason:
      'We could not match this registration number to a current student record. Reapply with your institutional email and the registration number on your student ID.',
    emailVerified: false,
    onboarding: {
      profileComplete: false,
      interestsComplete: false,
      levelComplete: false,
      pathComplete: false,
      nextStep: 'profile',
    },
    joinedAt: '2026-12-10T16:20:00+03:00',
  },
  {
    id: 'u-student-suspended',
    fullName: 'Hamisi Mtui',
    email: 'hamisi.mtui@student.dit.ac.tz',
    registrationNumber: '210198734112',
    phone: '0788776655',
    institution: 'Dar es Salaam Institute of Technology',
    programme: 'Computer Engineering',
    yearOfStudy: 3,
    interests: ['Cybersecurity'],
    skillLevel: 'advanced',
    roles: ['student'],
    membershipStatus: 'suspended',
    statusReason:
      'Account suspended after a submitted assignment was found to be another member’s work. Contact the club leadership to discuss reinstatement.',
    emailVerified: true,
    onboarding: onboarded(),
    selectedPathSlug: 'software-development',
    joinedAt: '2026-03-02T10:00:00+03:00',
  },
  {
    id: 'u-instructor',
    fullName: 'Baraka Mushi',
    email: 'baraka.mushi@dit.ac.tz',
    registrationNumber: '190112233445',
    phone: '0713334455',
    institution: 'Dar es Salaam Institute of Technology',
    programme: 'Computer Engineering (alumnus)',
    yearOfStudy: 4,
    interests: ['Web development', 'Backend and APIs'],
    skillLevel: 'advanced',
    githubUsername: 'barakamushi',
    bio: 'Teaches the web development track. Reviews every submission personally.',
    // Instructors also learn (AS-3): both roles, so the workspace switcher appears.
    roles: ['instructor', 'student'],
    membershipStatus: 'active',
    emailVerified: true,
    onboarding: onboarded(),
    joinedAt: '2025-09-01T08:00:00+03:00',
    lastActiveAt: '2026-12-22T07:50:00+03:00',
  },
  {
    id: 'u-instructor-2',
    fullName: 'Hawa Ndossi',
    email: 'hawa.ndossi@dit.ac.tz',
    registrationNumber: '190112233446',
    phone: '0716665544',
    institution: 'Dar es Salaam Institute of Technology',
    programme: 'Computer Science (alumna)',
    yearOfStudy: 4,
    interests: ['Artificial intelligence', 'Machine learning'],
    skillLevel: 'advanced',
    githubUsername: 'hawandossi',
    roles: ['instructor', 'student'],
    membershipStatus: 'active',
    emailVerified: true,
    onboarding: onboarded(),
    joinedAt: '2025-10-11T08:00:00+03:00',
  },
  {
    id: 'u-admin',
    fullName: 'Asha Mwinyi',
    email: 'asha.mwinyi@dit.ac.tz',
    registrationNumber: '180100000001',
    phone: '0719998877',
    institution: 'Dar es Salaam Institute of Technology',
    programme: 'Computer Engineering (alumna)',
    yearOfStudy: 4,
    interests: ['Cloud and DevOps'],
    skillLevel: 'advanced',
    roles: ['admin', 'student'],
    membershipStatus: 'active',
    emailVerified: true,
    onboarding: onboarded(),
    joinedAt: '2025-06-01T08:00:00+03:00',
  },
  {
    id: 'u-superadmin',
    fullName: 'Daniel Shirima',
    email: 'daniel.shirima@dit.ac.tz',
    registrationNumber: '170100000002',
    phone: '0711112222',
    institution: 'Dar es Salaam Institute of Technology',
    programme: 'Computer Engineering (alumnus)',
    yearOfStudy: 4,
    interests: ['Cloud and DevOps', 'Cybersecurity'],
    skillLevel: 'advanced',
    roles: ['superadmin', 'admin', 'student'],
    membershipStatus: 'active',
    emailVerified: true,
    onboarding: onboarded(),
    joinedAt: '2025-01-15T08:00:00+03:00',
  },
]

/** Accounts offered by the development-only switcher (FR-108). */
/**
 * Applications waiting on an administrator (FR-1102). A queue with one entry teaches an
 * interface nothing: these cover a long wait, a reapplication, and a plain new request.
 */
const DAY = 86_400_000

function daysAgo(days: number, hour = 9, minute = 0): string {
  const date = new Date(Date.now() - days * DAY)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

interface ApplicantSpec {
  id: string
  fullName: string
  registrationNumber: string
  programme: string
  yearOfStudy: User['yearOfStudy']
  interests: string[]
  skillLevel: User['skillLevel']
  waitedDays: number
  statusReason?: string
}

const applicants: ApplicantSpec[] = [
  {
    id: 'u-applicant-happiness',
    fullName: 'Happiness Mollel',
    registrationNumber: '230412001177',
    programme: 'Computer Engineering',
    yearOfStudy: 1,
    interests: ['Web development'],
    skillLevel: 'beginner',
    // Waiting over a week: the dashboard calls this out.
    waitedDays: 9,
  },
  {
    id: 'u-applicant-yusuph',
    fullName: 'Yusuph Mbarouk',
    registrationNumber: '230412003355',
    programme: 'Information Technology',
    yearOfStudy: 1,
    interests: ['Artificial intelligence', 'Data'],
    skillLevel: 'beginner',
    waitedDays: 4,
  },
  {
    id: 'u-applicant-doreen',
    fullName: 'Doreen Massawe',
    registrationNumber: '220412008899',
    programme: 'Computer Engineering',
    yearOfStudy: 2,
    interests: ['Mobile development'],
    skillLevel: 'intermediate',
    waitedDays: 2,
  },
  {
    id: 'u-applicant-rajabu',
    fullName: 'Rajabu Ngassa',
    registrationNumber: '220412006644',
    programme: 'Electronics and Telecommunication',
    yearOfStudy: 2,
    interests: ['Web development', 'Cloud and DevOps'],
    skillLevel: 'beginner',
    waitedDays: 1,
    // Applying again after an earlier rejection (BR-004).
    statusReason: 'Reapplying after correcting the registration number',
  },
]

export const seedApplicants: User[] = applicants.map((person) => ({
  id: person.id,
  fullName: person.fullName,
  email: `${person.fullName.toLowerCase().replace(/\s+/g, '.')}@student.dit.ac.tz`,
  registrationNumber: person.registrationNumber,
  phone: '0713000000',
  institution: 'Dar es Salaam Institute of Technology',
  programme: person.programme,
  yearOfStudy: person.yearOfStudy,
  interests: person.interests,
  skillLevel: person.skillLevel,
  roles: ['student'],
  membershipStatus: 'pending',
  ...(person.statusReason ? { statusReason: person.statusReason } : {}),
  emailVerified: true,
  onboarding: {
    profileComplete: false,
    interestsComplete: false,
    levelComplete: false,
    pathComplete: false,
    nextStep: 'profile',
  },
  joinedAt: daysAgo(person.waitedDays),
}))

export const demoAccounts = [
  {
    id: 'u-student-active',
    label: 'Student',
    description: 'Approved member, part-way through two courses',
  },
  {
    id: 'u-student-new',
    label: 'New student',
    description: 'Just approved, onboarding unfinished',
  },
  {
    id: 'u-student-pending',
    label: 'Pending applicant',
    description: 'Awaiting a membership decision',
  },
  {
    id: 'u-student-rejected',
    label: 'Rejected applicant',
    description: 'Application declined, with a reason',
  },
  {
    id: 'u-student-suspended',
    label: 'Suspended member',
    description: 'Access revoked, progress preserved',
  },
  {
    id: 'u-instructor',
    label: 'Instructor',
    description: 'Teaches two courses, also enrolled as a learner',
  },
  { id: 'u-admin', label: 'Administrator', description: 'Manages membership and the catalogue' },
  {
    id: 'u-superadmin',
    label: 'Super administrator',
    description: 'Manages administrators and platform settings',
  },
] as const
