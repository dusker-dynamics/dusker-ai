"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { opportunitySchema } from "@repo/experts-shared/schemas";
import {
  COUNTRIES,
  CURRENCIES,
  OPPORTUNITY_TYPES,
  PAY_UNITS,
} from "@repo/experts-shared/constants";
import { slugify } from "@repo/experts-shared/format";
import { Button } from "@/components/ui/button";
import { ChipInput } from "@/components/ui/chip-input";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/inputs";
import { formResolver } from "@/lib/forms";
import { useServerAction } from "@/lib/hooks/use-server-action";
import {
  createOpportunityAction,
  updateOpportunityAction,
} from "@/app/(admin)/opportunities/actions";

type Values = z.input<typeof opportunitySchema>;

export type OpportunityDefaults = Values & { id?: string };

const COUNTRY_NAMES = COUNTRIES.map((country) => country.name);

export function OpportunityForm({ defaults }: { defaults?: OpportunityDefaults }) {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const editing = Boolean(defaults?.id);

  const form = useForm<Values>({
    resolver: zodResolver(opportunitySchema),
    defaultValues: {
      title: defaults?.title ?? "",
      slug: defaults?.slug ?? "",
      type: defaults?.type ?? "project_based",
      currency: defaults?.currency ?? "USD",
      payMin: defaults?.payMin ?? ("" as unknown as number),
      payMax: defaults?.payMax ?? ("" as unknown as number),
      payUnit: defaults?.payUnit ?? "hour",
      contractLabel: defaults?.contractLabel ?? "Hourly contract",
      locationLabel: defaults?.locationLabel ?? "Remote",
      countryGating: defaults?.countryGating ?? [],
      descriptionMd: defaults?.descriptionMd ?? "",
      requirementsMd: defaults?.requirementsMd ?? "",
    },
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    if (editing && defaults?.id) {
      const result = await run(
        () => updateOpportunityAction(defaults.id as string, values),
        {
          errorTitle: "Save failed",
        },
      );
      if (result?.ok) {
        router.push(`/opportunities/${defaults.id}`);
        router.refresh();
      }
      return;
    }

    const result = await run(() => createOpportunityAction(values), {
      errorTitle: "Could not create",
    });
    const newId = result?.ok ? (result.id ?? null) : null;
    if (newId) {
      router.push(`/opportunities/${newId}`);
      router.refresh();
    }
  });

  const autoSlug = () => {
    const title = form.getValues("title");
    if (!form.getValues("slug")) {
      form.setValue("slug", slugify(title));
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Title" required error={form.formState.errors.title?.message} htmlFor="title">
          <Input
            id="title"
            placeholder="e.g. LLM post-training: coding with Rust"
            {...form.register("title")}
            onBlur={(event) => {
              form.register("title").onBlur(event);
              autoSlug();
            }}
          />
        </Field>
        <Field
          label="URL slug (optional)"
          hint="Auto-generated from the title. Shown in /explore/slug."
          error={form.formState.errors.slug?.message}
          htmlFor="slug"
        >
          <Input id="slug" placeholder="llm-post-training" {...form.register("slug")} />
        </Field>

        <Field label="Opportunity type" required htmlFor="type">
          <Select id="type" {...form.register("type")}>
            {OPPORTUNITY_TYPES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Currency" required htmlFor="currency">
          <Select id="currency" {...form.register("currency")}>
            {CURRENCIES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Minimum pay" required error={form.formState.errors.payMin?.message} htmlFor="payMin">
          <Input id="payMin" type="number" min={0} step="1" placeholder="50" {...form.register("payMin")} />
        </Field>
        <Field label="Maximum pay" required error={form.formState.errors.payMax?.message} htmlFor="payMax">
          <Input id="payMax" type="number" min={0} step="1" placeholder="120" {...form.register("payMax")} />
        </Field>

        <Field label="Pay unit" required htmlFor="payUnit">
          <Select id="payUnit" {...form.register("payUnit")}>
            {PAY_UNITS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Contract label"
          hint="e.g. Hourly contract, Fixed price"
          error={form.formState.errors.contractLabel?.message}
          htmlFor="contractLabel"
        >
          <Input id="contractLabel" {...form.register("contractLabel")} />
        </Field>

        <Field label="Location label" error={form.formState.errors.locationLabel?.message} htmlFor="locationLabel">
          <Input id="locationLabel" placeholder="Remote" {...form.register("locationLabel")} />
        </Field>
        <Field
          label="Country gating"
          hint="Empty = worldwide. Pick countries eligible to apply."
        >
          <ChipInput
            value={(form.watch("countryGating") as string[]) ?? []}
            onChange={(next) => form.setValue("countryGating", next)}
            suggestions={COUNTRY_NAMES}
            max={30}
            placeholder="Add a country"
          />
        </Field>
      </div>

      <Field
        label="Description (markdown)"
        required
        hint="Shown on the public listing page. At least 50 characters."
        error={form.formState.errors.descriptionMd?.message}
        htmlFor="descriptionMd"
      >
        <Textarea
          id="descriptionMd"
          rows={10}
          className="font-mono text-[13px]"
          placeholder={"## About the project\n\n…"}
          {...form.register("descriptionMd")}
        />
      </Field>

      <Field
        label="Requirements (markdown, optional)"
        hint="Bullet list of must-haves."
        error={form.formState.errors.requirementsMd?.message}
        htmlFor="requirementsMd"
      >
        <Textarea
          id="requirementsMd"
          rows={6}
          className="font-mono text-[13px]"
          placeholder={"- 3+ years of…\n- …"}
          {...form.register("requirementsMd")}
        />
      </Field>

      <div className="flex items-center gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : editing ? "Save changes" : "Create opportunity"}
        </Button>
        <Button variant="ghost" onClick={() => router.push("/opportunities")}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
