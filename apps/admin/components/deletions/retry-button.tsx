"use client";

import { Button } from "@/components/ui/button";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { retryDeletionAction } from "@/app/(admin)/deletions/actions";

export function RetryDeletionButton({ id }: { id: string }) {
  const { pending, run, error } = useServerAction();
  return <div className="flex flex-col gap-2"><Button size="sm" disabled={pending} onClick={() => void run(() => retryDeletionAction(id), { errorTitle: "Deletion remains incomplete" })}>{pending ? "Retrying…" : "Retry deletion"}</Button>{error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}</div>;
}
