"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Pencil, Plus, Trash2, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Post = {
  id: string;
  title: string;
  content: string;
  published: boolean;
  viewCount: number;
  categoryId: string;
  createdAt: Date;
  author: { id: string; name: string };
  category: { id: string; name: string };
  tags: { id: string; name: string }[];
  _count: { comments: number };
};
type Option = { id: string; name: string };

type FormState = {
  title: string;
  content: string;
  categoryId: string;
  published: boolean;
  tagIds: string[];
};

const empty: FormState = {
  title: "",
  content: "",
  categoryId: "",
  published: true,
  tagIds: [],
};

export function PostsAdmin({
  posts,
  categories,
  tags,
  q,
  page,
  limit,
  total,
}: {
  posts: Post[];
  categories: Option[];
  tags: Option[];
  q: string;
  page: number;
  limit: number;
  total: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 다이얼로그 상태
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [saving, startSaving] = useTransition();

  // 검색
  const [searchValue, setSearchValue] = useState(q);

  // editing 변경 시 폼 초기화
  useEffect(() => {
    if (editing) {
      setForm({
        title: editing.title,
        content: editing.content,
        categoryId: editing.categoryId,
        published: editing.published,
        tagIds: editing.tags.map((t) => t.id),
      });
    } else {
      setForm({ ...empty, categoryId: categories[0]?.id ?? "" });
    }
  }, [editing, categories]);

  function openNew() {
    setEditing(null);
    setDialogOpen(true);
  }
  function openEdit(p: Post) {
    setEditing(p);
    setDialogOpen(true);
  }

  function toggleTag(id: string) {
    setForm((f) => ({
      ...f,
      tagIds: f.tagIds.includes(id)
        ? f.tagIds.filter((t) => t !== id)
        : [...f.tagIds, id],
    }));
  }

  function submit() {
    startSaving(async () => {
      const url = editing ? `/api/posts/${editing.id}` : "/api/posts";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error?.message ?? "저장 실패");
        return;
      }
      toast.success(editing ? "수정되었습니다" : "등록되었습니다");
      setDialogOpen(false);
      router.refresh();
    });
  }

  function remove(p: Post) {
    if (!confirm(`"${p.title}" 을(를) 삭제하시겠습니까?`)) return;
    startSaving(async () => {
      const res = await fetch(`/api/posts/${p.id}`, { method: "DELETE" });
      if (!res.ok) {
        const j = await res.json();
        toast.error(j.error?.message ?? "삭제 실패");
        return;
      }
      toast.success("삭제되었습니다");
      router.refresh();
    });
  }

  function applySearch() {
    const params = new URLSearchParams(searchParams);
    if (searchValue) params.set("q", searchValue);
    else params.delete("q");
    params.delete("page");
    router.replace(`/admin/posts?${params.toString()}`);
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <>
      {/* Toolbar */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applySearch();
          }}
          className="flex flex-1 items-center gap-2"
        >
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="제목/본문 검색"
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="outline">
            검색
          </Button>
        </form>
        <Button onClick={openNew}>
          <Plus className="mr-1 h-4 w-4" />새 글
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>제목</TableHead>
              <TableHead>카테고리</TableHead>
              <TableHead>작성자</TableHead>
              <TableHead className="text-right">조회</TableHead>
              <TableHead className="text-right">댓글</TableHead>
              <TableHead>상태</TableHead>
              <TableHead className="w-32 text-right">액션</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-zinc-500">
                  결과가 없습니다
                </TableCell>
              </TableRow>
            )}
            {posts.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="max-w-md truncate">{p.title}</TableCell>
                <TableCell className="text-zinc-600">{p.category.name}</TableCell>
                <TableCell className="text-zinc-600">{p.author.name}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {p.viewCount}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {p._count.comments}
                </TableCell>
                <TableCell>
                  {p.published ? (
                    <Badge variant="secondary">공개</Badge>
                  ) : (
                    <Badge variant="outline">비공개</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(p)}
                    aria-label="수정"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(p)}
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

      {/* Pagination */}
      <div className="mt-4 flex items-center justify-between text-sm text-zinc-600">
        <p>
          총 {total}건 · {page} / {totalPages} 페이지
        </p>
        <div className="flex gap-1">
          <PageLink page={page - 1} disabled={page <= 1} q={q}>
            이전
          </PageLink>
          <PageLink page={page + 1} disabled={page >= totalPages} q={q}>
            다음
          </PageLink>
        </div>
      </div>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "글 수정" : "새 글"}</DialogTitle>
            <DialogDescription>
              제목, 본문(마크다운), 카테고리, 태그를 입력하세요.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">제목</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">본문 (마크다운)</Label>
              <Textarea
                id="content"
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={8}
                className="font-mono text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>카테고리</Label>
                <Select
                  value={form.categoryId}
                  onValueChange={(v) =>
                    setForm({ ...form, categoryId: (v as string | null) ?? "" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>공개 여부</Label>
                <Select
                  value={form.published ? "true" : "false"}
                  onValueChange={(v) =>
                    setForm({ ...form, published: v === "true" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">공개</SelectItem>
                    <SelectItem value="false">비공개</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>태그</Label>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => {
                  const on = form.tagIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTag(t.id)}
                      className={`rounded-full border px-3 py-1 text-xs ${
                        on
                          ? "border-zinc-900 bg-zinc-900 text-white"
                          : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100"
                      }`}
                    >
                      #{t.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              취소
            </Button>
            <Button onClick={submit} disabled={saving}>
              {saving ? "저장 중..." : editing ? "수정" : "등록"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function PageLink({
  page,
  disabled,
  q,
  children,
}: {
  page: number;
  disabled: boolean;
  q: string;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <span className="rounded-md border px-3 py-1 text-zinc-400">{children}</span>
    );
  }
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  params.set("page", String(page));
  return (
    <Link
      href={`/admin/posts?${params.toString()}`}
      className="rounded-md border px-3 py-1 hover:bg-zinc-100"
    >
      {children}
    </Link>
  );
}
