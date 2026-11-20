"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { withdrawApplicationAction } from "@/app/(user)/apply/actions";

export function WithdrawButton({ applicationId }: { applicationId: string }) {
  const router = useRouter();
  const { pending, run, error } = useServerAction();
  const [open, setOpen] = useState(false);

  const onWithdraw = async () => {
    const result = await run(() => withdrawApplicationAction(applicationId), {
      errorTitle: "Withdraw failed",
    });
    if (result?.ok) {
      toastSuccess("Application withdrawn");
      setOpen(false);
      router.refresh();
    }
  };

  return (
    <>
      <Button
        variant="ghost"
        className="self-start text-destructive"
        onClick={() => setOpen(true)}
      >
        Withdraw application
      </Button>
      <Dialog
        open={open}
        onClose={() => {
          if (!pending) setOpen(false);
        }}
        title="Withdraw this application?"
      >
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <p className="text-sm text-muted-foreground">
          You can re-apply while the listing is open, but your in-progress steps
          stay saved.
        </p>
        <div className="mt-4 flex items-center gap-2">
          <Button
            variant="destructive"
            disabled={pending}
            onClick={() => void onWithdraw()}
          >
            {pending ? "Withdrawing…" : "Withdraw"}
          </Button>
          <Button
            variant="ghost"
            disabled={pending}
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>
        </div>
      </Dialog>
    </>
  );
}
