"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Comment = {
  id: string;
  content: string;
  createdAt: Date;
  author: { id: string; name: string };
  post: { id: string; title: string };
};

export function CommentsAdmin({ comments }: { comments: Comment[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function remove(c: Comment) {
    if (!confirm(`"${c.content.slice(0, 30)}..." 삭제하시겠습니까?`)) return;
    startTransition(async () => {
      const res = await fetch(`/api/comments/${c.id}`, { method: "DELETE" });
      if (!res.ok) {
        const j = await res.json();
        toast.error(j.error?.message ?? "삭제 실패");
        return;
      }
      toast.success("삭제되었습니다");
      router.refresh();
    });
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-1/2">내용</TableHead>
            <TableHead>작성자</TableHead>
            <TableHead>원글</TableHead>
            <TableHead>작성시각</TableHead>
            <TableHead className="w-20 text-right">삭제</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {comments.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="py-8 text-center text-zinc-500">
                댓글이 없습니다
              </TableCell>
            </TableRow>
          )}
          {comments.map((c) => (
            <TableRow key={c.id}>
              <TableCell className="max-w-md truncate">{c.content}</TableCell>
              <TableCell className="text-zinc-600">{c.author.name}</TableCell>
              <TableCell className="max-w-xs truncate text-zinc-600">
                {c.post.title}
              </TableCell>
              <TableCell className="text-xs text-zinc-500">
                {new Date(c.createdAt).toLocaleString("ko-KR")}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(c)}
                  disabled={pending}
                  aria-label="삭제"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
