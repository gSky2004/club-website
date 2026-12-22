/** Authentication, membership and onboarding (docs/api-contracts.md §2). */

import { api } from '@/services/api/client'
import type { OnboardingStep, Session } from '@/types/user'

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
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
  password: string
}

export const authService = {
  session: () => api.get<Session | null>('/auth/session'),
  login: (payload: LoginPayload) => api.post<Session>('/auth/login', payload),
  logout: () => api.post<null>('/auth/logout'),
  // The password is sent once and never retained client-side (BR-103).
  register: (payload: RegisterPayload) => api.post<Session>('/auth/register', payload),
  verifyEmail: (token: string) => api.post<{ verified: boolean }>('/auth/verify-email', { token }),
  requestPasswordReset: (email: string) =>
    api.post<{ sent: true }>('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) =>
    api.post<{ reset: true }>('/auth/reset-password', { token, password }),
  saveOnboardingStep: (step: OnboardingStep, values: Record<string, unknown>) =>
    api.post<Session>('/me/onboarding', { step, values }),
  /** Development-only (FR-108). */
  switchDemoUser: (userId: string) => api.post<Session>('/dev/session', { userId }),
}
