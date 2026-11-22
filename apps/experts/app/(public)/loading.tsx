import { Skeleton } from "@/components/ui/shadcn/skeleton";

export default function PublicLoading() {
  return <div className="page-container" role="status" aria-label="Loading opportunities"><Skeleton className="h-10 w-3/4 max-w-md" /><Skeleton className="h-24 w-full" /><div className="grid gap-4 md:grid-cols-3">{[1, 2, 3].map((key) => <Skeleton key={key} className="h-64" />)}</div><span className="sr-only">Loading opportunities…</span></div>;
}
