"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { startApplicationAction } from "@/app/(user)/apply/actions";

export function StartApplication({ opportunityId }: { opportunityId: string }) {
  const router = useRouter();
  const { pending, run, error } = useServerAction();
  return <div className="flex flex-col gap-3">
    {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
    <Button disabled={pending} className="self-start" onClick={async () => {
      const result = await run(() => startApplicationAction(opportunityId), { errorTitle: "Could not start application" });
      if (result?.ok) router.refresh();
    }}>{pending ? "Starting…" : "Start application"}</Button>
  </div>;
}
