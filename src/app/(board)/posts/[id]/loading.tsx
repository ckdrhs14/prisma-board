import { Skeleton } from "@/components/ui/skeleton";

export default function PostDetailLoading() {
  return (
    <article className="mx-auto max-w-3xl space-y-3">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-3/4" />
      <Skeleton className="h-4 w-64" />
      <div className="space-y-2 rounded-lg border bg-white p-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-4 w-full" />
        ))}
        <Skeleton className="h-4 w-2/3" />
      </div>
    </article>
  );
}
