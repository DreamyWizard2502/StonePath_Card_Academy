import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.js',
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4187',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: 'node scripts/serve.js dist',
    env: { PORT: '4187' },
    url: 'http://127.0.0.1:4187',
    reuseExistingServer: false,
  },
})
