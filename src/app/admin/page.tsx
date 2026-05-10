import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FileText, MessageSquare, Users, Eye } from "lucide-react";

export default async function AdminDashboard() {
  const [postCount, commentCount, userCount, totalViews, recentPosts] =
    await Promise.all([
      prisma.post.count(),
      prisma.comment.count(),
      prisma.user.count(),
      prisma.post.aggregate({ _sum: { viewCount: true } }),
      prisma.post.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          published: true,
          viewCount: true,
          createdAt: true,
          author: { select: { name: true } },
          category: { select: { name: true } },
          _count: { select: { comments: true } },
        },
      }),
    ]);

  const stats = [
    { label: "게시글", value: postCount, icon: FileText },
    { label: "댓글", value: commentCount, icon: MessageSquare },
    { label: "유저", value: userCount, icon: Users },
    { label: "총 조회수", value: totalViews._sum.viewCount ?? 0, icon: Eye },
  ];

  return (
    <div className="p-8">
      <h1 className="mb-6 text-2xl font-bold">대시보드</h1>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-zinc-500">
                {label}
              </CardTitle>
              <Icon className="h-4 w-4 text-zinc-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{value.toLocaleString()}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">최근 게시글</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>제목</TableHead>
                <TableHead>카테고리</TableHead>
                <TableHead>작성자</TableHead>
                <TableHead className="text-right">조회</TableHead>
                <TableHead className="text-right">댓글</TableHead>
                <TableHead>상태</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentPosts.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <Link
                      href={`/admin/posts?edit=${p.id}`}
                      className="hover:underline"
                    >
                      {p.title}
                    </Link>
                  </TableCell>
                  <TableCell className="text-zinc-600">
                    {p.category.name}
                  </TableCell>
                  <TableCell className="text-zinc-600">
                    {p.author.name}
                  </TableCell>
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
