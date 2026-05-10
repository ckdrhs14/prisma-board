# prismaDB — 게시판 + 어드민 실습

프론트엔드 개발자가 Prisma ORM + 풀스택 흐름을 익히기 위한 실습 프로젝트.
**Next.js 16 + Prisma 7 + SQLite + Auth.js v5 + shadcn/ui** 로 게시판 한 페이지 + 어드민 한 페이지가 동작.

> 상세 학습 가이드는 [`docs/`](./docs/) 참고. 가장 먼저 [`docs/02-workflow.md`](./docs/02-workflow.md) — 모든 단계가 ✅ 완료 표시되어 있음.

---

## 처음 받았을 때 (또는 새 PC에서)

```powershell
# 1. 의존성 설치
npm install

# 2. .env 만들기 (.env.example 복사)
Copy-Item .env.example .env

# 3. AUTH_SECRET 생성해서 .env 에 채우기
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
# ↑ 출력값을 AUTH_SECRET="..." 의 ... 에 붙여넣기

# 4. DB 마이그레이션 + 시드
npm run db:migrate
npm run db:seed

# 5. 개발 서버 실행
npm run dev
```

브라우저에서 http://localhost:3000

---

## 시드 계정

| Email | Password | Role |
|---|---|---|
| admin@example.com | admin1234 | ADMIN |
| alice@example.com | user1234 | USER |
| bob@example.com | user1234 | USER |

> **실습용** 단순 비밀번호. 외부 공개 환경에서는 절대 사용 금지.

---

## 명령어

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 (http://localhost:3000) |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 프로덕션 서버 |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Prisma 마이그레이션 (스키마 변경 시) |
| `npm run db:reset` | DB 초기화 + 시드 재실행 |
| `npm run db:seed` | 시드 데이터 다시 채우기 |
| `npm run db:studio` | Prisma Studio (http://localhost:5555) — DB 내용 GUI 로 보기 |
| `npm run db:backup` | `prisma/dev.db` 를 timestamp 붙여서 `backups/` 에 복사 |
| `npm run db:restore` | 가장 최근 백업으로 복원 (특정 파일은 `-File` 인자) |

---

## 폴더 구조

```
prismaDB/
├── docs/                     ← 학습 문서 (워크플로우 / 스키마 / API 명세 / 운영)
├── prisma/
│   ├── schema.prisma         ← 5 모델 (User, Category, Post, Comment, Tag)
│   ├── seed.ts               ← 더미 데이터
│   ├── migrations/           ← 마이그레이션 SQL
│   └── dev.db                ← SQLite 파일 (.gitignore)
├── scripts/
│   ├── backup.ps1            ← DB 백업
│   └── restore.ps1           ← DB 복원
├── src/
│   ├── app/
│   │   ├── (board)/          ← 게시판 (사용자) — /, /posts/[id], /posts/new
│   │   ├── admin/            ← 어드민 — /admin, /admin/posts, /admin/comments, ...
│   │   ├── api/              ← REST API — /api/posts, /api/comments, /api/categories, /api/users
│   │   ├── login/            ← 로그인
│   │   ├── error.tsx         ← 글로벌 에러 boundary
│   │   ├── not-found.tsx     ← 404
│   │   └── layout.tsx        ← 루트
│   ├── components/ui/        ← shadcn/ui 컴포넌트
│   ├── lib/
│   │   ├── prisma.ts         ← Prisma Client 싱글톤 (better-sqlite3 어댑터)
│   │   ├── auth.ts           ← Auth.js 풀 설정 (Credentials provider)
│   │   ├── auth.config.ts    ← Edge-safe 공유 설정 (proxy.ts 가 import)
│   │   ├── api.ts            ← Route Handler 헬퍼 (requireAdmin / jsonOk / validationError)
│   │   └── validations.ts    ← Zod 스키마 (폼/API 공유)
│   ├── generated/prisma/     ← Prisma Client 자동 생성 (.gitignore)
│   └── proxy.ts              ← Next.js 16 의 미들웨어 — /admin 보호
├── prisma.config.ts          ← Prisma 7 의 새 config
├── .env                      ← (.gitignore)
└── .env.example
```

---

## 주요 기능

### 게시판 (`/`)
- 게시글 목록 + 페이지네이션 + 카테고리 필터 + 검색
- 게시글 상세 (마크다운 렌더링, 조회수 자동 증가)
- 글쓰기 (로그인 필요) — 카테고리/태그 선택
- 댓글 작성 / 삭제 (본인 또는 관리자)

### 어드민 (`/admin`)
- 통계 대시보드 (글/댓글/유저/조회수)
- 게시글 CRUD — 검색 / 페이지네이션 / 다이얼로그 / 삭제 확인
- 댓글 모더레이션 — 최근 50건 + 삭제
- 카테고리 CRUD — 글 있는 카테고리 삭제 거부
- 유저 관리 — 권한 변경 / 삭제 (자기 자신 보호)

---

## 학습한 것 (docs/02-workflow.md 의 학습 포인트 요약)

- Prisma 스키마 → SQL 변환 (`prisma/migrations/*/migration.sql` 직접 열어보기)
- 1:N / N:1 / M:N 관계 표현 + `connect`/`set` 의 차이
- 서버 컴포넌트에서 prisma 직접 호출 vs API Route 의 분기점
- Route Handler 4단계 표준 (인증 → 검증 → DB → 응답)
- `include` 의 함정 — password 해시가 RSC payload 로 새는 사고
- N+1 쿼리는 Prisma 의 `include/select` 만 쓰면 자동 배치됨 (실제 SQL 확인 가능)
- Auth.js v5 + Edge runtime 호환을 위한 `auth.config.ts` 분리 패턴
- Next.js 16 의 `middleware → proxy` 전환

---

## 알려진 환경 의존성 (v0)

- Node.js 20+ (개발은 22.19 에서 검증)
- npm 9+
- Windows / macOS / Linux 모두 동작 (백업 스크립트는 PowerShell 전용)

---

## 라이선스 / 면책

학습용 프로젝트입니다. 그대로 운영 환경에 올리지 마세요 (CSRF / rate limit / 비밀번호 정책 등 추가 작업 필요).
