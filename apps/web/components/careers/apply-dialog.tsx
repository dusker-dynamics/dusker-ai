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
        className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-md bg-[#242124] px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-white hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg border border-[#dedede] bg-white p-0 text-[#242124] shadow-xl backdrop:bg-black/40"
        aria-labelledby={titleId}
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.1em] text-[#746f71]">
                Apply by email
              </p>
              <h2
                id={titleId}
                className="mt-2 text-2xl font-medium leading-tight tracking-[-0.025em]"
              >
                {positionTitle}
              </h2>
            </div>
            <form method="dialog">
              <button
                type="submit"
                className="grid size-11 cursor-pointer place-items-center rounded-full border border-[#dedede] hover:bg-[#f4f4f1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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

          <div className="mt-7 divide-y divide-[#e3e3df] border-y border-[#e3e3df]">
            <div className="flex flex-wrap items-center justify-between gap-3 py-4">
              <span className="inline-flex items-center gap-2 font-medium">
                <HugeiconsIcon icon={Mail01Icon} size={18} aria-hidden="true" />
                {email}
              </span>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-[#d5d5d0] px-3 font-mono text-[11px] font-medium uppercase tracking-[0.06em] hover:border-[#8d898b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#746f71]">
                Subject
              </p>
              <p className="mt-1.5 text-sm">{subject}</p>
            </div>
          </div>

          {copyState === "error" ? (
            <p className="mt-3 text-sm text-red-700" role="status">
              Copy failed. Select the email manually.
            </p>
          ) : null}

          <p className="mt-4 text-sm text-[#625d60]">
            Attach your resume and relevant work links.
          </p>

          <a
            href={mailtoHref}
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#242124] px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-white hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
