import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NewPostForm } from "./_form";

export default async function NewPostPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/posts/new");

  const [categories, tags] = await Promise.all([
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
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold">새 글 작성</h1>
      <NewPostForm categories={categories} tags={tags} />
    </div>
  );
}
