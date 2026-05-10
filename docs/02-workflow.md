# 작업 워크플로우 (체크리스트)

> 위에서 아래로 순서대로 진행. 각 단계는 의도적으로 작게 쪼갰음 — 한 단계가 끝날 때마다 동작 확인 후 다음 단계로.

각 태스크 옆 `[학습:N]` 은 `00-overview.md` 의 학습 흐름 번호와 매핑.

---

## Phase 0 — 환경 준비

- [ ] **0.1** Node.js 20+ 설치 확인 (`node -v`)
- [ ] **0.2** Git 초기화 (`git init`) + `.gitignore` 작성 (`node_modules`, `.env`, `*.db`, `.next`)
- [ ] **0.3** VS Code 확장 설치 (Prisma, Tailwind CSS IntelliSense)

---

## Phase 1 — 프로젝트 부트스트랩 ✅ (완료)

- [x] **1.1** `create-next-app` 으로 Next.js 16 + TS + Tailwind v4 생성 (디렉토리명 대문자라 임시 폴더 거쳐서 옮김)
- [x] **1.2** shadcn/ui 초기화 (`-d -f`) + 컴포넌트 19개 추가 (form 은 수동 작성)
- [x] **1.3** `npm run build` 통과 확인 (TS + 정적 페이지 빌드)
- [x] **1.4** `src/lib/prisma.ts` 싱글톤 작성 — Prisma 7 어댑터(`@prisma/adapter-better-sqlite3`) 사용

> Phase 1.4 검증을 위해 `prisma init` 을 미리 실행 (Phase 2.1 분량). 다음 단계는 schema.prisma 에 모델만 추가하면 됨.

---

## Phase 2 — DB 스키마 설계 ✅ (완료) `[학습:1, 2]`

- [x] **2.1** ~~`prisma init --datasource-provider sqlite`~~ — Phase 1.4 에서 이미 완료
- [x] **2.2** `prisma/schema.prisma` 에 5개 모델 추가 (User / Category / Post / Comment / Tag)
- [x] **2.3** `npx prisma migrate dev --name init` → `prisma/dev.db` 생성됨 (96KB) + `prisma/migrations/20260510120344_init/migration.sql` 작성됨
- [x] **2.4** 카운트 쿼리로 5개 테이블 모두 0건 확인 (Studio 대신 스크립트로 검증)

> 학습 포인트: 이 시점에서 `prisma/migrations/` 폴더에 SQL 파일이 생긴 것을 열어볼 것. Prisma 가 스키마 → SQL 을 어떻게 변환했는지 보임.

---

## Phase 3 — 시드 데이터 ✅ (완료)

- [x] **3.1** `prisma/seed.ts` 작성 — admin 1 + 일반 유저 2 + 카테고리 4 + 태그 6 + 게시글 20 + 댓글 무작위
- [x] **3.2** `npx prisma db seed` 검증 — `prisma.config.ts` 의 `migrations.seed` 에 등록되어 자동 실행됨
- [x] **3.3** 시드 후 카운트: users=3, categories=4, tags=6, posts=20, comments=~50 (랜덤)

> Prisma 7 변경점: 기존의 `package.json` 의 `"prisma.seed"` 설정은 더 이상 사용 안 함 → `prisma.config.ts` 의 `migrations.seed` 로 이동.

---

## Phase 4 — Prisma Client 사용해보기 ✅ (완료) `[학습:3]`

- [x] **4.1** `app/page.tsx` 를 서버 컴포넌트로 교체, `prisma.post.findMany({ take: 3 })` 결과 dump → **1232 bytes**
- [x] **4.2** `include: { author, category, tags, _count }` → **2505 bytes** (약 2배)
- [x] **4.3** `select` 로 `id/title/createdAt/author.name/category.name/_count` 만 → **543 bytes** (약 0.4배)
- [x] 보너스 학습: **4.2 결과에 password 해시가 그대로 노출** 됨을 확인 → select 의 보안적 중요성 체감

> 학습 포인트: 프론트가 fetch 로 외부 API 호출하던 것과, 서버에서 prisma 로 직접 DB 조회하는 것의 흐름 차이를 체감. **이게 풀스택의 핵심 깨달음.**
>
> ⚠️ 서버 컴포넌트의 결과는 RSC payload 로 클라이언트에 전달되므로, `include` 로 관계를 그대로 따라오면 password 해시 같은 민감 필드가 그대로 노출됨. 항상 `select` 로 명시 제외할 것.

---

## Phase 5 — 인증 (어드민 로그인) ✅ (완료) `[학습:6]`

- [x] **5.1** Auth.js v5 (`next-auth@5.0.0-beta.31`) 설치 + 분리 구성 — `src/lib/auth.config.ts` (Edge-safe) + `src/lib/auth.ts` (full, prisma+bcrypt). Credentials Provider 만 사용 → JWT session 전략 → Account/Session 테이블 불필요 (Prisma Adapter 도 안 씀).
- [x] **5.2** `/login` 페이지 — shadcn Card/Input/Button + 서버 액션. 시드 이메일 prefill.
- [x] **5.3** **`src/proxy.ts`** ⚠️ Next.js 16 부터 `middleware.ts` → `proxy.ts` 로 컨벤션 변경됨. `auth.config.ts` 의 `authorized` 콜백에서 ADMIN 권한까지 검사.
- [x] **5.4** 검증 — 비로그인 `/admin` 요청 → 307 to `/login`, credentials POST → 302 + `authjs.session-token` 쿠키, 쿠키로 `/admin` → 200 + session.user.{name,role,id} 정상 표시. 오답 케이스도 쿠키 미발급 + `?error=CredentialsSignin` 으로 정상 거절.

---

## Phase 6 — 어드민 페이지 (CRUD 먼저 완성) ✅ (완료)

- [x] **6.1** `/admin` 레이아웃 — `src/app/admin/layout.tsx` 사이드바 + Sonner Toaster + 로그아웃
- [x] **6.2** `/admin` 대시보드 — 4개 통계 카드 (글/댓글/유저/조회수) + 최근 게시글 테이블
- [x] **6.3** `/admin/posts` — 검색(URL searchParams), 페이지네이션, 작성자/카테고리/조회/댓글/상태 컬럼
- [x] **6.4** 게시글 생성/수정 다이얼로그 — 제목/본문/카테고리/공개여부/태그(M:N) — `POST/PATCH /api/posts` 연결
- [x] **6.5** 게시글 삭제 — confirm + `DELETE /api/posts/:id`
- [x] **6.6** `/admin/comments` — 최근 50건 + `DELETE /api/comments/:id`
- [x] **6.7** `/admin/categories` — 풀 CRUD + 글 있는 카테고리 삭제 거부 (HAS_POSTS 409)
- [x] **6.8** `/admin/users` — 목록 + role Select + 삭제. 자기 자신 강등/삭제는 SELF_DEMOTION/SELF_DELETE 로 거절

### 검증 결과
- 빌드: 모든 라우트 컴파일 통과 (page 5개 + API 7개)
- 인증: 미로그인 → 401, ADMIN 외 → 403
- Zod: 빈 name + 대문자 slug → 400 VALIDATION_ERROR
- M:N 태그: `tags: { connect: [...ids] }` 로 생성, `set` 으로 수정 시 전체 교체
- 페이지네이션: page=1&limit=5 → items 5건 / total 20

### Route Handler 표준 4단계 패턴 (`src/lib/api.ts` 가 1·2·4 묶어줌)
```
1) requireAdmin() / requireUser() → 401 / 403
2) schema.safeParse(body) → 400 VALIDATION_ERROR
3) prisma.* (선택, 권한, 무결성 체크 포함)
4) jsonOk(data) / jsonError(code, msg, status)
```
이 패턴을 익히면 다른 모든 엔드포인트는 복붙 변형.

---

## Phase 7 — 게시판 페이지 (사용자용) ✅ (완료)

- [x] **7.1** `(board)` route group + `layout.tsx` 헤더 (로고/검색/유저메뉴) — 게시판 전용 레이아웃 분리
- [x] **7.2** 게시글 목록 — 서버 컴포넌트, `where: { published: true }`, `take`/`skip` 페이지네이션 10건/페이지
- [x] **7.3** 카테고리 사이드바 + 필터 — `?category=<slug>` URL searchParams + 카테고리별 글 카운트
- [x] **7.4** 검색 — `?q=...` 으로 title/content `contains` LIKE
- [x] **7.5** 상세 페이지 `/posts/[id]` — `force-dynamic` + `prisma.post.update({ data: { viewCount: { increment: 1 } } })` 로 atomic 조회수 증가. 마크다운 렌더링 (`react-markdown` + `remark-gfm`)
- [x] **7.6** 작성 폼 `/posts/new` — 비로그인 시 `/login?callbackUrl=/posts/new` 으로 redirect. 카테고리/태그(M:N) 선택 → `POST /api/posts`
- [x] **7.7** 댓글 — 상세 페이지 하단 클라이언트 컴포넌트. `POST /api/posts/[id]/comments` 작성 + `DELETE /api/comments/[id]` 본인/ADMIN 만 가능

### 검증 결과
- 로그인 상태에 따라 헤더/툴바 분기 (글쓰기/어드민 버튼 노출 여부) ✓
- 상세 페이지 조회수 1씩 증가 (108 → 109) ✓
- 비로그인 댓글 작성 → 401 ✓
- 카테고리 필터 + 검색 + 페이지네이션 동시 작동 ✓

---

## Phase 8 — 다듬기 ✅ (완료)

- [x] **8.1** 빈 상태 / 로딩 / 에러 — `(board)/loading.tsx`, `(board)/posts/[id]/loading.tsx`, `admin/loading.tsx` 스켈레톤. 루트에 `error.tsx` (reset 버튼) + `not-found.tsx` (404 페이지). 토스트는 Sonner 가 양쪽 layout 에 이미 마운트.
- [x] **8.2** 모바일 — 어드민 사이드바를 `hidden md:flex` 로 데스크톱 전용으로 만들고, `_mobile-nav.tsx` (Sheet 드로어) + `_actions.ts` (server action 분리) 추가. 게시판은 이미 `md:grid-cols-[200px_1fr]` 로 모바일에서 자연 스택. shadcn Table 은 자체적으로 `overflow-x-auto` 적용됨.
- [x] **8.3** N+1 점검 — dev 로그(`prisma:query` 로깅 활성)로 실제 SQL 확인. 게시판 홈 (글 10개) 렌더 시 발생 쿼리는 `Post.findMany / Post.count / User WHERE id IN (...) / Category WHERE id IN (...) / Tag JOIN _PostToTag WHERE A IN (...)` 등 **글 개수와 무관한 상수 개수**. Prisma 의 include/select 는 자동으로 IN 배치를 쓰기 때문에 `for-loop 안 prisma.findUnique` 같은 코드를 안 짜면 N+1 안 남.
- [x] **8.4** Zod 메시지 한글화 — `validations.ts` 에 모든 필드 한글 메시지. `validationError()` 가 첫 issue 의 `path: message` 형태로 합쳐서 `error.message` 로 노출 → 토스트에 그대로 표시 (예: `"slug: 소문자 영숫자와 하이픈만 가능"`)
- [x] **8.5** 권한 감사 — 모든 API 라우트의 가드 매트릭스가 `docs/04-api-spec.md` 와 일치. 자기 자신 강등/삭제 (`SELF_DEMOTION`/`SELF_DELETE`), 글/댓글 있는 유저/카테고리 삭제 거절(`HAS_CONTENT`/`HAS_POSTS`) 까지 포함.

---

## Phase 9 — 운영 가능한 상태로 마감 ✅ (완료)

- [x] **9.1** `scripts/backup.ps1` / `scripts/restore.ps1` — `prisma/dev.db` 를 `backups/dev_<timestamp>.db` 로 복사 / 가장 최근 또는 지정 파일 복원. 백업 테스트 통과 (120KB 파일 복사 확인).
- [x] **9.2** `README.md` — 첫 실행 절차, 시드 계정, 명령어 표, 폴더 구조, 학습한 것 정리
- [x] **9.3** `.env.example` — `DATABASE_URL` + `AUTH_SECRET` 생성 명령 안내. `.gitignore` 에 `!.env.example` 명시 추가 (`.env*` 패턴이 example 까지 잡던 문제 수정)
- [x] **9.4** 프로덕션 빌드 통과 — 18 라우트 + Proxy 미들웨어
- [x] **9.5** 첫 커밋 — `eb46f0d` (95 entries)

---

## 예상 소요 시간 (개인차 큼)

| Phase | 난이도 | 예상 시간 |
|---|---|---|
| 0–1 부트스트랩 | 쉬움 | 30분 |
| 2–4 DB / Prisma | **핵심** | 2–3시간 |
| 5 인증 | 중간 | 1–2시간 |
| 6 어드민 | 양 많음 | 4–6시간 |
| 7 게시판 | 양 많음 | 3–5시간 |
| 8–9 마감 | 쉬움 | 1–2시간 |

총 **12–20시간** 분량. 하루 3시간씩 1주일 정도 잡으면 무리 없음.

---

## "막히면 여기를 보라" 체크포인트

각 Phase 끝에 다음이 동작해야 다음 Phase 진입:

- Phase 2 끝 → `prisma studio` 에서 빈 테이블 5개가 보임
- Phase 3 끝 → `prisma studio` 에서 시드 데이터가 보임
- Phase 4 끝 → 브라우저에 게시글 JSON 이 출력됨
- Phase 5 끝 → 관리자 계정으로 로그인 후 `/admin` 진입 가능
- Phase 6 끝 → 어드민에서 글 추가하면 DB 에 실제로 들어감 (Studio 로 확인)
- Phase 7 끝 → 게시판에서 어드민이 추가한 글이 보임 + 댓글 작성 가능
