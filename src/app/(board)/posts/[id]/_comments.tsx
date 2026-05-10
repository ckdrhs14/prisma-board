"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Comment = {
  id: string;
  content: string;
  createdAt: Date;
  authorId: string;
  author: { id: string; name: string };
};

export function Comments({
  postId,
  comments,
  currentUserId,
  isAdmin,
  canComment,
}: {
  postId: string;
  comments: Comment[];
  currentUserId: string | null;
  isAdmin: boolean;
  canComment: boolean;
}) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    startTransition(async () => {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const j = await res.json();
      if (!res.ok) {
        toast.error(j.error?.message ?? "댓글 작성 실패");
        return;
      }
      setContent("");
      router.refresh();
    });
  }

  function remove(c: Comment) {
    if (!confirm("댓글을 삭제하시겠습니까?")) return;
    startTransition(async () => {
      const res = await fetch(`/api/comments/${c.id}`, { method: "DELETE" });
      if (!res.ok) {
        const j = await res.json();
        toast.error(j.error?.message ?? "삭제 실패");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      {comments.length === 0 && (
        <p className="rounded-md border border-dashed p-6 text-center text-sm text-zinc-500">
          아직 댓글이 없습니다
        </p>
      )}
      {comments.map((c) => {
        const canDelete = isAdmin || c.authorId === currentUserId;
        return (
          <div key={c.id} className="rounded-md border bg-white p-3">
            <div className="mb-1 flex items-center justify-between text-xs text-zinc-500">
              <span className="font-medium text-zinc-700">{c.author.name}</span>
              <div className="flex items-center gap-2">
                <span>{new Date(c.createdAt).toLocaleString("ko-KR")}</span>
                {canDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(c)}
                    disabled={pending}
                    aria-label="삭제"
                    className="h-7 w-7 p-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
            <p className="whitespace-pre-wrap text-sm">{c.content}</p>
          </div>
        );
      })}

      {canComment ? (
        <form onSubmit={submit} className="space-y-2 pt-2">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="댓글을 입력하세요"
            rows={3}
            disabled={pending}
          />
          <div className="flex justify-end">
            <Button type="submit" disabled={pending || !content.trim()}>
              {pending ? "작성 중..." : "댓글 작성"}
            </Button>
          </div>
        </form>
      ) : (
        <p className="rounded-md border border-dashed p-3 text-center text-sm text-zinc-500">
          댓글을 작성하려면{" "}
          <Link href="/login" className="font-medium text-blue-600 hover:underline">
            로그인
          </Link>
          하세요
        </p>
      )}
    </div>
  );
}
