<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Tabel pivot book_genre dibutuhkan oleh relasi Book::genres() (belongsToMany)
 * dan oleh halaman /perpustakaan (Genre::has('books')).
 *
 * Tabel ini sebelumnya TIDAK memiliki migration (hanya ada di database lokal),
 * sehingga `php artisan migrate:fresh` menghasilkan aplikasi yang error.
 * Migration ini memakai guard hasTable() agar aman dijalankan pada database
 * lama yang sudah memiliki tabel tersebut.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('book_genre')) {
            return;
        }

        Schema::create('book_genre', function (Blueprint $table) {
            $table->id();
            $table->foreignId('book_id')->constrained()->cascadeOnDelete();
            $table->foreignId('genre_id')->constrained()->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('book_genre');
    }
};
