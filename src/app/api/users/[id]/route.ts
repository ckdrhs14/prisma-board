import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk, requireAdmin, validationError } from "@/lib/api";
import { userUpdateSchema } from "@/lib/validations";

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/users/:id — ADMIN (role 변경)
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { id } = await params;

  // 자기 자신의 ADMIN 권한을 USER 로 강등하면 락아웃 위험 → 거절
  if (id === auth.session.user.id) {
    return jsonError("SELF_DEMOTION", "자기 자신의 권한은 변경할 수 없습니다", 400);
  }

  const parsed = userUpdateSchema.safeParse(await req.json());
  if (!parsed.success) return validationError(parsed.error);

  const updated = await prisma.user.update({
    where: { id },
    data: parsed.data,
    select: { id: true, email: true, name: true, role: true },
  });
  return jsonOk(updated);
}

// DELETE /api/users/:id — ADMIN
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { id } = await params;
  if (id === auth.session.user.id) {
    return jsonError("SELF_DELETE", "자기 자신은 삭제할 수 없습니다", 400);
  }

  // 작성한 글이 있으면 거절 — 게시판 무결성 보호
  const counts = await prisma.user.findUnique({
    where: { id },
    select: { _count: { select: { posts: true, comments: true } } },
  });
  if (!counts) return jsonError("NOT_FOUND", "유저를 찾을 수 없습니다", 404);
  if (counts._count.posts > 0 || counts._count.comments > 0) {
    return jsonError(
      "HAS_CONTENT",
      `작성한 글/댓글이 있어 삭제 불가 (글 ${counts._count.posts}, 댓글 ${counts._count.comments})`,
      409
    );
  }

  await prisma.user.delete({ where: { id } });
  return jsonOk({ id });
}
