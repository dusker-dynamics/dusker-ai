"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Bookmark01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { toggleSavedAction } from "@/app/(user)/apply/actions";

export function SaveButton({
  opportunityId,
  initialSaved,
  signedIn,
  slug,
}: {
  opportunityId: string;
  initialSaved: boolean;
  signedIn: boolean;
  slug?: string;
}) {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const [saved, setSaved] = useState(initialSaved);
  useEffect(() => {
    setSaved(initialSaved);
  }, [initialSaved]);

  if (!signedIn) {
    return (
      <Link
        href={`/login?${new URLSearchParams({ next: slug ? `/jobs/${slug}` : "/explore" })}`}
        className="flex size-11 shrink-0 items-center justify-center rounded-control text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label="Sign in to save"
      >
        <HugeiconsIcon icon={Bookmark01Icon} size={18} aria-hidden="true" />
      </Link>
    );
  }

  const onToggle = async () => {
    if (pending) return;
    setSaved(!saved);
    const result = await run(() => toggleSavedAction(opportunityId, !saved));
    if (result?.ok) {
      const next = Boolean(result.saved);
      setSaved(next);
      toastSuccess(next ? "Saved" : "Removed from saved");
      router.refresh();
    } else setSaved(saved);
  };

  return (
    <button
      type="button"
      onClick={() => void onToggle()}
      aria-pressed={saved}
      disabled={pending}
      aria-label={saved ? "Remove from saved" : "Save opportunity"}
      className="flex size-11 shrink-0 items-center justify-center rounded-control text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-60"
    >
      <HugeiconsIcon
        icon={Bookmark01Icon}
        size={18}
        fill={saved ? "currentColor" : "none"}
        aria-hidden="true"
      />
    </button>
  );
}
