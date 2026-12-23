import { Suspense, lazy } from 'react'
import { BrowserRouter } from 'react-router'

import { QueryProvider } from '@/app/providers/query-provider'
import { ThemeProvider } from '@/app/providers/theme-provider'
import { AppRoutes } from '@/app/router'
import { ToastProvider } from '@/components/ui/toast'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AuthProvider } from '@/features/auth/auth-provider'
import { platform } from '@/config/platform'

/*
 * Demonstration-only, and it reaches into the mock store, so it is loaded on demand and
 * never reaches a production build's critical path (B-903).
 */
const DemoPanel = lazy(async () => ({
  default: (await import('@/features/auth/components/demo-panel')).DemoPanel,
}))

/**
 * Composition root. Order matters: Query sits outside Auth because the auth provider uses
 * the query client to clear cached data on sign-out, and Router sits inside both because
 * guards read the session.
 */
export default function App() {
  return (
    <ThemeProvider>
      <QueryProvider>
        <ToastProvider>
          <TooltipProvider delayDuration={200}>
            <BrowserRouter>
              <AuthProvider>
                <AppRoutes />
                {platform.enableDemoSession ? (
                  <Suspense fallback={null}>
                    <DemoPanel />
                  </Suspense>
                ) : null}
              </AuthProvider>
            </BrowserRouter>
          </TooltipProvider>
        </ToastProvider>
      </QueryProvider>
    </ThemeProvider>
  )
}
