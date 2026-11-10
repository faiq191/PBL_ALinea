import { expect, test } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { PerpustakaanPage } from './pages/PerpustakaanPage';

/**
 * Alur bisnis utama #2: Peminjaman buku.
 *
 * Alur: login -> /perpustakaan -> hover kartu -> Pinjam
 *       -> pengajuan tercatat (status "Pending") dan tampil di /koleksi
 *
 * Catatan: flash message "Permintaan peminjaman dikirim." TIDAK dirender pada
 * halaman /perpustakaan (hanya di /koleksi), sehingga bukti keberhasilan
 * diambil dari daftar pinjaman di /koleksi.
 */
const EMAIL = process.env.E2E_USER_EMAIL ?? 'e2e.borrower@alinea.test';
const PASSWORD = process.env.E2E_USER_PASSWORD ?? 'password';
const BOOK_TITLE = process.env.E2E_BOOK_TITLE ?? 'Buku Uji E2E';

test.describe('Peminjaman Buku', () => {
  test('peminjam dapat mengajukan pinjam buku dan statusnya berubah', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.login(EMAIL, PASSWORD);
    await expect(loginPage.userMenu).toBeVisible();

    const perpustakaan = new PerpustakaanPage(page);
    await perpustakaan.open();

    // Sebelum dipinjam, tombol "Pinjam" muncul saat kartu di-hover.
    const card = perpustakaan.bookCard(BOOK_TITLE);
    await expect(card).toBeVisible();
    await card.hover();
    await expect(card.getByRole('button', { name: /^pinjam$/i })).toBeVisible();

    await perpustakaan.borrow(BOOK_TITLE);

    // POST /loans/{book} mengembalikan back() ke /perpustakaan.
    await expect(page).toHaveURL(/\/perpustakaan/);

    // Bukti end-to-end: pengajuan tercatat dan tampil di daftar pinjaman
    // peminjam pada halaman koleksi (status "Pending").
    //
    // Catatan temuan: badge ketersediaan di /perpustakaan TIDAK berubah karena
    // view memanggil method_exists($book, 'isAvailable') pada objek stdClass
    // hasil mapping controller, sehingga selalu bernilai true. Karena itu
    // verifikasi diarahkan ke halaman koleksi yang datanya berasal dari DB.
    await page.goto('/koleksi');
    await expect(page).toHaveTitle(/Koleksi/i);
    await expect(page.getByText('Sedang Dipinjam')).toBeVisible();
    await expect(page.getByText(BOOK_TITLE).first()).toBeVisible();
    await expect(page.getByText('Pending', { exact: true }).first()).toBeVisible();
  });
});
