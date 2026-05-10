import Link from "next/link";
import { Eye, Inbox, MessageSquare, PenSquare, Search } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

const PAGE_SIZE = 10;

export default async function BoardHome({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const categorySlug = sp.category?.trim() ?? "";
  const page = Math.max(1, Number(sp.page ?? 1));

  const session = await auth();

  const where = {
    published: true, // 비공개는 게시판에 노출 안 됨
    ...(q && { OR: [{ title: { contains: q } }, { content: { contains: q } }] }),
    ...(categorySlug && { category: { slug: categorySlug } }),
  };

  const [categories, posts, total] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        _count: { select: { posts: { where: { published: true } } } },
      },
    }),
    prisma.post.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
      select: {
        id: true,
        title: true,
        content: true,
        viewCount: true,
        createdAt: true,
        author: { select: { name: true } },
        category: { select: { name: true, slug: true } },
        tags: { select: { id: true, name: true } },
        _count: { select: { comments: true } },
      },
    }),
    prisma.post.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="grid gap-6 md:grid-cols-[200px_1fr]">
      {/* Sidebar */}
      <aside className="space-y-1 text-sm">
        <h2 className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-zinc-500">
          카테고리
        </h2>
        <CategoryLink
          href="/"
          label="전체"
          count={categories.reduce((s, c) => s + c._count.posts, 0)}
          active={!categorySlug}
        />
        {categories.map((c) => (
          <CategoryLink
            key={c.id}
            href={`/?category=${c.slug}`}
            label={c.name}
            count={c._count.posts}
            active={categorySlug === c.slug}
          />
        ))}
      </aside>

      {/* Main */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-2">
          <SearchForm initialQ={q} />
          {session?.user ? (
            <Link href="/posts/new" className={buttonVariants()}>
              <PenSquare className="mr-1 h-4 w-4" />
              글쓰기
            </Link>
          ) : null}
        </div>

        <div className="divide-y rounded-md border bg-white">
          {posts.length === 0 && (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <Inbox className="h-12 w-12 text-zinc-300" strokeWidth={1.5} />
              <p className="text-sm text-zinc-500">
                {q
                  ? `"${q}" 검색 결과가 없습니다`
                  : categorySlug
                  ? "이 카테고리에 게시글이 없습니다"
                  : "아직 작성된 게시글이 없습니다"}
              </p>
              {!q && session?.user && (
                <Link
                  href="/posts/new"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  <PenSquare className="mr-1 h-4 w-4" />
                  첫 글 작성하기
                </Link>
              )}
            </div>
          )}
          {posts.map((p) => (
            <article key={p.id} className="p-4 hover:bg-zinc-50">
              <Link href={`/posts/${p.id}`} className="block">
                <div className="mb-1 flex items-center gap-2 text-xs text-zinc-500">
                  <Badge variant="outline" className="font-normal">
                    {p.category.name}
                  </Badge>
                  <span>·</span>
                  <span>{p.author.name}</span>
                  <span>·</span>
                  <span>{relativeTime(p.createdAt)}</span>
                </div>
                <h3 className="line-clamp-1 text-base font-semibold">
                  {p.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-zinc-600">
                  {previewText(p.content)}
                </p>
                <div className="mt-2 flex items-center gap-3 text-xs text-zinc-500">
                  <span className="flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" />
                    {p.viewCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare className="h-3.5 w-3.5" />
                    {p._count.comments}
                  </span>
                  {p.tags.length > 0 && (
                    <span className="flex gap-1">
                      {p.tags.map((t) => (
                        <span key={t.id}>#{t.name}</span>
                      ))}
                    </span>
                  )}
                </div>
              </Link>
            </article>
          ))}
        </div>

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between text-sm text-zinc-600">
          <p>
            총 {total}건 · {page} / {totalPages}
          </p>
          <div className="flex gap-1">
            <PageLink
              page={page - 1}
              disabled={page <= 1}
              q={q}
              category={categorySlug}
            >
              이전
            </PageLink>
            <PageLink
              page={page + 1}
              disabled={page >= totalPages}
              q={q}
              category={categorySlug}
            >
              다음
            </PageLink>
          </div>
        </div>
      </section>
    </div>
  );
}

function CategoryLink({
  href,
  label,
  count,
  active,
}: {
  href: string;
  label: string;
  count: number;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center justify-between rounded-md px-3 py-2 ${
        active ? "bg-zinc-100 font-medium" : "hover:bg-zinc-50"
      }`}
    >
      <span>{label}</span>
      <span className="text-xs text-zinc-500">{count}</span>
    </Link>
  );
}

function SearchForm({ initialQ }: { initialQ: string }) {
  return (
    <form action="/" className="relative max-w-md flex-1">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
      <input
        name="q"
        defaultValue={initialQ}
        placeholder="제목/내용 검색"
        className="h-9 w-full rounded-md border bg-white pl-9 pr-3 text-sm outline-none focus:border-zinc-500"
      />
    </form>
  );
}

function PageLink({
  page,
  disabled,
  q,
  category,
  children,
}: {
  page: number;
  disabled: boolean;
  q: string;
  category: string;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <span className="rounded-md border px-3 py-1 text-zinc-400">
        {children}
      </span>
    );
  }
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return (
    <Link
      href={qs ? `/?${qs}` : "/"}
      className="rounded-md border px-3 py-1 hover:bg-zinc-100"
    >
      {children}
    </Link>
  );
}

function previewText(content: string) {
  return content.replace(/[#*`>\-]/g, "").replace(/\s+/g, " ").slice(0, 200);
}

function relativeTime(date: Date) {
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "방금";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}분 전`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}시간 전`;
  if (diffSec < 86400 * 7) return `${Math.floor(diffSec / 86400)}일 전`;
  return date.toLocaleDateString("ko-KR");
}
