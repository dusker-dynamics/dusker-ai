"use client";

import { useFormStatus } from "react-dom";
import { Button } from "./button";
import { Spinner } from "./primitives";

export function SubmitButton({
  children,
  pendingLabel = "Updating…",
}: {
  children: React.ReactNode;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="secondary"
      size="sm"
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? (
        <>
          <Spinner />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
