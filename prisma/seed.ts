import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const hash = (pw: string) => bcrypt.hashSync(pw, 10);
const pick = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

// 시드 자격증명 — 환경변수가 비어있으면 dev 기본값 사용.
// 실무에서는 staging/prod 환경에서 .env 또는 시크릿 매니저로 강한 값 주입.
const SEED_ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || "admin@example.com";
const SEED_ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "admin1234";
const SEED_USER_PASSWORD = process.env.SEED_USER_PASSWORD || "user1234";

async function main() {
  // 프로덕션에서 실수로 전체 데이터 wipe 사고 방지.
  // 정말로 실행해야 하면 ALLOW_SEED_IN_PROD=true 를 명시적으로 세트.
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_SEED_IN_PROD !== "true"
  ) {
    throw new Error(
      "❌ NODE_ENV=production 에서는 시드를 실행할 수 없습니다.\n" +
        "이 명령은 모든 데이터를 삭제한 뒤 재생성합니다.\n" +
        "정말 실행해야 하면 ALLOW_SEED_IN_PROD=true 로 덮어쓰세요."
    );
  }

  console.log("🌱 seeding...");
  if (
    SEED_ADMIN_PASSWORD === "admin1234" ||
    SEED_USER_PASSWORD === "user1234"
  ) {
    console.warn(
      "⚠ 기본 비밀번호 사용 중 — production 에서는 SEED_*_PASSWORD env 로 덮어쓰세요."
    );
  }

  // 1) 기존 데이터 초기화 (FK 의존 역순)
  await prisma.comment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // 2) Users — 비밀번호는 환경변수에서 (없으면 dev 기본값)
  const admin = await prisma.user.create({
    data: {
      email: SEED_ADMIN_EMAIL,
      name: "관리자",
      password: hash(SEED_ADMIN_PASSWORD),
      role: "ADMIN",
    },
  });
  const alice = await prisma.user.create({
    data: {
      email: "alice@example.com",
      name: "Alice",
      password: hash(SEED_USER_PASSWORD),
    },
  });
  const bob = await prisma.user.create({
    data: {
      email: "bob@example.com",
      name: "Bob",
      password: hash(SEED_USER_PASSWORD),
    },
  });
  const users = [admin, alice, bob];

  // 3) Categories
  const categoryDefs = [
    { name: "공지사항", slug: "notice" },
    { name: "자유게시판", slug: "free" },
    { name: "질문답변", slug: "qna" },
    { name: "후기", slug: "review" },
  ];
  const categories = await Promise.all(
    categoryDefs.map((c) => prisma.category.create({ data: c }))
  );

  // 4) Tags
  const tagNames = [
    "nextjs",
    "prisma",
    "typescript",
    "react",
    "sqlite",
    "tailwind",
  ];
  const tags = await Promise.all(
    tagNames.map((name) => prisma.tag.create({ data: { name } }))
  );

  // 5) Posts (20개)
  const postTitles = [
    "Prisma 7 어댑터 구조 정리",
    "Next.js 16 App Router 첫인상",
    "Tailwind v4 의 변경점 메모",
    "shadcn/ui 컴포넌트 설치 가이드",
    "SQLite 가 학습용으로 좋은 이유",
    "ORM 의 N+1 문제 한방에 이해하기",
    "TypeScript strict 모드 끈김없이 도입하기",
    "M:N 관계 자동 조인 테이블의 함정",
    "백엔드 입문자가 가장 헷갈리는 것 5가지",
    "react-hook-form + zod 조합이 표준이 된 이유",
    "Auth.js v5 마이그레이션 후기",
    "어드민 대시보드 디자인 레퍼런스 모음",
    "REST vs Server Actions 어디에 뭘 쓸까",
    "DB 인덱스 — 언제 걸고 언제 빼나",
    "쿼리 로깅 켜놓고 보면 알게 되는 것들",
    "비밀번호 저장은 진짜 bcrypt 만 쓰면 되나",
    "마이그레이션 forward-only 원칙",
    "폼 검증 — 클라이언트 vs 서버 어디서 할까",
    "관리자 페이지의 기본 권한 패턴",
    "[공지] 게시판 운영 정책 안내",
  ];

  const sampleContent = (title: string) =>
    `# ${title}\n\n실습용 더미 본문입니다. 실제 게시글이 아니며 시드 데이터로 자동 생성되었습니다.\n\n- 항목 A\n- 항목 B\n- 항목 C\n\n간단한 코드 블럭:\n\n\`\`\`ts\nconst x = 1;\n\`\`\`\n`;

  const posts = await Promise.all(
    postTitles.map((title, i) => {
      const author = pick(users);
      const category =
        i === postTitles.length - 1
          ? categories[0] // 마지막은 공지사항
          : pick(categories);
      const tagSubset = tags
        .slice()
        .sort(() => Math.random() - 0.5)
        .slice(0, randInt(1, 3));
      return prisma.post.create({
        data: {
          title,
          content: sampleContent(title),
          authorId: author.id,
          categoryId: category.id,
          published: i % 11 === 0 ? false : true, // 가끔 미공개
          viewCount: randInt(0, 250),
          tags: { connect: tagSubset.map((t) => ({ id: t.id })) },
        },
      });
    })
  );

  // 6) Comments (게시글당 0~5개 무작위)
  const commentBodies = [
    "잘 봤습니다 👍",
    "좋은 정보 감사합니다.",
    "이거 진짜 헷갈렸는데 도움됐어요.",
    "추가로 궁금한게 있는데, 이런 경우는 어떻게 처리하나요?",
    "코드 예시 더 보고싶네요.",
    "저도 같은 문제 겪었습니다.",
    "공유 감사합니다!",
    "북마크 했습니다.",
  ];

  let commentCount = 0;
  for (const post of posts) {
    const n = randInt(0, 5);
    for (let i = 0; i < n; i++) {
      await prisma.comment.create({
        data: {
          content: pick(commentBodies),
          postId: post.id,
          authorId: pick(users).id,
        },
      });
      commentCount++;
    }
  }

  // 7) 결과 요약
  const summary = {
    users: users.length,
    categories: categories.length,
    tags: tags.length,
    posts: posts.length,
    comments: commentCount,
  };
  console.log("✅ done", summary);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
