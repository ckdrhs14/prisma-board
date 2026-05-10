import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk, requireUser, validationError } from "@/lib/api";

const commentSchema = z.object({
  content: z.string().trim().min(1, "내용을 입력하세요").max(1000),
});

type Ctx = { params: Promise<{ id: string }> };

// POST /api/posts/:id/comments — 로그인 사용자
export async function POST(req: NextRequest, { params }: Ctx) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { id: postId } = await params;
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true },
  });
  if (!post) return jsonError("NOT_FOUND", "게시글을 찾을 수 없습니다", 404);

  const parsed = commentSchema.safeParse(await req.json());
  if (!parsed.success) return validationError(parsed.error);

  const created = await prisma.comment.create({
    data: {
      content: parsed.data.content,
      postId,
      authorId: auth.session.user.id,
    },
    include: { author: { select: { id: true, name: true } } },
  });
  return jsonOk(created, 201);
}
