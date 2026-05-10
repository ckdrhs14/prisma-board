import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  FolderTree,
  Users,
  LogOut,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { Toaster } from "@/components/ui/sonner";
import { logoutAction } from "./_actions";
import { MobileNav } from "./_mobile-nav";

const NAV = [
  { href: "/admin", label: "대시보드", icon: LayoutDashboard },
  { href: "/admin/posts", label: "게시글", icon: FileText },
  { href: "/admin/comments", label: "댓글", icon: MessageSquare },
  { href: "/admin/categories", label: "카테고리", icon: FolderTree },
  { href: "/admin/users", label: "유저", icon: Users },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 flex-col border-r bg-zinc-50 md:flex">
        <div className="border-b px-6 py-5">
          <Link href="/admin" className="text-lg font-bold">
            🛠 어드민
          </Link>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-zinc-200"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t p-3 text-sm">
          <div className="mb-2 px-3">
            <p className="font-medium">{session.user.name}</p>
            <p className="text-xs text-zinc-500">{session.user.email}</p>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-zinc-200"
            >
              <LogOut className="h-4 w-4" />
              로그아웃
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile top bar */}
      <MobileNav
        userName={session.user.name ?? ""}
        userEmail={session.user.email ?? ""}
      />

      <main className="flex-1 overflow-x-auto bg-white">{children}</main>
      <Toaster />
    </div>
  );
}
