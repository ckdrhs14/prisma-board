import { prisma } from "@/lib/prisma";
import { CommentsAdmin } from "./_comments-admin";

export default async function AdminCommentsPage() {
  const comments = await prisma.comment.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      content: true,
      createdAt: true,
      author: { select: { id: true, name: true } },
      post: { select: { id: true, title: true } },
    },
  });

  return (
    <div className="p-8">
      <h1 className="mb-6 text-2xl font-bold">댓글 관리</h1>
      <p className="mb-4 text-sm text-zinc-500">최근 50건</p>
      <CommentsAdmin comments={comments} />
    </div>
  );
}
