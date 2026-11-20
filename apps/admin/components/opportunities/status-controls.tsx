"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toastError, toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { setOpportunityStatusAction } from "@/app/(admin)/opportunities/actions";

export function OpportunityStatusControls({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const [confirming, setConfirming] = useState<"close" | null>(null);

  const act = async (next: "published" | "closed" | "draft") => {
    const result = await run(() => setOpportunityStatusAction(id, next), {
      errorTitle: "Status change failed",
    });
    if (result?.ok) {
      toastSuccess(
        next === "published" ? "Opportunity published" : next === "closed" ? "Opportunity closed" : "Moved to draft",
      );
      router.refresh();
    }
    setConfirming(null);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {status !== "published" ? (
          <Button size="sm" disabled={pending} onClick={() => void act("published")}>
            {pending ? "Publishing…" : "Publish"}
          </Button>
        ) : (
          <Button variant="secondary" size="sm" disabled={pending} onClick={() => void act("draft")}>
            Unpublish
          </Button>
        )}
        {status !== "closed" ? (
          <Button variant="destructive" size="sm" disabled={pending} onClick={() => setConfirming("close")}>
            Close
          </Button>
        ) : null}
      </div>

      <Dialog
        busy={pending}
        open={confirming === "close"}
        onClose={() => setConfirming(null)}
        title="Close this opportunity?"
      >
        <p className="text-sm text-muted-foreground">
          The listing stops accepting new applications. Existing applications stay in the pipeline.
        </p>
        <div className="mt-4 flex items-center gap-2">
          <Button variant="destructive" disabled={pending} onClick={() => void act("closed")}>
            {pending ? "Closing…" : "Close opportunity"}
          </Button>
          <Button variant="ghost" onClick={() => setConfirming(null)}>
            Cancel
          </Button>
        </div>
      </Dialog>
    </>
  );
}
