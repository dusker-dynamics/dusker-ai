"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { toggleSavedAction } from "@/app/(user)/apply/actions";

export function SaveButton({
  opportunityId,
  initialSaved,
  signedIn,
}: {
  opportunityId: string;
  initialSaved: boolean;
  signedIn: boolean;
}) {
  const router = useRouter();
  const { run } = useServerAction();
  const [saved, setSaved] = useState(initialSaved);

  if (!signedIn) {
    return (
      <Link
        href={`/login?next=/jobs/${opportunityId}`}
        className="text-xs text-muted-foreground underline-offset-2 hover:underline"
        aria-label="Sign in to save"
      >
        Save
      </Link>
    );
  }

  const onToggle = async () => {
    const result = await run(() => toggleSavedAction(opportunityId));
    if (result?.ok) {
      const next = Boolean(result.saved);
      setSaved(next);
      toastSuccess(next ? "Saved" : "Removed from saved");
      router.refresh();
    }
  };

  return (
    <button
      type="button"
      onClick={() => void onToggle()}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved" : "Save opportunity"}
      className="text-base leading-none text-muted-foreground transition-colors hover:text-foreground"
    >
      {saved ? "★" : "☆"}
    </button>
  );
}
