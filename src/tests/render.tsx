import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement, ReactNode } from 'react'
import { MemoryRouter } from 'react-router'

import { createQueryClient } from '@/app/providers/query-client'
import { ThemeProvider } from '@/app/providers/theme-provider'
import { ToastProvider } from '@/components/ui/toast'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AuthProvider } from '@/features/auth/auth-provider'

/**
 * Renders a tree with the real providers and a memory router, so integration tests exercise
 * the same composition the application uses.
 */
export function renderApp(ui: ReactElement, { route = '/' }: { route?: string } = {}) {
  const queryClient = createQueryClient()
  // Tests assert on the first outcome, not on retry behaviour.
  queryClient.setDefaultOptions({ queries: { retry: false } })

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <TooltipProvider>
              <MemoryRouter initialEntries={[route]}>
                <AuthProvider>{children}</AuthProvider>
              </MemoryRouter>
            </TooltipProvider>
          </ToastProvider>
        </QueryClientProvider>
      </ThemeProvider>
    )
  }

  return {
    user: userEvent.setup(),
    ...render(ui, { wrapper: Wrapper }),
  }
}
