import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

// Next.js 16: middleware → proxy 로 파일 컨벤션이 변경됨.
// Edge runtime 에서 동작 — auth.config.ts 만 import (prisma/bcrypt 안 들어감).

const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  // /admin 하위 모든 경로 보호. authorized 콜백에서 ADMIN 권한도 체크.
  matcher: ["/admin/:path*"],
};
