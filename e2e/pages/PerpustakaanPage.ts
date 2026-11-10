import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Page Object halaman Perpustakaan (resources/views/perpustakaan.blade.php).
 *
 * Kartu buku memakai komponen <x-book-card-magazine> yang seluruh kartunya
 * adalah <a href="/books/{id}">. Tombol "Pinjam" hanya muncul saat kartu
 * di-hover (opacity-0 + group-hover:opacity-100), sehingga test wajib
 * melakukan hover() sebelum klik.
 */
export class PerpustakaanPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/perpustakaan');
    await expect(this.page).toHaveTitle(/Perpustakaan/i);
  }

  bookCard(title: string): Locator {
    return this.page.locator('a[href^="/books/"]').filter({ hasText: title }).first();
  }

  /** Klik tombol "Pinjam" pada kartu buku tertentu. */
  async borrow(title: string): Promise<void> {
    const card = this.bookCard(title);
    await expect(card).toBeVisible();
    await card.hover();
    await card.getByRole('button', { name: /^pinjam$/i }).click();
  }
}
