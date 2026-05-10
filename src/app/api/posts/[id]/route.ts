import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  jsonError,
  jsonOk,
  requireUser,
  validationError,
} from "@/lib/api";
import { postUpdateSchema } from "@/lib/validations";

type Ctx = { params: Promise<{ id: string }> };

// GET /api/posts/:id — 상세
export async function GET(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true } },
      category: { select: { id: true, name: true, slug: true } },
      tags: { select: { id: true, name: true } },
    },
  });
  if (!post) return jsonError("NOT_FOUND", "게시글을 찾을 수 없습니다", 404);
  return jsonOk(post);
}

// PATCH /api/posts/:id — 수정 (작성자 본인 또는 ADMIN)
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const existing = await prisma.post.findUnique({
    where: { id },
    select: { authorId: true },
  });
  if (!existing) return jsonError("NOT_FOUND", "게시글을 찾을 수 없습니다", 404);

  const isOwner = existing.authorId === auth.session.user.id;
  const isAdmin = auth.session.user.role === "ADMIN";
  if (!isOwner && !isAdmin) {
    return jsonError("FORBIDDEN", "수정 권한이 없습니다", 403);
  }

  const parsed = postUpdateSchema.safeParse(await req.json());
  if (!parsed.success) return validationError(parsed.error);

  const { tagIds, ...rest } = parsed.data;

  const updated = await prisma.post.update({
    where: { id },
    data: {
      ...rest,
      ...(tagIds !== undefined && {
        tags: { set: tagIds.map((tid) => ({ id: tid })) }, // M:N 전체 교체
      }),
    },
    select: { id: true, title: true, updatedAt: true },
  });

  return jsonOk(updated);
}

// DELETE /api/posts/:id — 삭제 (작성자 본인 또는 ADMIN)
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const existing = await prisma.post.findUnique({
    where: { id },
    select: { authorId: true },
  });
  if (!existing) return jsonError("NOT_FOUND", "게시글을 찾을 수 없습니다", 404);

  const isOwner = existing.authorId === auth.session.user.id;
  const isAdmin = auth.session.user.role === "ADMIN";
  if (!isOwner && !isAdmin) {
    return jsonError("FORBIDDEN", "삭제 권한이 없습니다", 403);
  }

  await prisma.post.delete({ where: { id } });
  return jsonOk({ id });
}
