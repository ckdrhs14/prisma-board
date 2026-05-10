"use client";

import Link from "next/link";
import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  FolderTree,
  Users,
  LogOut,
  Menu,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { logoutAction } from "./_actions";

const NAV = [
  { href: "/admin", label: "대시보드", icon: LayoutDashboard },
  { href: "/admin/posts", label: "게시글", icon: FileText },
  { href: "/admin/comments", label: "댓글", icon: MessageSquare },
  { href: "/admin/categories", label: "카테고리", icon: FolderTree },
  { href: "/admin/users", label: "유저", icon: Users },
];

export function MobileNav({
  userName,
  userEmail,
}: {
  userName: string;
  userEmail: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="flex items-center justify-between border-b bg-white px-3 py-2 md:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          className="rounded-md p-2 hover:bg-zinc-100"
          aria-label="메뉴 열기"
        >
          <Menu className="h-5 w-5" />
        </SheetTrigger>
        <SheetContent side="left" className="w-64">
          <SheetHeader>
            <SheetTitle>🛠 어드민</SheetTitle>
          </SheetHeader>
          <nav className="mt-4 space-y-1 px-2">
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-zinc-100"
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-6 border-t px-2 pt-3">
            <div className="mb-2 px-3 text-sm">
              <p className="font-medium">{userName}</p>
              <p className="text-xs text-zinc-500">{userEmail}</p>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-zinc-100"
              >
                <LogOut className="h-4 w-4" />
                로그아웃
              </button>
            </form>
          </div>
        </SheetContent>
      </Sheet>
      <Link href="/admin" className="font-bold">
        🛠 어드민
      </Link>
      <span className="w-9" />
    </header>
  );
}
