"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { updateReferralStatusAction } from "@/app/(admin)/referrals/actions";

export function ReferralStatusButtons({
  recordId,
  status,
}: {
  recordId: string;
  status: string;
}) {
  const router = useRouter();
  const { pending, run } = useServerAction();

  const update = async (next: "pending" | "completed" | "rejected") => {
    const result = await run(() => updateReferralStatusAction(recordId, next), {
      errorTitle: "Update failed",
    });
    if (result?.ok) {
      toastSuccess(`Referral marked ${next}`);
      router.refresh();
    }
  };

  if (status !== "pending") {
    return (
      <Button
        variant="ghost"
        size="sm"
        disabled={pending}
        onClick={() => void update("pending")}
      >
        Reset
      </Button>
    );
  }

  return (
    <span className="flex gap-1">
      <Button variant="ghost" size="sm" disabled={pending} onClick={() => void update("completed")}>
        Complete
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="text-destructive"
        disabled={pending}
        onClick={() => void update("rejected")}
      >
        Reject
      </Button>
    </span>
  );
}
