"use client";

import { useRouter } from "next/navigation";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, buttonClass } from "@/components/ui/button";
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

export function DeletionDecisionButtons({ requestId, account }: { requestId: string; account: string }) {
  const router = useRouter();
  const { pending, run, error, clearError } = useServerAction();
  const [rejecting, setRejecting] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const cancel = useRef<HTMLButtonElement>(null);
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
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="destructive" size="sm" disabled={pending} onClick={() => { clearError(); setConfirming(true); }}>
          Delete account
        </Button>
        <Button variant="secondary" size="sm" disabled={pending} onClick={() => { clearError(); setRejecting(true); }}>
          Reject
        </Button>
      </div>

      <AlertDialog.Root open={confirming} onOpenChange={(open) => { if (!pending) setConfirming(open); }}>
        <AlertDialog.Portal>
          {/* Base UI owns the modal; its backdrop covers the viewport while the decision is open. */}
          <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-foreground/30" />
          <AlertDialog.Popup initialFocus={cancel} className="fixed left-1/2 top-1/2 z-50 grid max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 overflow-auto rounded-panel border border-border bg-popover p-6 shadow-menu">
            <AlertDialog.Title className="break-words text-base font-medium">Permanently delete {account}?</AlertDialog.Title>
            <AlertDialog.Description className="text-sm text-muted-foreground">This removes the account, profile, applications, answers and notifications. This cannot be undone.</AlertDialog.Description>
            <FormError message={error} />
            <div className="flex flex-wrap justify-end gap-2">
              <AlertDialog.Close ref={cancel} disabled={pending} className={buttonClass("secondary")}>Cancel</AlertDialog.Close>
              <Button variant="destructive" disabled={pending} onClick={() => void onAccept()}>{pending ? "Deleting…" : "Delete permanently"}</Button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>

      <Dialog busy={pending} open={rejecting} onClose={() => setRejecting(false)} title="Reject the deletion request">
        <form onSubmit={onReject} noValidate className="flex flex-col gap-4">
          <p className="break-words text-sm text-muted-foreground">Your note will be emailed to {account}. Rejecting the request keeps the account.</p>
          <FormError message={error} />
          <Field
            label="Note to the user"
            required
            error={form.formState.errors.note?.message}
            htmlFor="rejectNote"
          >
            <Textarea id="rejectNote" rows={3} {...form.register("note")} />
          </Field>
          <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
            <Button variant="ghost" disabled={pending} onClick={() => setRejecting(false)}>Cancel</Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Sending…" : "Reject request"}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
