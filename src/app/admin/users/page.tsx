import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UsersAdmin } from "./_users-admin";

export default async function AdminUsersPage() {
  const session = await auth();
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      _count: { select: { posts: true, comments: true } },
    },
  });

  return (
    <div className="p-8">
      <h1 className="mb-6 text-2xl font-bold">유저 관리</h1>
      <UsersAdmin users={users} currentUserId={session!.user.id} />
    </div>
  );
}
