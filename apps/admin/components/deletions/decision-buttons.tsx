"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/inputs";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { FormError } from "@/components/ui/form-error";
import {
  processDeletionRequestAction,
  rejectDeletionRequestAction,
} from "@/app/(admin)/deletions/actions";

const rejectSchema = z.object({
  note: z.string().trim().min(3, "Add a short note").max(1000),
});

export function DeletionDecisionButtons({ requestId }: { requestId: string }) {
  const router = useRouter();
  const { pending, run, error } = useServerAction();
  const [rejecting, setRejecting] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const form = useForm<{ note: string }>({
    resolver: zodResolver(rejectSchema),
    defaultValues: { note: "" },
    mode: "onBlur",
  });

  const onAccept = async () => {
    const result = await run(() => processDeletionRequestAction(requestId), {
      errorTitle: "Delete failed",
    });
    if (result?.ok) {
      toastSuccess("Account deleted", "The user and all of their data were removed.");
      setConfirming(false);
      router.refresh();
    }
  };

  const onReject = form.handleSubmit(async (values) => {
    const result = await run(() => rejectDeletionRequestAction(requestId, values.note), {
      errorTitle: "Update failed",
    });
    if (result?.ok) {
      toastSuccess("Request rejected", "The user has been notified.");
      setRejecting(false);
      router.refresh();
    }
  });

  return (
    <>
      <div className="flex shrink-0 items-center gap-2">
        <Button variant="destructive" size="sm" disabled={pending} onClick={() => setConfirming(true)}>
          Delete account
        </Button>
        <Button variant="secondary" size="sm" disabled={pending} onClick={() => setRejecting(true)}>
          Reject
        </Button>
      </div>

      <Dialog busy={pending} open={confirming} onClose={() => setConfirming(false)} title="Permanently delete this account?">
        <FormError message={error} />
        <p className="text-sm text-muted-foreground">
          This removes the auth user and every linked row (profile, applications, answers,
          notifications). This cannot be undone.
        </p>
        <div className="mt-4 flex items-center gap-2">
          <Button variant="destructive" disabled={pending} onClick={() => void onAccept()}>
            {pending ? "Deleting…" : "Delete permanently"}
          </Button>
          <Button variant="ghost" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
        </div>
      </Dialog>

      <Dialog busy={pending} open={rejecting} onClose={() => setRejecting(false)} title="Reject the deletion request">
        <form onSubmit={onReject} noValidate className="flex flex-col gap-4">
          <FormError message={error} />
          <Field
            label="Note to the user (emailed with the decision)"
            required
            error={form.formState.errors.note?.message}
            htmlFor="rejectNote"
          >
            <Textarea id="rejectNote" rows={3} {...form.register("note")} />
          </Field>
          <div className="flex items-center gap-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Sending…" : "Reject request"}
            </Button>
            <Button variant="ghost" onClick={() => setRejecting(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
