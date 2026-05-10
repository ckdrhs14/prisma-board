import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonOk, requireUser, validationError } from "@/lib/api";
import { postCreateSchema } from "@/lib/validations";

// GET /api/posts — 목록 (페이지네이션/검색/카테고리 필터)
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit") ?? 20)));
  const q = url.searchParams.get("q")?.trim();
  const categorySlug = url.searchParams.get("category")?.trim();

  const where = {
    ...(q && {
      OR: [{ title: { contains: q } }, { content: { contains: q } }],
    }),
    ...(categorySlug && { category: { slug: categorySlug } }),
  };

  const [items, total] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: (page - 1) * limit,
      select: {
        id: true,
        title: true,
        published: true,
        viewCount: true,
        createdAt: true,
        author: { select: { id: true, name: true } },
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { comments: true } },
      },
    }),
    prisma.post.count({ where }),
  ]);

  return jsonOk({
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

// POST /api/posts — 생성 (로그인 필요)
export async function POST(req: NextRequest) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const parsed = postCreateSchema.safeParse(await req.json());
  if (!parsed.success) return validationError(parsed.error);

  const { title, content, categoryId, published, tagIds } = parsed.data;

  const post = await prisma.post.create({
    data: {
      title,
      content,
      categoryId,
      published,
      authorId: auth.session.user.id,
      tags: { connect: tagIds.map((id) => ({ id })) },
    },
    select: { id: true, title: true, createdAt: true },
  });

  return jsonOk(post, 201);
}
