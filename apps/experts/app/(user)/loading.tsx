import { Skeleton } from "@/components/ui/shadcn/skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading page" className="page-container">
      <div className="space-y-4">
        <Skeleton className="h-8 w-56 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-32 w-full rounded-panel" />
      <div className="grid gap-4 xl:grid-cols-2">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton key={index} className="h-48 rounded-panel" />
        ))}
      </div>
      <span className="sr-only">Loading, please wait.</span>
    </div>
  );
}
