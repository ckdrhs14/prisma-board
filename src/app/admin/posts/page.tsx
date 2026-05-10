import { prisma } from "@/lib/prisma";
import { PostsAdmin } from "./_posts-admin";

export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const page = Math.max(1, Number(sp.page ?? 1));
  const limit = 10;

  const where = q
    ? { OR: [{ title: { contains: q } }, { content: { contains: q } }] }
    : {};

  const [posts, total, categories, tags] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: (page - 1) * limit,
      select: {
        id: true,
        title: true,
        content: true,
        published: true,
        viewCount: true,
        categoryId: true,
        createdAt: true,
        author: { select: { id: true, name: true } },
        category: { select: { id: true, name: true } },
        tags: { select: { id: true, name: true } },
        _count: { select: { comments: true } },
      },
    }),
    prisma.post.count({ where }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.tag.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="p-8">
      <h1 className="mb-6 text-2xl font-bold">게시글 관리</h1>
      <PostsAdmin
        posts={posts}
        categories={categories}
        tags={tags}
        q={q}
        page={page}
        limit={limit}
        total={total}
      />
    </div>
  );
}
