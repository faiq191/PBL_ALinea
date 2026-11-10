import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Page Object halaman login (resources/views/auth/login.blade.php).
 *
 * ALinea tidak memakai <label> untuk input login, sehingga locator yang paling
 * resilien adalah placeholder yang dilihat pengguna ("Surel", "Kata Sandi").
 */
export class LoginPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorBox: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = page.getByPlaceholder('Surel');
    this.passwordInput = page.getByPlaceholder('Kata Sandi');
    this.submitButton = page.getByRole('button', { name: /^masuk$/i });
    // Kotak error memakai class Tailwind bg-red-500/20 (tanpa id/role ARIA).
    this.errorBox = page.locator('[class*="bg-red-500"]').first();
  }

  async open(): Promise<void> {
    await this.page.goto('/login');
    await expect(this.emailInput).toBeVisible();
  }

  async login(email: string, password: string): Promise<void> {
    await this.open();
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  /** Indikator sudah terautentikasi: tombol profil di header muncul. */
  get userMenu(): Locator {
    return this.page.locator('#nav-user-btn');
  }

  /** Indikator belum terautentikasi: link "Masuk" di header. */
  get guestLoginLink(): Locator {
    return this.page.locator('#nav-login');
  }
}
