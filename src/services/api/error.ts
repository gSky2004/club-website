import type { ApiErrorCode, FieldErrors } from '@/types/common'

/**
 * Every failure reaching a component is one of these, whether it came from the mock
 * service or from the network (docs/frontend-architecture.md §7).
 */
export class ApiError extends Error {
  readonly status: number
  readonly code: ApiErrorCode
  readonly fieldErrors?: FieldErrors
  readonly details?: Record<string, unknown>

  constructor(init: {
    status: number
    code: ApiErrorCode
    message: string
    fieldErrors?: FieldErrors
    details?: Record<string, unknown>
  }) {
    super(init.message)
    this.name = 'ApiError'
    this.status = init.status
    this.code = init.code
    if (init.fieldErrors) this.fieldErrors = init.fieldErrors
    if (init.details) this.details = init.details
  }

  static is(error: unknown): error is ApiError {
    return error instanceof ApiError
  }
}

/** A message safe to show a user. Technical detail is logged, never displayed. */
export function messageFor(error: unknown): string {
  if (ApiError.is(error)) return error.message
  if (error instanceof Error && error.message) return error.message
  return 'Something went wrong. Please try again.'
}

/** Retrying a failure the user cannot fix by repeating it is pointless. */
export function isRetryable(error: unknown): boolean {
  if (!ApiError.is(error)) return true
  return error.status >= 500 || error.code === 'NETWORK' || error.code === 'RATE_LIMITED'
}
