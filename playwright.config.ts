import { defineConfig, devices } from '@playwright/test'
import { apiBaseURL, frontendBaseURL } from './e2e/support/settings'

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/support/global-setup.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: frontendBaseURL,
    timezoneId: 'Europe/Athens',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: [
    {
      command: 'dotnet run --project ../BE/StudentServices.Api/StudentServices.Api.csproj --no-launch-profile -- --urls http://localhost:5302',
      url: `${apiBaseURL}/courses`,
      env: { ASPNETCORE_ENVIRONMENT: 'Development' },
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: 'npm run dev -- --host localhost --port 5174 --strictPort',
      url: frontendBaseURL,
      env: { VITE_API_URL: apiBaseURL },
      reuseExistingServer: false,
    },
  ],
})
