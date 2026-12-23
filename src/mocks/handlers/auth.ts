/**
 * Mock authentication, membership and onboarding.
 *
 * This verifies no credential and enforces no authority — it exists so the interface can be
 * built and reviewed. Every rule referenced here is listed in docs/api-contracts.md §6 as a
 * backend obligation.
 */

import {
  currentUser,
  db,
  findUserByEmail,
  findUserById,
  nextId,
  persist,
  setCurrentUser,
  updateUser,
} from '@/mocks/db'
import { permissionsForRoles } from '@/lib/permissions'
import { ApiError } from '@/services/api/error'
import type { OnboardingStep, Session, User } from '@/types/user'

function sessionFor(user: User): Session {
  return {
    user,
    roles: user.roles,
    permissions: permissionsForRoles(user.roles),
  }
}

export function getSession(): Session | null {
  const user = currentUser()
  return user ? sessionFor(user) : null
}

export function login(input: { email: string; password: string }): Session {
  const user = findUserByEmail(input.email)

  // One message for both cases: revealing which half was wrong helps an attacker
  // enumerate accounts (docs/api-contracts.md §2).
  if (!user || input.password.length < 8) {
    throw new ApiError({
      status: 401,
      code: 'UNAUTHENTICATED',
      message: 'That email and password combination is not recognised.',
    })
  }

  setCurrentUser(user.id)
  updateUser(user.id, { lastActiveAt: new Date().toISOString() })
  return sessionFor(findUserById(user.id) ?? user)
}

export function logout(): void {
  setCurrentUser(null)
}

export interface RegistrationPayload {
  fullName: string
  email: string
  registrationNumber: string
  phone: string
  institution: string
  programme: string
  yearOfStudy: number
  interests: string[]
  skillLevel: 'beginner' | 'intermediate' | 'advanced'
  githubUsername?: string
}

export function register(payload: RegistrationPayload): Session {
  // An administrator can close registration without closing the platform (FR-1114).
  if (!db().settings.registrationOpen) {
    throw new ApiError({
      status: 403,
      code: 'FORBIDDEN',
      message: 'Registration is closed at the moment. Please check back later.',
    })
  }

  // BR-007: email and registration number are unique.
  if (findUserByEmail(payload.email)) {
    throw new ApiError({
      status: 409,
      code: 'CONFLICT',
      message: 'An account already exists for this email address.',
      fieldErrors: { email: 'This email is already registered. Sign in instead?' },
    })
  }

  const duplicateRegistration = db().users.some(
    (user) => user.registrationNumber === payload.registrationNumber,
  )
  if (duplicateRegistration) {
    throw new ApiError({
      status: 409,
      code: 'CONFLICT',
      message: 'An account already exists for this registration number.',
      fieldErrors: {
        registrationNumber: 'This registration number is already in use.',
      },
    })
  }

  const user: User = {
    id: nextId('u'),
    fullName: payload.fullName,
    email: payload.email,
    registrationNumber: payload.registrationNumber,
    phone: payload.phone,
    institution: payload.institution,
    programme: payload.programme,
    yearOfStudy: payload.yearOfStudy as User['yearOfStudy'],
    interests: payload.interests,
    skillLevel: payload.skillLevel,
    roles: ['student'],
    /*
     * BR-001: registration creates a pending membership. An administrator may switch that
     * off in the platform settings, in which case a new member is active immediately — the
     * setting would be a lie on the screen otherwise (FR-1114).
     */
    membershipStatus: db().settings.requireApproval ? 'pending' : 'active',
    emailVerified: false,
    onboarding: {
      profileComplete: true,
      interestsComplete: payload.interests.length > 0,
      levelComplete: true,
      pathComplete: false,
      nextStep: 'path',
    },
    joinedAt: new Date().toISOString(),
  }

  if (payload.githubUsername) user.githubUsername = payload.githubUsername

  db().users.push(user)
  setCurrentUser(user.id)
  persist()

  return sessionFor(user)
}

export function verifyEmail(token: string): { verified: boolean } {
  const user = currentUser()
  if (!token || token.length < 4) {
    throw new ApiError({
      status: 400,
      code: 'BAD_REQUEST',
      message: 'That verification link is not valid. Request a new one.',
    })
  }
  if (user) updateUser(user.id, { emailVerified: true })
  return { verified: true }
}

/**
 * Always reports success. Confirming whether an address is registered would let anyone
 * test email addresses against the member list (docs/api-contracts.md §2).
 */
export function requestPasswordReset(): { sent: true } {
  return { sent: true }
}

export function resetPassword(payload: { password: string }): { reset: true } {
  if (payload.password.length < 8) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_FAILED',
      message: 'That password is too short.',
      fieldErrors: { password: 'Use at least 8 characters.' },
    })
  }
  return { reset: true }
}

export interface OnboardingPayload {
  step: OnboardingStep
  values: Record<string, unknown>
}

export function saveOnboardingStep(payload: OnboardingPayload): Session {
  const user = currentUser()
  if (!user) {
    throw new ApiError({
      status: 401,
      code: 'UNAUTHENTICATED',
      message: 'Sign in to continue setting up your account.',
    })
  }

  const onboarding = { ...user.onboarding }
  const changes: Partial<User> = {}

  switch (payload.step) {
    case 'profile': {
      const values = payload.values as {
        phone: string
        programme: string
        yearOfStudy: number
        githubUsername?: string
        bio?: string
      }
      changes.phone = values.phone
      changes.programme = values.programme
      changes.yearOfStudy = values.yearOfStudy as User['yearOfStudy']
      if (values.githubUsername) changes.githubUsername = values.githubUsername
      if (values.bio) changes.bio = values.bio
      onboarding.profileComplete = true
      break
    }
    case 'interests': {
      const values = payload.values as { interests: string[] }
      changes.interests = values.interests
      onboarding.interestsComplete = true
      break
    }
    case 'level': {
      const values = payload.values as { skillLevel: User['skillLevel'] }
      changes.skillLevel = values.skillLevel
      onboarding.levelComplete = true
      break
    }
    case 'path': {
      const values = payload.values as { pathSlug: string }
      changes.selectedPathSlug = values.pathSlug
      onboarding.pathComplete = true
      break
    }
  }

  onboarding.nextStep = onboarding.profileComplete
    ? !onboarding.interestsComplete
      ? 'interests'
      : !onboarding.levelComplete
        ? 'level'
        : !onboarding.pathComplete
          ? 'path'
          : null
    : 'profile'

  changes.onboarding = onboarding
  const updated = updateUser(user.id, changes)
  return sessionFor(updated ?? user)
}

/** Development-only account switch (FR-108). Not an authentication path. */
export function switchDemoUser(userId: string): Session {
  const user = findUserById(userId)
  if (!user) {
    throw new ApiError({
      status: 404,
      code: 'NOT_FOUND',
      message: 'No demo account with that id.',
    })
  }
  setCurrentUser(user.id)
  return sessionFor(user)
}
