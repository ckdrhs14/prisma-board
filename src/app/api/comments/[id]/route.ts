import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk, requireUser } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

// DELETE /api/comments/:id — 작성자 본인 또는 ADMIN
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const existing = await prisma.comment.findUnique({
    where: { id },
    select: { authorId: true },
  });
  if (!existing) return jsonError("NOT_FOUND", "댓글을 찾을 수 없습니다", 404);

  const isOwner = existing.authorId === auth.session.user.id;
  const isAdmin = auth.session.user.role === "ADMIN";
  if (!isOwner && !isAdmin) {
    return jsonError("FORBIDDEN", "삭제 권한이 없습니다", 403);
  }

  await prisma.comment.delete({ where: { id } });
  return jsonOk({ id });
}
