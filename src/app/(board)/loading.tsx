import { Skeleton } from "@/components/ui/skeleton";

export default function BoardLoading() {
  return (
    <div className="grid gap-6 md:grid-cols-[200px_1fr]">
      <aside className="space-y-2">
        <Skeleton className="h-4 w-16" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </aside>
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Skeleton className="h-9 max-w-md flex-1" />
          <Skeleton className="h-9 w-20" />
        </div>
        <div className="divide-y rounded-md border bg-white">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-2 p-4">
              <Skeleton className="h-3 w-48" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
