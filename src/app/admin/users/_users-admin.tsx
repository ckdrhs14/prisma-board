"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type User = {
  id: string;
  email: string;
  name: string;
  role: "USER" | "ADMIN";
  createdAt: Date;
  _count: { posts: number; comments: number };
};

export function UsersAdmin({
  users,
  currentUserId,
}: {
  users: User[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function changeRole(u: User, role: "USER" | "ADMIN") {
    if (role === u.role) return;
    startTransition(async () => {
      const res = await fetch(`/api/users/${u.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const j = await res.json();
      if (!res.ok) {
        toast.error(j.error?.message ?? "변경 실패");
        return;
      }
      toast.success(`${u.name} 의 권한을 ${role} 로 변경`);
      router.refresh();
    });
  }

  function remove(u: User) {
    if (!confirm(`"${u.name}" 을(를) 삭제하시겠습니까?`)) return;
    startTransition(async () => {
      const res = await fetch(`/api/users/${u.id}`, { method: "DELETE" });
      const j = await res.json();
      if (!res.ok) {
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
            <TableHead>이름</TableHead>
            <TableHead>이메일</TableHead>
            <TableHead className="text-right">글</TableHead>
            <TableHead className="text-right">댓글</TableHead>
            <TableHead>가입일</TableHead>
            <TableHead className="w-40">권한</TableHead>
            <TableHead className="w-20 text-right">삭제</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => {
            const isMe = u.id === currentUserId;
            return (
              <TableRow key={u.id}>
                <TableCell>
                  {u.name}
                  {isMe && (
                    <Badge variant="outline" className="ml-2">
                      나
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-zinc-600">{u.email}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {u._count.posts}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {u._count.comments}
                </TableCell>
                <TableCell className="text-xs text-zinc-500">
                  {new Date(u.createdAt).toLocaleDateString("ko-KR")}
                </TableCell>
                <TableCell>
                  <Select
                    value={u.role}
                    onValueChange={(v) => {
                      if (v) changeRole(u, v as "USER" | "ADMIN");
                    }}
                    disabled={isMe || pending}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USER">USER</SelectItem>
                      <SelectItem value="ADMIN">ADMIN</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(u)}
                    disabled={isMe || pending}
                    aria-label="삭제"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
