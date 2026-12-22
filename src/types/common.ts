/** Shapes shared by every domain model and by the API contract. */

export interface Paginated<T> {
  data: T[]
  meta: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

export type ApiErrorCode =
  | 'BAD_REQUEST'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'MEMBERSHIP_INACTIVE'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'PREREQUISITE_NOT_MET'
  | 'VALIDATION_FAILED'
  | 'ATTEMPT_LIMIT_REACHED'
  | 'DEADLINE_PASSED'
  | 'RATE_LIMITED'
  | 'NETWORK'
  | 'INTERNAL_ERROR'

/** Field name to message, as the API returns for a 422 (docs/api-contracts.md §1.2). */
export type FieldErrors = Record<string, string>

export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

export const difficultyLabel: Record<Difficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}
