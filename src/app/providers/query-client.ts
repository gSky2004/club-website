import { QueryClient } from '@tanstack/react-query'

import { ApiError, isRetryable } from '@/services/api/error'

/** Shared query defaults, kept out of the provider module so fast refresh stays intact. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          // Retrying a 404 or a validation failure only delays the error state.
          if (ApiError.is(error) && !isRetryable(error)) return false
          return failureCount < 2
        },
      },
      mutations: { retry: false },
    },
  })
}
