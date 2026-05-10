import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import { Button, buttonVariants } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { LayoutDashboard } from "lucide-react";

// (board) route group: URL 에는 영향 없음, 게시판 전용 헤더만 추가.

export default async function BoardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4">
          <Link href="/" className="text-lg font-bold">
            📋 게시판
          </Link>

          <div className="flex items-center gap-2">
            {session?.user ? (
              <>
                <span className="hidden text-sm text-zinc-600 sm:inline">
                  {session.user.name}
                </span>
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    <LayoutDashboard className="mr-1 h-4 w-4" />
                    어드민
                  </Link>
                )}
                <form
                  action={async () => {
                    "use server";
                    await signOut({ redirectTo: "/" });
                  }}
                >
                  <Button type="submit" size="sm" variant="ghost">
                    로그아웃
                  </Button>
                </form>
              </>
            ) : (
              <Link
                href="/login"
                className={buttonVariants({ size: "sm" })}
              >
                로그인
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {children}
      </main>
      <Toaster />
    </div>
  );
}
