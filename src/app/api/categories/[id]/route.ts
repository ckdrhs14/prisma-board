import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk, requireAdmin, validationError } from "@/lib/api";
import { categoryUpdateSchema } from "@/lib/validations";

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/categories/:id — ADMIN
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const parsed = categoryUpdateSchema.safeParse(await req.json());
  if (!parsed.success) return validationError(parsed.error);

  const updated = await prisma.category.update({ where: { id }, data: parsed.data });
  return jsonOk(updated);
}

// DELETE /api/categories/:id — ADMIN, 글이 있으면 거절
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const cat = await prisma.category.findUnique({
    where: { id },
    select: { _count: { select: { posts: true } } },
  });
  if (!cat) return jsonError("NOT_FOUND", "카테고리를 찾을 수 없습니다", 404);
  if (cat._count.posts > 0) {
    return jsonError(
      "HAS_POSTS",
      `이 카테고리에 ${cat._count.posts}개의 글이 있어 삭제할 수 없습니다`,
      409
    );
  }

  await prisma.category.delete({ where: { id } });
  return jsonOk({ id });
}
