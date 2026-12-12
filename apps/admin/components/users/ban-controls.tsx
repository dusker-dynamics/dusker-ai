"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { banSchema, unbanSchema } from "@repo/experts-shared/schemas";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/inputs";
import { formResolver } from "@/lib/forms";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { banUserAction, unbanUserAction } from "@/app/(admin)/users/actions";
import { FormError } from "@/components/ui/form-error";

export function BanControls({
  userId,
  status,
}: {
  userId: string;
  status: string;
}) {
  const router = useRouter();
  const { pending, run, error } = useServerAction();
  const [dialog, setDialog] = useState<"ban" | "unban" | null>(null);

  const banForm = useForm<z.input<typeof banSchema>>({
    resolver: zodResolver(banSchema),
    defaultValues: { userId, reason: "" },
    mode: "onBlur",
  });

  const unbanForm = useForm<{ userId: string; liftNote: string }>({
    resolver: formResolver<{ userId: string; liftNote: string }>(unbanSchema),
    defaultValues: { userId, liftNote: "" },
    mode: "onBlur",
  });

  const onBan = banForm.handleSubmit(async (values) => {
    const result = await run(() => banUserAction(userId, values), { errorTitle: "Ban failed" });
    if (result?.ok) {
      toastSuccess("User banned", "Their sessions were ended immediately.");
      setDialog(null);
      banForm.reset({ userId, reason: "" });
      router.refresh();
    }
  });

  const onUnban = unbanForm.handleSubmit(async (values) => {
    const result = await run(() => unbanUserAction(userId, values), { errorTitle: "Unban failed" });
    if (result?.ok) {
      toastSuccess("User unbanned", "They can sign in again.");
      setDialog(null);
      router.refresh();
    }
  });

  return (
    <>
      {status === "banned" ? (
        <Button variant="secondary" size="sm" onClick={() => setDialog("unban")}>
          Unban user
        </Button>
      ) : (
        <Button variant="destructive" size="sm" onClick={() => setDialog("ban")}>
          Ban user
        </Button>
      )}

      <Dialog busy={pending} open={dialog === "ban"} onClose={() => setDialog(null)} title="Ban this user?">
        <form onSubmit={onBan} noValidate className="flex flex-col gap-4">
          <FormError message={error} />
          <Field
            label="Reason (goes to the audit trail)"
            required
            error={banForm.formState.errors.reason?.message}
            htmlFor="banReason"
          >
            <Textarea id="banReason" rows={3} {...banForm.register("reason")} />
          </Field>
          <p className="text-sm text-muted-foreground">
            Their sessions end immediately. They cannot sign in again until the ban is lifted.
          </p>
          <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
            <Button variant="ghost" disabled={pending} onClick={() => setDialog(null)}>Cancel</Button>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? "Banning…" : "Ban user"}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog busy={pending} open={dialog === "unban"} onClose={() => setDialog(null)} title="Lift the ban">
        <form onSubmit={onUnban} noValidate className="flex flex-col gap-4">
          <FormError message={error} />
          <Field label="Lift note (optional)" error={unbanForm.formState.errors.liftNote?.message} htmlFor="liftNote">
            <Input id="liftNote" {...unbanForm.register("liftNote")} />
          </Field>
          <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
            <Button variant="ghost" disabled={pending} onClick={() => setDialog(null)}>Cancel</Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Unbanning…" : "Unban"}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
