"use client";

import { Controller, useForm } from "react-hook-form";
import { DatePicker } from "@/components/ui/date-picker";
import { locationDetailsSchema } from "@repo/experts-shared/schemas";
import { localDateOnly } from "@repo/experts-shared/date-only";
import { COUNTRIES } from "@repo/experts-shared/constants";
import { formatShortDate } from "@repo/experts-shared/format";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FormSection } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/inputs";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { formResolver } from "@/lib/forms";
import { saveLocationDetailsAction } from "@/app/(user)/profile/actions";
import type { LocationRow } from "@/types/profile";

/** Flat form shape: the server-side schema's union is resolved on submit. */
type Values = {
  country: string;
  state: string;
  city: string;
  postalCode: string;
  physicalSame: boolean;
  physicalCountry: string;
  physicalState: string;
  physicalCity: string;
  physicalPostalCode: string;
  dateOfBirth: string;
  attestedAuthorized: true;
  attestedLocation: true;
  signatureName: string;
};

export function LocationTab({ location }: { location: LocationRow | null }) {
  const { pending, run } = useServerAction();

  const form = useForm<Values>({
    resolver: formResolver<Values>(locationDetailsSchema),
    defaultValues: {
      country: location?.country || "India",
      state: location?.state ?? "",
      city: location?.city ?? "",
      postalCode: location?.postal_code ?? "",
      physicalSame: location?.physical_same ?? true,
      physicalCountry: location?.physical_country || "India",
      physicalState: location?.physical_state ?? "",
      physicalCity: location?.physical_city ?? "",
      physicalPostalCode: location?.physical_postal_code ?? "",
      dateOfBirth: location?.date_of_birth ?? "",
      attestedAuthorized: location?.attested_authorized ?? false,
      attestedLocation: location?.attested_location ?? false,
      signatureName: location?.signature_name ?? "",
    } as Values,
    mode: "onBlur",
  });

  const physicalSame = form.watch("physicalSame");

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(() => saveLocationDetailsAction(values), { errorTitle: "Save failed" });
    if (result?.ok) toastSuccess("Location & work authorization saved");
  });

  const countryOptions = COUNTRIES.map((country) => (
    <option key={country.code} value={country.name}>
      {country.name}
    </option>
  ));

  return (
    <FormSection
      title="Location & work authorization"
      description={
        location?.work_auth_verified_at
          ? `Where you are legally authorized to work. Last verified: ${formatShortDate(location.work_auth_verified_at)}`
          : "Where you are legally authorized to work."
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-3 text-base font-semibold tracking-tight">Home address</legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Country" required error={form.formState.errors.country?.message} htmlFor="country">
              <Select id="country" {...form.register("country")}>
                {countryOptions}
              </Select>
            </Field>
            <Field label="State / Province / Region" required error={form.formState.errors.state?.message} htmlFor="state">
              <Input id="state" {...form.register("state")} />
            </Field>
            <Field label="City" required error={form.formState.errors.city?.message} htmlFor="city">
              <Input id="city" {...form.register("city")} />
            </Field>
            <Field label="Postal code" error={form.formState.errors.postalCode?.message} htmlFor="postalCode">
              <Input id="postalCode" {...form.register("postalCode")} />
            </Field>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-3 text-base font-semibold tracking-tight">Work location</legend>
          <Checkbox
            label="Same as my location of residence"
            {...form.register("physicalSame")}
          />
          {!physicalSame ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Country" required error={form.formState.errors.physicalCountry?.message} htmlFor="physicalCountry">
                <Select id="physicalCountry" {...form.register("physicalCountry")}>
                  {countryOptions}
                </Select>
              </Field>
              <Field label="State / Province / Region" required error={form.formState.errors.physicalState?.message} htmlFor="physicalState">
                <Input id="physicalState" {...form.register("physicalState")} />
              </Field>
              <Field label="City" required error={form.formState.errors.physicalCity?.message} htmlFor="physicalCity">
                <Input id="physicalCity" {...form.register("physicalCity")} />
              </Field>
              <Field label="Postal code" error={form.formState.errors.physicalPostalCode?.message} htmlFor="physicalPostalCode">
                <Input id="physicalPostalCode" {...form.register("physicalPostalCode")} />
              </Field>
            </div>
          ) : null}
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-3 text-base font-semibold tracking-tight">Work authorization</legend>
          <Field label="Date of birth" required error={form.formState.errors.dateOfBirth?.message} htmlFor="dateOfBirth">
            <Controller control={form.control} name="dateOfBirth" render={({ field }) => (
              <DatePicker {...field} id="dateOfBirth" label="date of birth" max={localDateOnly(new Date())} />
            )} />
          </Field>
          <Checkbox
            label="I confirm that I am legally authorized to work from my country of residence, and that the information above is accurate."
            error={form.formState.errors.attestedAuthorized?.message}
            {...form.register("attestedAuthorized")}
          />
          <Checkbox
            label="I confirm that my physical working location is where I will be working from, and I agree to notify Dusker in writing prior to any change."
            error={form.formState.errors.attestedLocation?.message}
            {...form.register("attestedLocation")}
          />
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-3 text-base font-semibold tracking-tight">Digital signature</legend>
          <Field
            label="Full legal name (signature)"
            required
            hint="Typing your name acts as your legal signature, dated on save."
            error={form.formState.errors.signatureName?.message}
            htmlFor="signatureName"
          >
            <Input id="signatureName" autoComplete="name" {...form.register("signatureName")} />
          </Field>
        </fieldset>

        <div>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save location & authorization"}
          </Button>
        </div>
      </form>
    </FormSection>
  );
}
