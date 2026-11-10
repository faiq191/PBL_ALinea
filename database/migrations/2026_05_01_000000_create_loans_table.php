<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Tabel `loans` sebelumnya TIDAK memiliki migration (hanya ada di database
 * lokal pengembang), sehingga `php artisan migrate:fresh` gagal pada migration
 * 2026_05_09_042327_update_loans_status_enum dengan error
 * "Table 'loans' doesn't exist".
 *
 * Migration ini merekonstruksi skema tabel loans sesuai database produksi.
 * Guard hasTable() membuatnya aman pada database lama yang sudah punya tabel.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('loans')) {
            return;
        }

        Schema::create('loans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('book_id')->constrained()->cascadeOnDelete();
            $table->foreignId('borrower_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('owner_id')->constrained('users')->cascadeOnDelete();
            $table->enum('status', ['pending', 'dipinjam', 'dikembalikan'])->default('pending');
            $table->date('borrowed_at')->nullable();
            $table->date('returned_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('loans');
    }
};
