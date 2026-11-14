"use client";

import { useEffect } from "react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { CircleCredits } from "@/components/pixel-perfect/circle-credits";

const ERROR_CREDITS_LEFT = [
  "Render interrupted",
  "Request failed",
  "Route unresolved",
  "Response unavailable",
  "Runtime exception",
  "Module stopped",
  "State invalid",
  "Connection lost",
  "Process halted",
  "Page unavailable",
  "Unexpected error",
  "Recovery pending",
  "Retry available",
  "Session interrupted",
  "Interface paused",
  "Data unavailable",
  "System warning",
  "Error detected",
  "Render stopped",
];

const ERROR_CREDITS_RIGHT = [
  "Try again",
  "Retry request",
  "Restart render",
  "Resolve route",
  "Restore state",
  "Reconnect",
  "Recover session",
  "Reload page",
  "Return safely",
  "Resume process",
  "Rebuild view",
  "Check response",
  "Reset state",
  "Return home",
  "Retry available",
  "Await recovery",
  "Restore page",
  "Restart request",
  "Try again",
];

type ErrorPageProps = {
  error: unknown;
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="grid min-h-[64svh] place-items-center overflow-hidden bg-white px-5 py-16 text-[#242124] sm:px-8 sm:py-20 lg:px-10">
      <div className="flex w-full max-w-5xl flex-col items-center">
        <h1 className="sr-only">Page interrupted</h1>

        <div className="relative w-full" aria-hidden="true">
          <CircleCredits
            left={ERROR_CREDITS_LEFT}
            right={ERROR_CREDITS_RIGHT}
            duration={28}
            className="mx-auto max-w-4xl"
          />
          <span className="absolute left-1/2 top-1/2 grid size-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#242124] text-white shadow-lg sm:size-32">
            <HugeiconsIcon
              icon={Cancel01Icon}
              size={32}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </span>
        </div>

        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex min-h-11 cursor-pointer items-center rounded-md bg-[#242124] px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:mt-8"
        >
          Try again
        </button>
      </div>
    </section>
  );
}
