# 스택 상세 및 컨벤션

## 1. 패키지 (설치 명령어)

### 코어 (Next.js 16 + Tailwind v4)
```powershell
# 디렉토리 이름이 대문자/언더스코어면 npm naming 으로 거부됨 → 임시 폴더에 만든 후 옮기기
npx create-next-app@latest <name> --typescript --tailwind --eslint --app --src-dir `
  --import-alias "@/*" --use-npm --turbopack --no-git --skip-install
```
- TypeScript, Tailwind v4, App Router, `src/` 폴더, `@/*` 별칭, Turbopack

### Prisma 7 (⚠️ 이전 버전과 달라진 점)
```powershell
npm i -D prisma dotenv tsx
npm i @prisma/client @prisma/adapter-better-sqlite3 better-sqlite3
npx prisma init --datasource-provider sqlite
```

Prisma 7 부터 변경된 점:
- `prisma init` 이 **`prisma.config.ts`** 도 생성 (env 로딩이 여기서 일어남)
- 기본 generator provider 가 `prisma-client` (이전: `prisma-client-js`)
- 생성된 클라이언트 출력 경로가 **`src/generated/prisma/`** (이전: `node_modules/.prisma/client`)
- import 경로: `from "@/generated/prisma/client"` (이전: `from "@prisma/client"`)
- **SQL 어댑터가 필수** — 빌트인 드라이버가 빠졌음. SQLite 는 `@prisma/adapter-better-sqlite3` 사용

### shadcn/ui
```powershell
# init: 비대화형 — -d (defaults: template=next, preset=base-nova) + -f
npx shadcn@latest init -d -f
# components — toast 는 sonner 로 대체됨
npx shadcn@latest add input textarea card table dialog dropdown-menu form label `
  select badge avatar tabs sheet sidebar sonner skeleton -y
```

> ⚠️ `form` 컴포넌트는 현재 shadcn 레지스트리에서 빈 응답을 반환하는 버그가 있음.
> 자동 설치 안 되면 `src/components/ui/form.tsx` 를 표준 코드로 직접 작성 (이 레포에 포함).

### 인증 (Auth.js v5)
```bash
npm i next-auth@beta @auth/prisma-adapter bcryptjs
npm i -D @types/bcryptjs
```

### 폼 / 검증
```bash
npm i react-hook-form @hookform/resolvers zod
```

### 마크다운 (선택)
```bash
npm i react-markdown remark-gfm
```

### 시드 / 유틸
```bash
npm i -D tsx
```

---

## 2. `.env` 파일

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="<openssl rand -base64 32 결과값>"
AUTH_TRUST_HOST=true
```

`AUTH_SECRET` 생성 (PowerShell):
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Max 256 }))
```

---

## 3. `package.json` 스크립트

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "db:migrate": "prisma migrate dev",
    "db:reset": "prisma migrate reset",
    "db:seed": "tsx prisma/seed.ts",
    "db:studio": "prisma studio",
    "db:backup": "powershell -File scripts/backup.ps1",
    "db:restore": "powershell -File scripts/restore.ps1"
  },
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  }
}
```

---

## 4. 코드 컨벤션

### Prisma Client 싱글톤 (`src/lib/prisma.ts`)
Next.js dev 모드에서 hot reload 시 커넥션이 누적되는 것을 막는 표준 패턴.
Prisma 7 은 어댑터를 명시적으로 주입해야 함.
```ts
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const adapter = new PrismaBetterSqlite3({ url });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

### 서버 액션 vs API Route
- **읽기 (목록/상세)** → 서버 컴포넌트에서 `prisma.*` 직접 호출
- **쓰기 (생성/수정/삭제)** → API Route (`/api/...`) 로 통일 — REST 흐름을 명확하게 학습하기 위함

### 폴더 네이밍
- 파일/폴더: `kebab-case`
- 컴포넌트: `PascalCase.tsx`
- 훅: `useXxx.ts`

### Zod 스키마는 `src/lib/validations.ts` 한 곳에
프론트 폼 검증 + API 입력 검증을 같은 스키마로 공유 — 이게 풀스택 TS의 큰 장점.

---

## 5. 보안 기본기 (실습이지만 지킬 것)

- 비밀번호는 반드시 `bcrypt` 해시 후 저장 (절대 평문 X)
- API Route 진입 시 `auth()` 로 세션 확인, ADMIN 권한 검사
- 입력값은 Zod 로 1차 검증
- `.env` 는 `.gitignore` 에 포함
- SQLite 파일(`dev.db`)도 `.gitignore` (시드로 재생성)
