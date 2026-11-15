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
import { Textarea } from "@/components/ui/inputs";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { setApplicationStatusAction } from "@/app/(admin)/applications/actions";

type Values = z.input<typeof applicationReviewSchema>;

const ACTIONS = [
  {
    status: "in_review" as const,
    label: "Move to review",
    variant: "secondary" as const,
    confirmTitle: "Move to review?",
    confirmBody: "The candidate gets an in-app + email notification that their application is in review.",
  },
  {
    status: "accepted" as const,
    label: "Accept",
    variant: "primary" as const,
    confirmTitle: "Accept this application?",
    confirmBody: "The candidate is notified in-app and by email. Make sure your team follows up personally.",
  },
  {
    status: "rejected" as const,
    label: "Reject",
    variant: "destructive" as const,
    confirmTitle: "Reject this application?",
    confirmBody: "The candidate is notified in-app and by email. Add a kind, professional note below.",
  },
];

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
  const { pending, run } = useServerAction();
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
      toastSuccess(`Application marked ${target.status.replace("_", " ")}`);
      setTarget(null);
      router.refresh();
    }
  });

  if (status === "withdrawn" || status === "in_progress") {
    return (
      <p className="text-[13px] text-muted-foreground">
        {status === "in_progress"
          ? "The candidate hasn't submitted yet — nothing to review."
          : "This application was withdrawn by the candidate."}
      </p>
    );
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {ACTIONS.filter((action) => action.status !== status).map((action) => (
          <Button
            key={action.status}
            variant={action.variant}
            size="sm"
            disabled={pending}
            onClick={() => {
              setTarget(action);
              form.reset({ status: action.status, note: currentNote });
            }}
          >
            {action.label}
          </Button>
        ))}
      </div>

      <Dialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={target?.confirmTitle ?? ""}
      >
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">{target?.confirmBody}</p>
          <Field
            label="Note to candidate (optional, included in email)"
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
              {pending ? "Updating…" : "Confirm"}
            </Button>
            <Button variant="ghost" onClick={() => setTarget(null)}>
              Cancel
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
