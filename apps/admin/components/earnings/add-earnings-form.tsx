"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { earningsRecordSchema } from "@repo/experts-shared/schemas";
import { CURRENCIES } from "@repo/experts-shared/constants";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/inputs";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { addEarningsRecordAction } from "@/app/(admin)/earnings/actions";
import { FormError } from "@/components/ui/form-error";

type Values = z.input<typeof earningsRecordSchema>;

export function AddEarningsForm() {
  const router = useRouter();
  const { pending, run, error } = useServerAction();
  const [open, setOpen] = useState(false);

  const form = useForm<Values>({
    resolver: zodResolver(earningsRecordSchema),
    defaultValues: {
      userId: "",
      amount: "" as unknown as number,
      currency: "USD",
      kind: "earnings",
      description: "",
      effectiveDate: new Date().toISOString().slice(0, 10),
      status: "recorded",
      notes: "",
    },
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(() => addEarningsRecordAction(values), {
      errorTitle: "Could not add record",
    });
    if (result?.ok) {
      toastSuccess("Earnings record added");
      form.reset({
        userId: "",
        amount: "" as unknown as number,
        currency: "USD",
        kind: "earnings",
        description: "",
        effectiveDate: new Date().toISOString().slice(0, 10),
        status: "recorded",
        notes: "",
      });
      setOpen(false);
      router.refresh();
    }
  });

  return (
    <>
      <Button variant="secondary" size="sm" className="self-start" onClick={() => setOpen(true)}>
        + Add earnings record
      </Button>

      <Dialog busy={pending} open={open} onClose={() => setOpen(false)} title="Add earnings record">
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <FormError message={error} />
          <Field
            label="User ID (UUID from their profile URL)"
            required
            error={form.formState.errors.userId?.message}
            htmlFor="earnUserId"
          >
            <Input
              id="earnUserId"
              placeholder="00000000-0000-0000-0000-000000000000"
              {...form.register("userId")}
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Amount" required error={form.formState.errors.amount?.message} htmlFor="earnAmount">
              <Input id="earnAmount" type="number" min={0} step="any" {...form.register("amount")} />
            </Field>
            <Field label="Currency" htmlFor="earnCurrency">
              <Select id="earnCurrency" {...form.register("currency")}>
                {CURRENCIES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Kind" htmlFor="earnKind">
              <Select id="earnKind" {...form.register("kind")}>
                <option value="earnings">Earnings</option>
                <option value="referral_bonus">Referral bonus</option>
              </Select>
            </Field>
            <Field label="Status" htmlFor="earnStatus">
              <Select id="earnStatus" {...form.register("status")}>
                <option value="recorded">Recorded</option>
                <option value="paid">Paid</option>
              </Select>
            </Field>
          </div>
          <Field
            label="Description"
            required
            error={form.formState.errors.description?.message}
            htmlFor="earnDescription"
          >
            <Input id="earnDescription" placeholder="e.g. Project work, June" {...form.register("description")} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Effective date"
              required
              error={form.formState.errors.effectiveDate?.message}
              htmlFor="earnDate"
            >
              <Input id="earnDate" type="date" {...form.register("effectiveDate")} />
            </Field>
            <Field label="Notes (optional)" htmlFor="earnNotes">
              <Input id="earnNotes" {...form.register("notes")} />
            </Field>
          </div>
          <div className="flex items-center gap-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Adding…" : "Add record"}
            </Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
