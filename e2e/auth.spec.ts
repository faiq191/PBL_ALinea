import { expect, test } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';

/**
 * Alur bisnis utama #1: Autentikasi.
 * Akun berasal dari database/seeders/E2eSeeder.php.
 */
const EMAIL = process.env.E2E_USER_EMAIL ?? 'e2e.borrower@alinea.test';
const PASSWORD = process.env.E2E_USER_PASSWORD ?? 'password';

test.describe('Autentikasi ALinea', () => {
  test('halaman login tampil dengan form Surel & Kata Sandi', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();

    await expect(page).toHaveTitle(/Masuk - ALinea/i);
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.submitButton).toBeVisible();
    await expect(page.getByRole('link', { name: /^daftar$/i })).toBeVisible();
  });

  test('kredensial salah ditolak dengan pesan error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.login('salah@alinea.test', 'password-salah');

    await expect(loginPage.errorBox).toContainText(
      /Surel atau kata sandi yang Anda masukkan salah\./i,
    );
    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.userMenu).toHaveCount(0);
  });

  test('login berhasil diarahkan ke beranda', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.login(EMAIL, PASSWORD);

    // Redirect sukses dari AuthController: redirect('/')
    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.userMenu).toBeVisible();
    await expect(loginPage.guestLoginLink).toHaveCount(0);
    await expect(page.getByText('E2E', { exact: false }).first()).toBeVisible();
  });

  test('halaman terkunci menolak akses tanpa login', async ({ page }) => {
    await page.goto('/koleksi');

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByPlaceholder('Surel')).toBeVisible();
  });
});
