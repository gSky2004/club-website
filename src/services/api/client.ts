/**
 * The single entry point to data. Components never call this directly — they go through a
 * feature hook, which calls a service, which calls this (docs/frontend-architecture.md §3).
 *
 * The transport is chosen by configuration: the in-memory mock today, the Express API when
 * it exists. No calling code changes.
 *
 * The mock layer is imported on demand (B-903). It carries every seeded course, lesson and
 * quiz, which has no business in the first paint of a build that talks to a real API.
 */

import { ApiError } from '@/services/api/error'
import type { HttpMethod, RequestOptions } from '@/services/api/types'
import { platform } from '@/config/platform'

interface ErrorBody {
  error?: {
    code?: string
    message?: string
    fieldErrors?: Record<string, string>
    details?: Record<string, unknown>
  }
}

async function httpTransport<T>(
  method: HttpMethod,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const url = new URL(`${platform.apiBaseUrl}${path}`, window.location.origin)
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value))
    }
  }

  let response: Response
  try {
    response = await fetch(url, {
      method,
      // The session is an httpOnly cookie issued by the backend; no token is held here.
      credentials: 'include',
      headers: options.body ? { 'content-type': 'application/json' } : {},
      ...(options.body ? { body: JSON.stringify(options.body) } : {}),
      ...(options.signal ? { signal: options.signal } : {}),
    })
  } catch {
    throw new ApiError({
      status: 0,
      code: 'NETWORK',
      message: 'We could not reach the server. Check your connection and try again.',
    })
  }

  if (response.status === 204) return null as T

  const payload = (await response.json().catch(() => null)) as (ErrorBody & { data?: T }) | null

  if (!response.ok) {
    const error = payload?.error
    throw new ApiError({
      status: response.status,
      code: (error?.code as ApiError['code']) ?? 'INTERNAL_ERROR',
      message: error?.message ?? 'Something went wrong. Please try again.',
      ...(error?.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
      ...(error?.details ? { details: error.details } : {}),
    })
  }

  return (payload?.data ?? (payload as T)) as T
}

/** Resolved once, then reused: the dynamic import is cached by the module system. */
async function transportFor(): Promise<typeof httpTransport> {
  if (!platform.useMockApi) return httpTransport
  const { mockTransport } = await import('@/mocks/transport')
  return mockTransport
}

async function request<T>(
  method: HttpMethod,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const transport = await transportFor()

  try {
    return await transport<T>(method, path, options)
  } catch (error) {
    if (ApiError.is(error)) throw error

    // Anything else is a defect in the mock layer: log it, show the user a plain message.
    console.error(`[api] ${method} ${path} failed`, error)
    throw new ApiError({
      status: 500,
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong. Please try again.',
    })
  }
}

export const api = {
  get: <T>(path: string, query?: RequestOptions['query']) =>
    request<T>('GET', path, query ? { query } : {}),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body ? { body } : {}),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body ? { body } : {}),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body ? { body } : {}),
  delete: <T>(path: string) => request<T>('DELETE', path),
}
