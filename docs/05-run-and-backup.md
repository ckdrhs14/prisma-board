# 실행 / 백업 / 복원 / 초기화

이 실습의 모든 데이터는 **`prisma/dev.db` 파일 1개**에 들어 있다.
이 파일을 보존하면 어드민 계정과 모든 게시글이 그대로 남아있다.

---

## 1. 처음 받았을 때 (또는 새 PC에서) 실행

```powershell
# 1. 의존성 설치
npm install

# 2. .env 파일 생성 (.env.example 복사)
Copy-Item .env.example .env

# 3. AUTH_SECRET 채워넣기
#    .env 열어서 AUTH_SECRET="..." 의 ... 부분에 아래 명령 결과 붙여넣기
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Max 256 }))

# 4. DB 마이그레이션 + 시드
npm run db:migrate
npm run db:seed

# 5. 개발 서버 실행
npm run dev
```

브라우저: http://localhost:3000

---

## 2. 매일 작업 시작할 때

```powershell
npm run dev
```
끝. `dev.db` 가 그대로 있으므로 데이터는 보존됨.

---

## 3. DB GUI로 보기

```powershell
npm run db:studio
```
http://localhost:5555 에서 모든 테이블 GUI 로 조회/편집 가능. **학습할 때 가장 자주 켜두는 창.**

---

## 4. 백업 (`scripts/backup.ps1`)

SQLite 는 단일 파일이라 그냥 복사하면 됨.

```powershell
# scripts/backup.ps1 의 동작:
# prisma/dev.db → backups/dev_2026-05-10_153022.db 로 복사

npm run db:backup
```

생성될 스크립트 (`scripts/backup.ps1`):
```powershell
$ErrorActionPreference = "Stop"
$timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
$backupDir = "backups"
if (-not (Test-Path $backupDir)) { New-Item -ItemType Directory -Path $backupDir | Out-Null }
Copy-Item "prisma\dev.db" "$backupDir\dev_$timestamp.db"
Write-Host "Backup created: $backupDir\dev_$timestamp.db"
```

---

## 5. 복원 (`scripts/restore.ps1`)

```powershell
# 가장 최근 백업으로 복원
npm run db:restore

# 또는 특정 파일 지정
powershell -File scripts/restore.ps1 -File "backups/dev_2026-05-10_153022.db"
```

생성될 스크립트 (`scripts/restore.ps1`):
```powershell
param([string]$File)
$ErrorActionPreference = "Stop"
if (-not $File) {
  $File = Get-ChildItem "backups\*.db" | Sort-Object LastWriteTime -Descending | Select-Object -First 1 -ExpandProperty FullName
}
if (-not (Test-Path $File)) { throw "백업 파일을 찾을 수 없음: $File" }
Copy-Item $File "prisma\dev.db" -Force
Write-Host "Restored from: $File"
```

> **주의**: 개발 서버가 실행 중이면 복원 전에 끄기 (`Ctrl+C`). SQLite 파일을 잡고 있을 수 있음.

---

## 6. 완전 초기화 (처음부터 다시)

```powershell
npm run db:reset
```
- 마이그레이션 전부 다시 적용
- 시드 자동 실행
- **모든 데이터 삭제됨** — 확인 프롬프트 나옴

---

## 7. 다른 PC 로 옮길 때

옮겨야 할 것:
- `prisma/dev.db` (DB 자체)
- 소스 코드 전체
- `.env` (또는 새 PC 에서 다시 생성)

옮기면 안 되는 것:
- `node_modules` (새 PC 에서 `npm install`)
- `.next` (자동 생성됨)

---

## 8. Git 으로 관리할 때 주의

`.gitignore` 에 반드시 들어가야 할 것:
```
node_modules/
.next/
.env
.env.local
prisma/dev.db
prisma/dev.db-journal
backups/
```

DB 파일을 Git 에 올리면 안 되는 이유:
- 비밀번호 해시가 들어 있음
- 바이너리라 diff 가 안 됨
- 시드로 언제든 재생성 가능

대신 `prisma/seed.ts` 를 잘 관리하면 누구나 같은 초기 데이터로 시작 가능.

---

## 9. 자주 만나는 에러

| 증상 | 원인 | 해결 |
|---|---|---|
| `Environment variable not found: DATABASE_URL` | `.env` 없거나 변수명 오타 | `.env` 확인 |
| `Table does not exist` | 마이그레이션 안 돌림 | `npm run db:migrate` |
| `Unique constraint failed on email` | 시드를 두 번 돌림 | `npm run db:reset` 후 시드 |
| Prisma Studio 가 빈 화면 | 마이그레이션은 됐지만 시드 안 됨 | `npm run db:seed` |
| `PrismaClientInitializationError` 하단에 "engine not found" | `npm install` 후 빌드 안 됨 | `npx prisma generate` |
| 로그인 후 `/admin` 으로 못 들어감 | 시드 유저 role 이 ADMIN 인지 확인 | Studio 에서 수동 변경 가능 |

---

## 10. 시드 계정 (기본값 — 시드 작성 시 정할 것)

```
Email:    admin@example.com
Password: admin1234
Role:     ADMIN
```

> **실습용이므로 단순한 비밀번호.** 외부 공개되는 환경에서는 절대 사용 금지.
