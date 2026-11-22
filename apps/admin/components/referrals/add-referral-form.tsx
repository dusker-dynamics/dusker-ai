"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { referralRecordSchema } from "@repo/experts-shared/schemas";
import { CURRENCIES } from "@repo/experts-shared/constants";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/inputs";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { addReferralRecordAction } from "@/app/(admin)/referrals/actions";
import { FormError } from "@/components/ui/form-error";

type Values = z.input<typeof referralRecordSchema>;

export function AddReferralForm() {
  const router = useRouter();
  const { pending, run, error } = useServerAction();
  const [open, setOpen] = useState(false);

  const form = useForm<Values>({
    resolver: zodResolver(referralRecordSchema),
    defaultValues: {
      referrerId: "",
      referredName: "",
      referredEmail: "",
      status: "pending",
      bonusAmount: 0 as unknown as string,
      currency: "USD",
      notes: "",
    },
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(() => addReferralRecordAction(values), {
      errorTitle: "Could not add",
    });
    if (result?.ok) {
      toastSuccess("Referral record added");
      form.reset();
      setOpen(false);
      router.refresh();
    }
  });

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        + Add referral
      </Button>
      <Dialog busy={pending} open={open} onClose={() => setOpen(false)} title="Add referral record">
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <FormError message={error} />
          <Field
            label="Referrer user ID"
            required
            error={form.formState.errors.referrerId?.message}
            htmlFor="refUserId"
          >
            <Input id="refUserId" placeholder="UUID" {...form.register("referrerId")} />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Referred name" required error={form.formState.errors.referredName?.message} htmlFor="refName">
              <Input id="refName" {...form.register("referredName")} />
            </Field>
            <Field
              label="Referred email"
              required
              error={form.formState.errors.referredEmail?.message}
              htmlFor="refEmail"
            >
              <Input id="refEmail" type="email" {...form.register("referredEmail")} />
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Status" htmlFor="refStatus">
              <Select id="refStatus" {...form.register("status")}>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="rejected">Rejected</option>
              </Select>
            </Field>
            <Field label="Bonus amount" error={form.formState.errors.bonusAmount?.message} htmlFor="refBonus">
              <Input id="refBonus" type="number" min={0} step="any" {...form.register("bonusAmount")} />
            </Field>
          </div>
          <Field label="Currency" htmlFor="refCurrency">
            <Select id="refCurrency" {...form.register("currency")}>
              {CURRENCIES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Notes (optional)" htmlFor="refNotes" error={form.formState.errors.notes?.message}>
            <Input id="refNotes" {...form.register("notes")} />
          </Field>
          <div className="flex items-center gap-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Adding…" : "Add record"}
            </Button>
            <Button variant="ghost" disabled={pending} onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
