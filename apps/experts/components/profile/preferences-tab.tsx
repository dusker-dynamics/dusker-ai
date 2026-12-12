"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { workPreferencesSchema } from "@repo/experts-shared/schemas";
import { DOMAIN_INTERESTS } from "@repo/experts-shared/constants";
import { Button } from "@/components/ui/button";
import { ChipInput } from "@/components/ui/chip-input";
import { Field, FormSection } from "@/components/ui/field";
import { Input } from "@/components/ui/inputs";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { formResolver } from "@/lib/forms";
import { saveWorkPreferencesAction } from "@/app/(user)/profile/actions";
import type { WorkPreferencesRow } from "@/types/profile";

type Values = z.input<typeof workPreferencesSchema>;

export function PreferencesTab({ preferences }: { preferences: WorkPreferencesRow | null }) {
  const { pending, run } = useServerAction();

  const [domains, setDomains] = useState<string[]>(preferences?.domains ?? []);
  const [otherDomains, setOtherDomains] = useState<string[]>(
    preferences?.other_domains ?? [],
  );

  const form = useForm<Values>({
    resolver: formResolver<Values>(workPreferencesSchema),
    defaultValues: {
      domains: preferences?.domains ?? [],
      otherDomains: preferences?.other_domains ?? [],
      minCompFullTime: preferences?.min_comp_full_time ?? "",
      minCompPartTime: preferences?.min_comp_part_time ?? "",
    } as Values,
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(
      () => saveWorkPreferencesAction({ ...values, domains, otherDomains }),
      { errorTitle: "Save failed" },
    );
    if (result?.ok) toastSuccess("Work preferences saved");
  });

  return (
    <FormSection
      title="Work preferences"
      description="Help us match you to the right opportunities."
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <Field
          label="Domain interests"
          hint="Choose up to 12. These drive which listings you get notified about."
        >
          <ChipInput
            value={domains}
            onChange={(next) => {
              setDomains(next);
              form.setValue("domains", next);
            }}
            suggestions={DOMAIN_INTERESTS}
            max={12}
            placeholder="Select or type a domain"
          />
        </Field>

        <Field label="Other areas of interest" hint="Anything outside the presets.">
          <ChipInput
            value={otherDomains}
            onChange={(next) => {
              setOtherDomains(next);
              form.setValue("otherDomains", next);
            }}
            placeholder="e.g. Climate tech"
          />
        </Field>

        <fieldset className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <legend className="mb-3 text-base font-semibold tracking-tight">Compensation preferences</legend>
          <Field
            label="Minimum full-time compensation"
            hint="Annual, in your preferred currency. Optional."
            error={form.formState.errors.minCompFullTime?.message}
            htmlFor="minCompFullTime"
          >
            <Input id="minCompFullTime" type="number" min={0} placeholder="e.g. 1200000" {...form.register("minCompFullTime")} />
          </Field>
          <Field
            label="Minimum part-time hourly rate"
            hint="Optional."
            error={form.formState.errors.minCompPartTime?.message}
            htmlFor="minCompPartTime"
          >
            <Input id="minCompPartTime" type="number" min={0} step="any" placeholder="e.g. 800" {...form.register("minCompPartTime")} />
          </Field>
        </fieldset>

        <div>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save work preferences"}
          </Button>
        </div>
      </form>
    </FormSection>
  );
}
