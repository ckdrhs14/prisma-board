import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-8 text-center">
      <h2 className="text-xl font-bold">페이지를 찾을 수 없습니다</h2>
      <p className="text-sm text-zinc-600">
        삭제되었거나 이동되었을 수 있습니다.
      </p>
      <Link href="/" className={buttonVariants({ variant: "outline" })}>
        게시판으로 돌아가기
      </Link>
    </div>
  );
}
