import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Eye, MessageSquare, Calendar } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Comments } from "./_comments";

// 매 요청마다 viewCount 증가시키기 위해 캐싱 비활성
export const dynamic = "force-dynamic";

export default async function PostDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  // 단일 트랜잭션 — 조회수 증가 + 데이터 조회를 atomic 하게
  const post = await prisma.post
    .update({
      where: { id },
      data: { viewCount: { increment: 1 } },
      include: {
        author: { select: { id: true, name: true } },
        category: { select: { name: true, slug: true } },
        tags: { select: { id: true, name: true } },
        comments: {
          orderBy: { createdAt: "asc" },
          include: { author: { select: { id: true, name: true } } },
        },
      },
    })
    .catch(() => null);

  if (!post) notFound();

  const isOwner = session?.user?.id === post.authorId;
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <article className="mx-auto max-w-3xl">
      <div className="mb-2">
        <Link
          href={`/?category=${post.category.slug}`}
          className="text-sm text-zinc-500 hover:underline"
        >
          {post.category.name}
        </Link>
      </div>

      <h1 className="mb-3 text-2xl font-bold">{post.title}</h1>

      <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-zinc-600">
        <span>{post.author.name}</span>
        <span className="flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" />
          {new Date(post.createdAt).toLocaleString("ko-KR")}
        </span>
        <span className="flex items-center gap-1">
          <Eye className="h-3.5 w-3.5" />
          {post.viewCount}
        </span>
        <span className="flex items-center gap-1">
          <MessageSquare className="h-3.5 w-3.5" />
          {post.comments.length}
        </span>
        {(isOwner || isAdmin) && (
          <Link href="/admin/posts" className="ml-auto text-blue-600 hover:underline">
            관리
          </Link>
        )}
      </div>

      <div className="prose prose-zinc max-w-none rounded-lg border bg-white p-6">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
      </div>

      {post.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1">
          {post.tags.map((t) => (
            <Badge key={t.id} variant="secondary">
              #{t.name}
            </Badge>
          ))}
        </div>
      )}

      <div className="mt-10">
        <h2 className="mb-3 text-lg font-bold">
          댓글 <span className="text-zinc-500">({post.comments.length})</span>
        </h2>
        <Comments
          postId={post.id}
          comments={post.comments}
          currentUserId={session?.user?.id ?? null}
          isAdmin={!!isAdmin}
          canComment={!!session?.user}
        />
      </div>
    </article>
  );
}
