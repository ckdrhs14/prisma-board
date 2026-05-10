import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonOk, requireAdmin, validationError } from "@/lib/api";
import { categoryCreateSchema } from "@/lib/validations";

// GET /api/categories — 누구나 (게시판 사이드바용)
export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      _count: { select: { posts: true } },
    },
  });
  return jsonOk(categories);
}

// POST /api/categories — ADMIN
export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const parsed = categoryCreateSchema.safeParse(await req.json());
  if (!parsed.success) return validationError(parsed.error);

  const created = await prisma.category.create({ data: parsed.data });
  return jsonOk(created, 201);
}
