import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end and responsive verification. Runs against the production build so what is
 * measured is what ships (docs/testing.md §6).
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? 'github' : [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    /*
     * Builds before serving, with the demonstration session switched on. A production build
     * leaves it off by default, which is correct, but the browser tests need to sign in as
     * each demonstration account to reach the authenticated workspaces (FR-108).
     */
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    env: { VITE_ENABLE_DEMO_SESSION: 'true' },
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000,
  },
})
