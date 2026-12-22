import { BrowserRouter } from 'react-router'

import { QueryProvider } from '@/app/providers/query-provider'
import { ThemeProvider } from '@/app/providers/theme-provider'
import { AppRoutes } from '@/app/router'
import { ToastProvider } from '@/components/ui/toast'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AuthProvider } from '@/features/auth/auth-provider'
import { DemoPanel } from '@/features/auth/components/demo-panel'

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
                <DemoPanel />
              </AuthProvider>
            </BrowserRouter>
          </TooltipProvider>
        </ToastProvider>
      </QueryProvider>
    </ThemeProvider>
  )
}
