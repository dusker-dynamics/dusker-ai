"use client";

import { useId, useRef, useState } from "react";
import {
  Cancel01Icon,
  CheckIcon,
  Copy01Icon,
  Mail01Icon,
  SquareArrowOutUpRightIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

type ApplyDialogProps = {
  positionTitle: string;
  positionId: string;
  email: string;
};

export function ApplyDialog({
  positionTitle,
  positionId,
  email,
}: ApplyDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const subject = `Application — ${positionTitle} (${positionId})`;
  const mailtoHref = `mailto:${email}?subject=${encodeURIComponent(subject)}`;

  const openDialog = () => {
    setCopyState("idle");
    dialogRef.current?.showModal();
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className="action-button inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary-ink px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.06em] text-white hover:bg-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Apply for this role
        <HugeiconsIcon
          icon={SquareArrowOutUpRightIcon}
          size={16}
          aria-hidden="true"
        />
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => setCopyState("idle")}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-lg border border-border bg-surface-raised p-0 text-foreground backdrop:bg-foreground/40"
        aria-labelledby={titleId}
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
                Apply by email
              </p>
              <h2
                id={titleId}
                className="mt-3 text-[22px] font-medium leading-snug tracking-[-0.025em]"
              >
                {positionTitle}
              </h2>
            </div>
            <form method="dialog">
              <button
                type="submit"
                className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-md border border-border hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-ink"
                aria-label="Close application dialog"
              >
                <HugeiconsIcon
                  icon={Cancel01Icon}
                  size={18}
                  aria-hidden="true"
                />
              </button>
            </form>
          </div>

          <div className="mt-7 divide-y divide-border border-y border-border">
            <div className="flex flex-wrap items-center justify-between gap-3 py-4">
              <span className="inline-flex min-w-0 items-center gap-2 break-all text-base font-medium">
                <HugeiconsIcon icon={Mail01Icon} size={18} aria-hidden="true" />
                {email}
              </span>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-md border border-border px-4 font-mono text-xs font-medium uppercase tracking-[0.06em] hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-ink"
              >
                {copyState === "copied" ? (
                  <HugeiconsIcon
                    icon={CheckIcon}
                    size={14}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                ) : (
                  <HugeiconsIcon
                    icon={Copy01Icon}
                    size={14}
                    aria-hidden="true"
                  />
                )}
                {copyState === "copied" ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="py-4">
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground">
                Subject
              </p>
              <p className="mt-2 text-base leading-7">{subject}</p>
            </div>
          </div>

          {copyState === "error" ? (
            <p className="mt-3 text-sm text-red-700" role="status">
              Copy failed. Select the email manually.
            </p>
          ) : null}

          <p className="mt-5 text-base leading-7 text-muted-foreground">
            Attach your resume and relevant work links.
          </p>

          <a
            href={mailtoHref}
            className="action-button mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-primary-ink px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.06em] text-white hover:bg-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface-raised"
          >
            Open email app
            <HugeiconsIcon
              icon={SquareArrowOutUpRightIcon}
              size={16}
              aria-hidden="true"
            />
          </a>
        </div>
      </dialog>
    </>
  );
}
