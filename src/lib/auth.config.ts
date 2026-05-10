import type { NextAuthConfig } from "next-auth";

// Edge-safe 공유 설정 — middleware 에서 import 됨.
// prisma / bcryptjs 같은 native 모듈은 여기 들어가면 안 됨 (Edge runtime 호환성).
// 실제 Credentials provider 의 authorize 콜백은 auth.ts 에 둠.

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [], // 실제 provider 는 auth.ts 에서 주입
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnAdmin = nextUrl.pathname.startsWith("/admin");
      if (isOnAdmin) {
        if (!isLoggedIn) return false; // → signIn 페이지로 리다이렉트
        if ((auth?.user as { role?: string })?.role !== "ADMIN") return false;
        return true;
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        (session.user as { role?: string }).role = token.role as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
