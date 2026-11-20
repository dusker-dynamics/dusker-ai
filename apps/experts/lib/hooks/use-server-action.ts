"use client";

import { useCallback, useRef, useState } from "react";
import { toastError } from "@/lib/toast";
import { useRouter } from "next/navigation";

/**
 * Shared client hook for running server actions from forms:
 * pending state + automatic error toast, returns the action result.
 */
export function useServerAction() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const running = useRef(false);

  const run = useCallback(
    async <T extends { ok: boolean }>(
      operation: () => Promise<T>,
      options?: { errorTitle?: string },
    ): Promise<T | null> => {
      if (running.current) return null;
      running.current = true;
      setPending(true);
      setError(null);
      try {
        const result = await operation();
        if (!result.ok) {
          setError(
            "error" in result
              ? String(result.error)
              : "Something went wrong. Please try again.",
          );
          toastError(
            options?.errorTitle ?? "Something went wrong",
            "error" in result ? String(result.error) : undefined,
          );
          return result;
        }
        router.refresh();
        return result;
      } catch (error) {
        // redirect()/notFound() inside a server action reach the client as
        // control-flow errors — they are not failures. Re-throw them so Next
        // performs the navigation instead of toasting "NEXT_REDIRECT".
        const digest = (error as { digest?: string } | null)?.digest;
        if (typeof digest === "string" && digest.startsWith("NEXT_"))
          throw error;
        toastError(
          options?.errorTitle ?? "Something went wrong",
          error instanceof Error ? error.message : undefined,
        );
        setError(
          error instanceof Error
            ? error.message
            : "Could not connect. Please try again.",
        );
        return null;
      } finally {
        running.current = false;
        setPending(false);
      }
    },
    [router],
  );

  return { pending, run, error };
}
