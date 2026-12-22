/** Users, roles, permissions and membership (docs/information-architecture.md §3). */

export type Role = 'student' | 'instructor' | 'admin' | 'superadmin'

export const roleLabel: Record<Role, string> = {
  student: 'Student',
  instructor: 'Instructor',
  admin: 'Administrator',
  superadmin: 'Super administrator',
}

export type MembershipStatus = 'pending' | 'active' | 'rejected' | 'suspended'

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced'

export interface OnboardingState {
  profileComplete: boolean
  interestsComplete: boolean
  levelComplete: boolean
  pathComplete: boolean
  /** The step to resume at, or null when onboarding is finished. */
  nextStep: OnboardingStep | null
}

export type OnboardingStep = 'profile' | 'interests' | 'level' | 'path'

export const onboardingSteps: OnboardingStep[] = ['profile', 'interests', 'level', 'path']

export interface User {
  id: string
  fullName: string
  email: string
  registrationNumber: string
  phone: string
  institution: string
  programme: string
  yearOfStudy: 1 | 2 | 3 | 4
  interests: string[]
  skillLevel: SkillLevel
  githubUsername?: string
  bio?: string
  roles: Role[]
  membershipStatus: MembershipStatus
  /** Set when membership was rejected or the account suspended (BR-003, BR-005). */
  statusReason?: string
  emailVerified: boolean
  onboarding: OnboardingState
  selectedPathSlug?: string
  joinedAt: string
  lastActiveAt?: string
}

export interface Session {
  user: User
  roles: Role[]
  permissions: string[]
}
