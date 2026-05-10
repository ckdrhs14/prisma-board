# SQLite 복원 — backups/ 에서 가장 최근 .db 파일을 prisma/dev.db 로 복원.
# 특정 백업 파일을 복원하려면: powershell -File scripts/restore.ps1 -File "backups/dev_2026-05-10_153022.db"
# 사용: npm run db:restore

param(
    [string]$File
)

$ErrorActionPreference = "Stop"

if (-not $File) {
    $latest = Get-ChildItem "backups\*.db" -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending |
        Select-Object -First 1
    if (-not $latest) {
        Write-Error "backups/ 에 .db 파일이 없습니다. 먼저 npm run db:backup 으로 백업을 만드세요."
        exit 1
    }
    $File = $latest.FullName
}

if (-not (Test-Path $File)) {
    Write-Error "백업 파일을 찾을 수 없음: $File"
    exit 1
}

# dev 서버가 SQLite 파일을 잡고 있을 수 있음 — 안내
$lockFile = "prisma\dev.db-journal"
if (Test-Path $lockFile) {
    Write-Warning "$lockFile 이 존재합니다 — dev 서버를 중지한 후 다시 시도하세요."
}

Copy-Item $File "prisma\dev.db" -Force
Write-Host "✓ Restored from: $File"
