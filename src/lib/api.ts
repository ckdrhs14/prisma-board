import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import type { ZodError } from "zod";

// Route Handler 표준 4단계 (인증 → 검증 → DB → 응답) 의 1, 2, 4 번을 묶은 헬퍼.
// docs/04-api-spec.md 참고.

export async function requireUser() {
  const session = await auth();
  if (!session?.user) {
    return {
      error: jsonError("UNAUTHORIZED", "로그인이 필요합니다", 401),
    } as const;
  }
  return { session } as const;
}

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    return {
      error: jsonError("UNAUTHORIZED", "로그인이 필요합니다", 401),
    } as const;
  }
  if (session.user.role !== "ADMIN") {
    return {
      error: jsonError("FORBIDDEN", "관리자 권한이 필요합니다", 403),
    } as const;
  }
  return { session } as const;
}

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function jsonError(code: string, message: string, status = 400) {
  return NextResponse.json({ error: { code, message } }, { status });
}

export function validationError(error: ZodError) {
  // 첫 번째 이슈의 한글 메시지를 message 로 — 토스트에 그대로 노출
  const firstIssue = error.issues[0];
  const path = firstIssue?.path?.join(".");
  const message = firstIssue?.message ?? "입력값이 올바르지 않습니다";
  return NextResponse.json(
    {
      error: {
        code: "VALIDATION_ERROR",
        message: path ? `${path}: ${message}` : message,
        issues: error.issues,
      },
    },
    { status: 400 }
  );
}
