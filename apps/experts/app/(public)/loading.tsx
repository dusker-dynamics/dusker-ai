import { Skeleton } from "@/components/ui/shadcn/skeleton";

export default function PublicLoading() {
  return <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-8 sm:py-16" role="status" aria-label="Loading opportunities"><Skeleton className="h-12 w-3/4 max-w-md" /><Skeleton className="h-24 w-full" /><div className="grid gap-4 md:grid-cols-2">{[1, 2].map((key) => <Skeleton key={key} className="h-48" />)}</div><span className="sr-only">Loading opportunities…</span></div>;
}
