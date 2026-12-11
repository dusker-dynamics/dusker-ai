"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { applicationReviewSchema } from "@repo/experts-shared/schemas";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Select, Textarea } from "@/components/ui/inputs";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { setApplicationStatusAction } from "@/app/(admin)/applications/actions";
import { FormError } from "@/components/ui/form-error";

type Values = z.input<typeof applicationReviewSchema>;
type ReviewStatus = "in_review" | "accepted" | "rejected";

const ACTIONS: Array<{
  status: ReviewStatus;
  label: string;
  variant: "secondary" | "primary" | "destructive";
  confirmTitle: string;
  confirmBody: string;
}> = [
  {
    status: "in_review",
    label: "Move to review",
    variant: "secondary",
    confirmTitle: "Move to review?",
    confirmBody:
      "The candidate gets an in-app + email notification that their application is in review.",
  },
  {
    status: "accepted",
    label: "Accept",
    variant: "primary",
    confirmTitle: "Accept this application?",
    confirmBody:
      "The candidate is notified in-app and by email. Make sure your team follows up personally.",
  },
  {
    status: "rejected",
    label: "Reject",
    variant: "destructive",
    confirmTitle: "Reject this application?",
    confirmBody:
      "The candidate is notified in-app and by email. Add a kind, professional note below.",
  },
];

const STATUS_LABELS: Record<string, string> = {
  in_progress: "In progress",
  submitted: "Submitted",
  in_review: "In review",
  accepted: "Accepted",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

export function ReviewActions({
  applicationId,
  status,
  currentNote,
}: {
  applicationId: string;
  status: string;
  currentNote: string;
}) {
  const router = useRouter();
  const { pending, run, error, clearError } = useServerAction();
  const [next, setNext] = useState<ReviewStatus>(
    ACTIONS.find((action) => action.status === status)?.status ?? "in_review",
  );
  const [target, setTarget] = useState<(typeof ACTIONS)[number] | null>(null);

  const [expected, setExpected] = useState(status);
  const [draft, setDraft] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(applicationReviewSchema),
    defaultValues: { status: "in_review", note: currentNote },
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    if (!target || conflict) return;
    const result = await run(
      () => setApplicationStatusAction(applicationId, target.status, values.note ?? "", expected),
      { errorTitle: "Update failed" },
    );
    if (result?.conflict) {
      setDraft(values.note ?? "");
      setConflict(true);
      setTarget(null);
      router.refresh();
    }
    if (result?.ok) {
      toastSuccess(`Application marked ${target.label.toLowerCase()}`);
      setTarget(null);
      setNext(target.status);
      setDraft(null);
      router.refresh();
    }
  });

  const openDialog = (action: (typeof ACTIONS)[number]) => {
    clearError();
    setExpected(status);
    setConflict(false);
    setTarget(action);
    form.reset({ status: action.status, note: draft ?? currentNote });
  };

  const conflictMessage = conflict && <div role="alert" className="space-y-2 text-sm">
    <p>The status changed. Your message was not sent. {status === expected ? "Waiting for the latest status." : `Current status: ${STATUS_LABELS[status] ?? status}.`}</p>
    <p className="whitespace-pre-wrap break-words">Unsent draft: {draft || "No message"}</p>
    {status === expected && <Button variant="secondary" onClick={() => router.refresh()}>Reload status</Button>}
  </div>;
  if (status !== "submitted" && status !== "in_review") {
    return <>{conflictMessage}<p className="text-sm text-muted-foreground">This application is not available for review.</p></>;
  }

  const selected = ACTIONS.find((action) => action.status === next) ?? null;
  const unchanged = selected?.status === status;

  return (
    <>
      {conflictMessage}
      <div className="flex flex-wrap items-end gap-2">
        <div className="w-full min-w-0 sm:w-48">
          <label htmlFor="reviewStatus" className="sr-only">
            Application status
          </label>
          <Select
            id="reviewStatus"
            value={next}
            disabled={pending}
            onChange={(event) => setNext(event.target.value as ReviewStatus)}
          >
            {ACTIONS.map((action) => (
              <option key={action.status} value={action.status}>
                {STATUS_LABELS[action.status]}
                {action.status === status ? " (current)" : ""}
              </option>
            ))}
          </Select>
        </div>
        <Button
          size="sm"
          variant={selected?.variant ?? "primary"}
          disabled={pending || (conflict && status === expected) || !selected || unchanged}
          onClick={() => selected && openDialog(selected)}
        >
          {unchanged ? `Status: ${STATUS_LABELS[status] ?? status}` : "Update status"}
        </Button>
      </div>

      <Dialog
        busy={pending}
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={target?.confirmTitle ?? ""}
      >
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <FormError message={error} />
          <p className="text-sm text-muted-foreground">{target?.confirmBody}</p>
          <Field
            label="Message to candidate (optional)"
            hint="Included in the candidate’s notification email. This is not a private admin note."
            error={form.formState.errors.note?.message}
            htmlFor="reviewNote"
          >
            <Textarea id="reviewNote" rows={3} {...form.register("note")} />
          </Field>
          <div className="flex items-center gap-2">
            <Button
              type="submit"
              variant={target?.variant}
              disabled={pending}
            >
              {pending ? "Updating…" : target?.label ?? "Confirm"}
            </Button>
            <Button variant="ghost" disabled={pending} onClick={() => setTarget(null)}>
              Cancel
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
