import { BrowserRouter } from 'react-router'

import { ThemeProvider } from '@/app/providers/theme-provider'
import { AppRoutes } from '@/app/router'
import { TooltipProvider } from '@/components/ui/tooltip'

export default function App() {
  return (
    <ThemeProvider>
      <TooltipProvider delayDuration={200}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  )
}
