// playwright.config.js — E2E tests contra el deploy de Vercel.
//
// Uso:
//   npx playwright test                         # corre la suite
//   npx playwright test --headed                 # con browser visible
//   npx playwright test tests/e2e/download.spec.js --debug
//
// El baseURL apunta al último deploy conocido en Vercel. Para apuntar a
// otro (preview, local con `npx serve`, etc.) sobreescribir con
// `PLAYWRIGHT_BASE_URL=https://...` en el environment.

import { defineConfig, devices } from '@playwright/test';

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL
  || 'https://blocksettings-58nd6u35f-sebasaurios-projects.vercel.app';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,        // serial: solo hay 1 deploy compartido
  workers: 1,
  retries: 0,
  reporter: [['list']],
  timeout: 30_000,
  use: {
    baseURL: BASE_URL,
    headless: true,
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});