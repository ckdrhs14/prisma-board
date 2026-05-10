# SQLite 백업 — prisma/dev.db 를 timestamp 가 붙은 이름으로 backups/ 에 복사.
# 사용: npm run db:backup

$ErrorActionPreference = "Stop"

$dbPath = "prisma\dev.db"
if (-not (Test-Path $dbPath)) {
    Write-Error "DB 파일이 없습니다: $dbPath  (먼저 npm run db:migrate 를 실행하세요)"
    exit 1
}

$backupDir = "backups"
if (-not (Test-Path $backupDir)) {
    New-Item -ItemType Directory -Path $backupDir | Out-Null
}

$timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
$dest = Join-Path $backupDir "dev_$timestamp.db"

Copy-Item $dbPath $dest

$size = [math]::Round((Get-Item $dest).Length / 1KB, 1)
Write-Host "✓ Backup created: $dest ($size KB)"
