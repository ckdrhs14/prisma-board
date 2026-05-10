# API 명세

REST 컨벤션을 그대로 따름. Next.js App Router 의 Route Handler (`app/api/**/route.ts`) 사용.

---

## 1. 권한 표기

| 표기 | 의미 |
|---|---|
| 🌐 | 누구나 |
| 🔒 | 로그인 필요 |
| 👑 | ADMIN 권한 필요 |
| 🪪 | 본인 또는 ADMIN |

---

## 2. Posts

| Method | Path | 권한 | 설명 |
|---|---|---|---|
| GET | `/api/posts` | 🌐 | 목록 (쿼리: `page`, `limit`, `category`, `q`, `sort`) |
| GET | `/api/posts/:id` | 🌐 | 상세 (조회수 +1 은 별도 엔드포인트로 분리) |
| POST | `/api/posts` | 🔒 | 생성 |
| PATCH | `/api/posts/:id` | 🪪 | 수정 |
| DELETE | `/api/posts/:id` | 🪪 | 삭제 |
| POST | `/api/posts/:id/view` | 🌐 | 조회수 +1 (단순 increment) |

### 요청/응답 예시 — `POST /api/posts`
```json
// Request body
{
  "title": "첫 게시글",
  "content": "안녕하세요",
  "categoryId": "ckxxx...",
  "tags": ["nextjs", "prisma"]
}

// Response 201
{
  "id": "ckyyy...",
  "title": "첫 게시글",
  "createdAt": "2026-05-10T..."
}
```

---

## 3. Comments

| Method | Path | 권한 | 설명 |
|---|---|---|---|
| GET | `/api/posts/:postId/comments` | 🌐 | 특정 글의 댓글 목록 |
| POST | `/api/posts/:postId/comments` | 🔒 | 댓글 작성 |
| DELETE | `/api/comments/:id` | 🪪 | 댓글 삭제 |

---

## 4. Categories (어드민 전용)

| Method | Path | 권한 | 설명 |
|---|---|---|---|
| GET | `/api/categories` | 🌐 | 카테고리 목록 (게시판 사이드바에서 사용) |
| POST | `/api/categories` | 👑 | 생성 |
| PATCH | `/api/categories/:id` | 👑 | 수정 |
| DELETE | `/api/categories/:id` | 👑 | 삭제 (소속 글이 있으면 거절) |

---

## 5. Users (어드민 전용)

| Method | Path | 권한 | 설명 |
|---|---|---|---|
| GET | `/api/users` | 👑 | 유저 목록 |
| PATCH | `/api/users/:id` | 👑 | role 변경 |
| DELETE | `/api/users/:id` | 👑 | 유저 삭제 |

---

## 6. Auth

| Method | Path | 설명 |
|---|---|---|
| POST | `/api/auth/signin` | Auth.js 가 자동 제공 (Credentials) |
| POST | `/api/auth/signout` | Auth.js 자동 |
| GET | `/api/auth/session` | 현재 세션 조회 |

---

## 7. 공통 응답 포맷

성공:
```json
{ "data": <payload> }
```

목록:
```json
{
  "data": [...],
  "pagination": { "page": 1, "limit": 20, "total": 245, "totalPages": 13 }
}
```

에러:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "..." } }
```

---

## 8. Route Handler 작성 표준 패턴

```ts
// app/api/posts/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { postCreateSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  // 1) 인증
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
  }

  // 2) 입력 검증
  const body = await req.json();
  const parsed = postCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: parsed.error.message } },
      { status: 400 }
    );
  }

  // 3) DB 처리
  const post = await prisma.post.create({
    data: { ...parsed.data, authorId: session.user.id },
  });

  // 4) 응답
  return NextResponse.json({ data: post }, { status: 201 });
}
```

이 4단계 — **인증 → 검증 → DB → 응답** — 가 모든 쓰기 API 의 골격. 이걸 익히면 다른 모든 엔드포인트는 복붙 변형.

---

## 9. 학습 포인트

- 동일한 게시판 데이터를 어드민은 `PATCH /api/posts/:id` 로 수정하고, 게시판은 `GET /api/posts` 로 읽음 — **같은 DB를 다른 권한으로 다루는 흐름** 체득
- 6번 절의 4단계 패턴을 외우면 다른 어떤 API도 같은 형태로 짤 수 있음
- 페이지네이션은 `take`/`skip` 으로 — 오프셋 기반의 가장 단순한 방식부터
