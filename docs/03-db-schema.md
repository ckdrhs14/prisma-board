# DB 스키마 설계

`prisma/schema.prisma` 에 들어갈 모델 설계와 그 의도.

---

## 1. 관계도 (ERD 텍스트 버전)

```
┌──────────┐         ┌──────────┐         ┌──────────┐
│   User   │ 1     N │   Post   │ N     1 │ Category │
│          │─────────│          │─────────│          │
│ id       │ author  │ id       │         │ id       │
│ email    │         │ title    │         │ name     │
│ password │         │ content  │         │ slug     │
│ role     │         │ viewCount│         └──────────┘
└──────────┘         │ ...      │
     │ 1             └──────────┘
     │                    │ 1
     │ N                  │ N
     │              ┌──────────┐         ┌──────────┐
     └──────────────│ Comment  │         │   Tag    │
       author       │          │         │          │
                    │ id       │         │ id       │
                    │ content  │         │ name     │
                    └──────────┘         └──────────┘
                                              │ M
                                              │ N
                                         ┌──────────┐
                                         │  Post    │
                                         │ (PostTag │
                                         │ join)    │
                                         └──────────┘
```

학습 포인트가 골고루:
- **1:N (하나가 여러 개)** — User → Post (한 명이 여러 글), Post → Comment (한 글에 여러 댓글)
- **N:1** — Post → Category (여러 글이 한 카테고리)
- **M:N** — Post ↔ Tag (한 글에 여러 태그, 한 태그가 여러 글에)

---

## 2. `prisma/schema.prisma` (작성할 내용)

```prisma
// Prisma 7: provider 가 prisma-client (이전: prisma-client-js)
// 생성 결과는 src/generated/prisma 로 출력됨
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "sqlite"
}
// ※ DATABASE_URL 은 prisma.config.ts 에서 dotenv 로 주입

enum Role {
  USER
  ADMIN
}

model User {
  id        String    @id @default(cuid())
  email     String    @unique
  name      String
  password  String                          // bcrypt 해시
  role      Role      @default(USER)
  posts     Post[]
  comments  Comment[]
  createdAt DateTime  @default(now())
}

model Category {
  id    String  @id @default(cuid())
  name  String  @unique                     // "공지사항"
  slug  String  @unique                     // "notice"
  posts Post[]
}

model Post {
  id          String    @id @default(cuid())
  title       String
  content     String                        // 본문 (마크다운)
  viewCount   Int       @default(0)
  published   Boolean   @default(true)
  author      User      @relation(fields: [authorId], references: [id])
  authorId    String
  category    Category  @relation(fields: [categoryId], references: [id])
  categoryId  String
  comments    Comment[]
  tags        Tag[]                         // M:N (Prisma 가 자동으로 조인 테이블 만듦)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  @@index([categoryId])
  @@index([authorId])
  @@index([createdAt])
}

model Comment {
  id        String   @id @default(cuid())
  content   String
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  postId    String
  author    User     @relation(fields: [authorId], references: [id])
  authorId  String
  createdAt DateTime @default(now())

  @@index([postId])
}

model Tag {
  id    String @id @default(cuid())
  name  String @unique
  posts Post[]
}
```

---

## 3. 설계 의도 메모

| 결정 | 이유 |
|---|---|
| `id` 를 `cuid()` | UUID 보다 짧고 정렬 가능. Prisma 권장 |
| `Comment` 의 `onDelete: Cascade` | 글이 삭제되면 댓글도 같이 삭제 |
| `@@index` 추가 | 자주 조회되는 외래키 / 정렬 컬럼. SQLite 도 인덱스 효과 큼 |
| `Tag` 는 명시적 조인 테이블 안 만들고 Prisma 자동 M:N | 학습용으로는 자동 방식이 더 직관적. 실무에서 조인 테이블에 추가 컬럼 필요하면 명시적으로 바꿈 |
| `User.password` 는 그냥 String | bcrypt 해시 결과를 저장. 절대 평문 금지 |
| `Post.published` | 어드민에서 "임시저장" 기능 학습용 |

---

## 4. Auth.js 가 추가로 요구하는 테이블 (선택)

Credentials Provider 만 쓸 거면 위 모델로 충분. 만약 OAuth (Google 로그인 등) 까지 학습하고 싶으면 Auth.js 가 요구하는 `Account`, `Session`, `VerificationToken` 모델을 추가해야 함 — Prisma Adapter 문서의 표준 스키마를 그대로 복붙.

이번 실습은 **Credentials 만** 사용 → 추가 테이블 불필요, JWT 세션 전략 사용.

---

## 5. 마이그레이션 워크플로우

```
schema.prisma 편집
    ↓
npx prisma migrate dev --name <변경_요약>
    ↓
prisma/migrations/<타임스탬프>_<이름>/migration.sql 자동 생성
    ↓
SQLite 에 SQL 적용
    ↓
@prisma/client 자동 재생성
```

학습 포인트: 매 마이그레이션마다 `migration.sql` 파일을 한 번 열어볼 것. **Prisma 문법이 어떤 SQL 로 변환되는지** 보는 것이 ORM 학습의 핵심.

---

## 6. "잘못 만들었으면" 어떻게 되돌리나

- 개발 중 — `npx prisma migrate reset` (DB 통째로 날리고 시드부터 다시)
- 특정 변경만 되돌리기 — 스키마를 수정하고 새 마이그레이션 생성 (마이그레이션은 forward-only 가 원칙)
- 완전 초기화 — `dev.db` 파일 삭제 후 `migrate dev` 다시 실행
