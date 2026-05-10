import { prisma } from "@/lib/prisma";
import { CategoriesAdmin } from "./_categories-admin";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      _count: { select: { posts: true } },
    },
  });

  return (
    <div className="p-8">
      <h1 className="mb-6 text-2xl font-bold">카테고리 관리</h1>
      <CategoriesAdmin categories={categories} />
    </div>
  );
}
