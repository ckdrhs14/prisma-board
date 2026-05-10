"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-8 text-center">
      <h2 className="text-xl font-bold">문제가 발생했습니다</h2>
      <p className="text-sm text-zinc-600">{error.message || "알 수 없는 오류"}</p>
      {error.digest && (
        <p className="font-mono text-xs text-zinc-400">digest: {error.digest}</p>
      )}
      <Button onClick={reset} variant="outline">
        다시 시도
      </Button>
    </div>
  );
}
