import { z } from "zod";

// 폼 검증 + API 입력 검증을 같은 스키마로 공유 — 풀스택 TS 의 큰 장점

export const postCreateSchema = z.object({
  title: z.string().trim().min(1, "제목을 입력하세요").max(200),
  content: z.string().trim().min(1, "본문을 입력하세요"),
  categoryId: z.string().min(1, "카테고리를 선택하세요"),
  published: z.boolean().optional().default(true),
  tagIds: z.array(z.string()).optional().default([]),
});
export type PostCreateInput = z.infer<typeof postCreateSchema>;

export const postUpdateSchema = postCreateSchema.partial();
export type PostUpdateInput = z.infer<typeof postUpdateSchema>;

export const categoryCreateSchema = z.object({
  name: z.string().trim().min(1).max(50),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .regex(/^[a-z0-9-]+$/, "소문자 영숫자와 하이픈만 가능"),
});
export type CategoryCreateInput = z.infer<typeof categoryCreateSchema>;

export const categoryUpdateSchema = categoryCreateSchema.partial();
export type CategoryUpdateInput = z.infer<typeof categoryUpdateSchema>;

export const userUpdateSchema = z.object({
  role: z.enum(["USER", "ADMIN"]),
});
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
