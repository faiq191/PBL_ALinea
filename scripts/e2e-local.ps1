# Full automation E2E lokal untuk PBL ALinea.
# Jalankan: npm run e2e
#
# Yang dilakukan:
#   1. menyiapkan .env.e2e (database terpisah, data dev tidak tersentuh)
#   2. membuat database alinea_e2e bila belum ada
#   3. migrate:fresh + seed database test
#   4. menyalakan `php artisan serve` otomatis (lewat webServer Playwright)
#   5. menjalankan seluruh E2E test + membuat HTML report

param(
    [switch]$KeepDatabase
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

Write-Host '== 1/4 Menyiapkan .env.e2e ==' -ForegroundColor Cyan
if (-not (Test-Path '.env.e2e')) {
    if (-not (Test-Path '.env')) {
        throw 'File .env tidak ditemukan. Salin .env.example menjadi .env terlebih dahulu.'
    }

    Get-Content '.env' | ForEach-Object {
        if ($_ -match '^DB_DATABASE=') { 'DB_DATABASE=alinea_e2e' }
        elseif ($_ -match '^APP_ENV=') { 'APP_ENV=local' }
        else { $_ }
    } | Set-Content '.env.e2e'

    Write-Host '   .env.e2e dibuat (DB terpisah: alinea_e2e)' -ForegroundColor Green
}
else {
    Write-Host '   .env.e2e sudah ada, dipakai ulang' -ForegroundColor Green
}

Write-Host '== 2/4 Menyiapkan database test ==' -ForegroundColor Cyan
php scripts/e2e-bootstrap.php
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host '== 3/4 Migrasi + seeding ==' -ForegroundColor Cyan
if (-not $KeepDatabase) {
    php artisan --env=e2e migrate:fresh --seed --force
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
php artisan --env=e2e db:seed --class=E2eSeeder --force
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host '== 4/4 Menjalankan Playwright ==' -ForegroundColor Cyan
npx playwright test -c e2e/playwright.config.ts
exit $LASTEXITCODE
