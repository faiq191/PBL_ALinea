<?php

/**
 * Membuat database test (default: alinea_e2e) bila belum ada.
 * Dipakai oleh scripts/e2e-local.ps1 supaya eksekusi lokal benar-benar
 * sekali jalan tanpa perlu membuat database manual.
 *
 * Membaca .env.e2e tanpa mengeksekusi interpolasi INI.
 */

$envFile = __DIR__ . '/../.env.e2e';

if (! file_exists($envFile)) {
    fwrite(STDERR, "File .env.e2e tidak ditemukan. Jalankan scripts/e2e-local.ps1 lebih dulu.\n");
    exit(1);
}

$env = [];
foreach (file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
    if (preg_match('/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/', $line, $m)) {
        $env[$m[1]] = trim($m[2], " \t\"'");
    }
}

$host = $env['DB_HOST'] ?? '127.0.0.1';
$port = $env['DB_PORT'] ?? '3306';
$user = $env['DB_USERNAME'] ?? 'root';
$pass = $env['DB_PASSWORD'] ?? '';
$name = $env['DB_DATABASE'] ?? 'alinea_e2e';

try {
    $pdo = new PDO("mysql:host={$host};port={$port}", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    echo "Database '{$name}' siap di {$host}:{$port}.\n";
} catch (PDOException $e) {
    fwrite(STDERR, "Gagal terhubung ke MySQL ({$host}:{$port}): {$e->getMessage()}\n");
    fwrite(STDERR, "Pastikan MySQL Laragon sudah berjalan.\n");
    exit(1);
}
