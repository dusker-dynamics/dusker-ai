"use client";

import { useCallback, useRef, useState } from "react";
import { toastError } from "@/lib/toast";

/**
 * Shared client hook for running server actions from forms:
 * pending state + automatic error toast, returns the action result.
 */
export function useServerAction() {
  const [pending, setPending] = useState(false);
  const running = useRef(false);

  const run = useCallback(
    async <T extends { ok: boolean }>(
      operation: () => Promise<T>,
      options?: { errorTitle?: string },
    ): Promise<T | null> => {
      if (running.current) return null;
      running.current = true;
      setPending(true);
      try {
        const result = await operation();
        if (!result.ok) {
          toastError(
            options?.errorTitle ?? "Something went wrong",
            "error" in result ? String(result.error) : undefined,
          );
          return result;
        }
        return result;
      } catch (error) {
        const digest = (error as { digest?: string } | null)?.digest;
        if (typeof digest === "string" && digest.startsWith("NEXT_"))
          throw error;
        toastError(
          options?.errorTitle ?? "Something went wrong",
          error instanceof Error ? error.message : undefined,
        );
        return null;
      } finally {
        running.current = false;
        setPending(false);
      }
    },
    [],
  );

  return { pending, run };
}
