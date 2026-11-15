"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { markEarningsPaidAction } from "@/app/(admin)/earnings/actions";

export function MarkPaidButton({ recordId }: { recordId: string }) {
  const router = useRouter();
  const { pending, run } = useServerAction();

  const onClick = async () => {
    const result = await run(() => markEarningsPaidAction(recordId), {
      errorTitle: "Update failed",
    });
    if (result?.ok) {
      toastSuccess("Marked as paid");
      router.refresh();
    }
  };

  return (
    <Button variant="ghost" size="sm" disabled={pending} onClick={() => void onClick()}>
      Mark paid
    </Button>
  );
}
