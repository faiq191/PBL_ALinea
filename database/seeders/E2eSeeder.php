<?php

namespace Database\Seeders;

use App\Models\Book;
use App\Models\Demographic;
use App\Models\Genre;
use App\Models\Loan;
use App\Models\Type;
use App\Models\User;
use App\Models\Year;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Seeder khusus E2E test (Playwright).
 *
 * Membuat data deterministik yang dipakai oleh e2e/auth.spec.ts dan
 * e2e/pinjam.spec.ts:
 *   - 1 pemilik buku  : e2e.owner@alinea.test / password
 *   - 1 peminjam      : e2e.borrower@alinea.test / password
 *   - 1 buku tersedia : "Buku Uji E2E" (dipinjam lewat UI oleh borrower)
 *
 * Seeder bersifat idempoten: memakai updateOrCreate dan selalu menghapus
 * peminjaman pada buku uji, sehingga suite bisa dijalankan berulang kali.
 * Password akun ini hanya untuk database test lokal/CI, bukan kredensial asli.
 */
class E2eSeeder extends Seeder
{
    public function run(): void
    {
        $owner = User::updateOrCreate(
            ['email' => 'e2e.owner@alinea.test'],
            [
                'name' => 'E2E Owner',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ],
        );

        $borrower = User::updateOrCreate(
            ['email' => 'e2e.borrower@alinea.test'],
            [
                'name' => 'E2E Borrower',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ],
        );

        // Genre sengaja diawali "AA" agar berada di halaman pertama pada
        // /perpustakaan (genre dipaginate 15 per halaman, urut nama).
        $genre = Genre::firstOrCreate(['name' => 'AA Uji E2E']);
        $type = Type::firstOrCreate(['name' => 'Novel']);
        $demographic = Demographic::firstOrCreate(['name' => 'Semua Umur']);
        $year = Year::firstOrCreate(['year' => 2024]);

        $book = Book::updateOrCreate(
            ['title' => 'Buku Uji E2E'],
            [
                'user_id' => $owner->id,
                'type_id' => $type->id,
                'demographic_id' => $demographic->id,
                'year_id' => $year->id,
                'author' => 'Penulis Uji',
                'description' => 'Buku yang disediakan khusus untuk pengujian E2E Playwright.',
            ],
        );

        $book->genres()->syncWithoutDetaching([$genre->id]);

        // Reset peminjaman pada buku uji supaya buku selalu "tersedia"
        // di awal setiap eksekusi (idempotensi test).
        Loan::where('book_id', $book->id)->delete();

        $this->command?->info(
            "E2eSeeder: buku \"{$book->title}\" (id {$book->id}) siap; " .
            "owner={$owner->email}, borrower={$borrower->email}"
        );
    }
}
