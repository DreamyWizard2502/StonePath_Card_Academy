import { defineConfig } from '@playwright/test'
// Another PORT lets two parts of the suite run side by side.
const port = process.env.PORT || '4188',
  baseURL = 'http://127.0.0.1:' + port
export default defineConfig({
  testDir: 'tests/browser',
  testMatch: '**/*.spec.js',
  workers: 2,
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: 'node scripts/serve.js dist',
    env: { PORT: port },
    url: baseURL,
    reuseExistingServer: false,
  },
})
