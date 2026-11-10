import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';

/**
 * Konfigurasi Playwright untuk aplikasi PBL ALinea.
 *
 * Lokal  : APP_ENV=e2e -> Laravel memakai .env.e2e (database alinea_e2e).
 * CI     : APP_ENV=testing -> memakai .env yang dibuat workflow (MySQL service).
 * Kredensial tidak pernah ditulis di sini; hanya akun seeder E2eSeeder.
 */
const BASE_URL = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:8000';

export default defineConfig({
  testDir: '.',
  testMatch: /.*\.spec\.ts/,
  timeout: 45_000,
  expect: { timeout: 10_000 },

  // Server bawaan `php artisan serve` bersifat single-threaded dan database
  // dipakai bersama, jadi test dijalankan berurutan.
  workers: 1,
  retries: process.env.CI ? 1 : 0,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],

  use: {
    baseURL: BASE_URL,
    locale: 'id-ID',
    timezoneId: 'Asia/Jakarta',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Playwright menyalakan `php artisan serve` otomatis bila belum berjalan.
  webServer: {
    // Dijalankan dari root project Laravel, bukan dari folder e2e/.
    cwd: path.resolve(__dirname, '..'),
    command: process.env.E2E_SERVE_CMD ?? 'php artisan serve --host=127.0.0.1 --port=8000',
    url: BASE_URL,
    reuseExistingServer: true,
    timeout: 120_000,
    env: {
      APP_ENV: process.env.APP_ENV ?? 'e2e',
    },
  },
});
