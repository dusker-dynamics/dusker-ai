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
  const { pending, run, error } = useServerAction();
  const [next, setNext] = useState<ReviewStatus>(
    ACTIONS.find((action) => action.status === status)?.status ?? "in_review",
  );
  const [target, setTarget] = useState<(typeof ACTIONS)[number] | null>(null);

  const form = useForm<Values>({
    resolver: zodResolver(applicationReviewSchema),
    defaultValues: { status: "in_review", note: currentNote },
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    if (!target) return;
    const result = await run(
      () => setApplicationStatusAction(applicationId, target.status, values.note ?? ""),
      { errorTitle: "Update failed" },
    );
    if (result?.ok) {
      toastSuccess(`Application marked ${target.label.toLowerCase()}`);
      setTarget(null);
      setNext(target.status);
      router.refresh();
    }
  });

  const openDialog = (action: (typeof ACTIONS)[number]) => {
    setTarget(action);
    form.reset({ status: action.status, note: currentNote });
  };

  if (status === "withdrawn" || status === "in_progress") {
    return (
      <p className="text-[13px] text-muted-foreground">
        {status === "in_progress"
          ? "The candidate hasn't submitted yet — nothing to review."
          : "This application was withdrawn by the candidate."}
      </p>
    );
  }

  const selected = ACTIONS.find((action) => action.status === next) ?? null;
  const unchanged = selected?.status === status;

  return (
    <>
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
          disabled={pending || !selected || unchanged}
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
