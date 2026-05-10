# 게시판 + 어드민 실습 — 전체 개요

프론트엔드 개발자가 Prisma ORM + DB 흐름을 익히기 위한 실습 프로젝트.
"가장 보편적인 스택" 으로 게시판 1페이지 + 어드민 1페이지를 만든다.

---

## 1. 최종 결과물

- **게시판 페이지** (`/`) — 일반 사용자가 글을 보고/쓰고/댓글 다는 페이지
- **어드민 페이지** (`/admin`) — 로그인 후 게시글/댓글/카테고리/유저를 관리하는 페이지
- **로컬에 저장된 SQLite DB 파일** (`prisma/dev.db`) — 언제든 `npm run dev` 로 재실행 가능
- **시드 데이터 + 백업 스크립트** — 초기화 / 백업 / 복원 명령어 제공

---

## 2. 기술 스택 (2026년 현재 가장 보편적인 조합)

| 레이어 | 선택 | 이유 |
|---|---|---|
| 프레임워크 | **Next.js 15 (App Router)** | 풀스택 1프로젝트로 끝남. 프론트 → API 라우트 → DB 흐름이 한 폴더 안에 있어서 학습 최적 |
| 언어 | **TypeScript** | 사실상 표준 |
| 스타일 | **Tailwind CSS** | 압도적 1위 |
| UI 컴포넌트 | **shadcn/ui** | 어드민/대시보드 디자인의 사실상 표준. 복붙형이라 코드를 직접 보며 학습 가능 |
| ORM | **Prisma** | 본 실습의 주인공 |
| DB | **SQLite** (dev.db 파일) | 설치 0, 백업은 파일 복사 한 번 |
| 인증 | **Auth.js v5 (NextAuth)** | Credentials Provider — 어드민 1명용 가장 단순 |
| 폼 | **React Hook Form + Zod** | 폼 + 검증 표준 조합 |
| 마크다운 | **react-markdown** | 게시글 본문 렌더링용 (선택) |

> SQLite → PostgreSQL 이전이 필요하면 `schema.prisma` 의 `provider` 한 줄만 바꾸고 마이그레이션 다시 돌리면 됨. 전환 비용이 거의 없음.

---

## 3. 폴더 구조 (계획)

```
prismaDB/
├── docs/                          ← 이 문서들
├── prisma/
│   ├── schema.prisma              ← DB 스키마 (테이블 정의)
│   ├── seed.ts                    ← 초기 더미 데이터
│   └── dev.db                     ← SQLite 파일 (= DB 그 자체)
├── src/
│   ├── app/
│   │   ├── page.tsx               ← 게시판 메인 (목록 + 글쓰기 + 상세 모두 한 페이지)
│   │   ├── admin/
│   │   │   ├── layout.tsx         ← 어드민 공통 레이아웃 (사이드바)
│   │   │   ├── page.tsx           ← 어드민 대시보드
│   │   │   ├── posts/page.tsx
│   │   │   ├── comments/page.tsx
│   │   │   ├── categories/page.tsx
│   │   │   └── users/page.tsx
│   │   ├── login/page.tsx         ← 어드민 로그인
│   │   └── api/
│   │       ├── posts/             ← REST: GET/POST/PATCH/DELETE
│   │       ├── comments/
│   │       ├── categories/
│   │       └── auth/[...nextauth]/
│   ├── components/                ← shadcn/ui + 공용 컴포넌트
│   ├── lib/
│   │   ├── prisma.ts              ← Prisma Client 싱글톤
│   │   ├── auth.ts                ← Auth.js 설정
│   │   └── validations.ts         ← Zod 스키마
│   └── types/
├── scripts/
│   ├── backup.ps1                 ← DB 파일 백업
│   └── restore.ps1                ← DB 복원
├── .env                           ← DATABASE_URL, AUTH_SECRET 등
├── package.json
└── README.md
```

---

## 4. 데이터 모델 (DB 테이블)

게시판에서 보편적으로 쓰는 최소 단위 5개 테이블.

```
User           ← 로그인하는 사람 (작성자/관리자)
  ├─ id, email, name, password(hash), role(USER|ADMIN), createdAt

Category       ← 카테고리 (공지, 자유, Q&A 등)
  ├─ id, name, slug

Post           ← 게시글
  ├─ id, title, content, viewCount, published
  ├─ authorId   → User
  ├─ categoryId → Category
  ├─ createdAt, updatedAt

Comment        ← 댓글
  ├─ id, content
  ├─ postId    → Post
  ├─ authorId  → User
  ├─ createdAt

Tag            ← 태그 (선택: many-to-many 관계 학습용)
  └─ id, name + PostTag 조인 테이블
```

학습 포인트가 모두 들어 있음 — 1:N (User-Post), N:1 (Post-Category), 1:N (Post-Comment), M:N (Post-Tag).

---

## 5. 화면 구성 (디자인 레퍼런스)

### 게시판 (`/`)
모던 게시판 표준 레이아웃 — Reddit / Velog / DEV.to / Daangn 커뮤니티 같은 형태.

```
┌─────────────────────────────────────────────────┐
│  로고          [검색바]            [로그인]      │
├─────────┬───────────────────────────────────────┤
│ 카테고리 │  [+ 글쓰기]   [최신 ▼]               │
│ - 전체   │  ┌─────────────────────────────────┐ │
│ - 공지   │  │ 제목                            │ │
│ - 자유   │  │ 본문 미리보기...                 │ │
│ - Q&A    │  │ 작성자 · 2시간전 · 💬 3 · 👁 12 │ │
│         │  └─────────────────────────────────┘ │
│         │  ... (페이지네이션)                   │
└─────────┴───────────────────────────────────────┘
```

상세보기와 글쓰기는 모달 또는 같은 페이지 내 라우팅 (한 페이지에 다 담기).

### 어드민 (`/admin`)
shadcn/ui Dashboard 템플릿 표준 — Vercel / Supabase / Linear 어드민 형태.

```
┌──────────────────────────────────────────────┐
│ [로고]  대시보드          [관리자] [로그아웃] │
├────────┬─────────────────────────────────────┤
│ 사이드바│ 통계 카드: 총 글수, 댓글수, 유저수  │
│ 📊 대시 │ ┌──────┬──────┬──────┐             │
│ 📝 글   │ │ 245  │ 1.2k │ 38   │             │
│ 💬 댓글 │ └──────┴──────┴──────┘             │
│ 🏷 카테 │ 최근 게시글 테이블                   │
│ 👤 유저 │ ...                                  │
└────────┴─────────────────────────────────────┘
```

---

## 6. 학습 흐름 (이 실습으로 무엇을 배우는가)

순서대로 따라가면 자연스럽게 풀스택 흐름을 익히게 됨.

1. **Prisma 스키마 설계** → 테이블/관계가 코드로 어떻게 표현되는지
2. **마이그레이션** → 스키마 변경이 실제 DB에 어떻게 반영되는지
3. **Prisma Client** → 프론트엔드의 fetch 처럼 DB에 쿼리를 어떻게 던지는지
4. **API Route (서버)** → 프론트와 DB 사이에 왜 서버가 끼는지, 보안/검증을 어디서 하는지
5. **클라이언트에서 fetch** → 프론트가 자기 백엔드 API를 호출하는 흐름
6. **인증/권한** → "관리자만 삭제 가능" 같은 권한 분기를 어디서/어떻게 거는지
7. **N+1 문제 / include / select** → ORM 쓸 때 가장 흔한 함정

각 단계는 `docs/02-workflow.md` 의 작업 목록에서 어떤 태스크에 해당하는지 표시되어 있음.

---

## 7. 다음 문서

- **`01-stack-and-conventions.md`** — 정확한 패키지 버전, 명령어, 컨벤션
- **`02-workflow.md`** — 시간순 작업 목록 (체크리스트)
- **`03-db-schema.md`** — Prisma 스키마 상세 + 관계 다이어그램
- **`04-api-spec.md`** — REST 엔드포인트 명세
- **`05-run-and-backup.md`** — 실행 / 백업 / 복원 / 초기화 절차
