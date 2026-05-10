import { prisma } from "@/lib/prisma";
import { jsonOk, requireAdmin } from "@/lib/api";

// GET /api/users — ADMIN
export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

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
  return jsonOk(users);
}
