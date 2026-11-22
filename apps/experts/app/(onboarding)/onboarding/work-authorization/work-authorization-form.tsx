"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { DatePicker } from "@/components/ui/date-picker";
import { locationDetailsSchema } from "@repo/experts-shared/schemas";
import { localDateOnly } from "@repo/experts-shared/date-only";
import { COUNTRIES } from "@repo/experts-shared/constants";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FormSection } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/inputs";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { formResolver } from "@/lib/forms";
import { completeWorkAuthorizationAction } from "@/app/(onboarding)/onboarding/actions";
import type { LocationRow } from "@/types/profile";
import { flowDestination } from "@/lib/navigation";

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

export function WorkAuthorizationForm({ location, next }: { location: LocationRow | null; next?: string }) {
  const router = useRouter();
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
    const result = await run(() => completeWorkAuthorizationAction(values), {
      errorTitle: "Save failed",
    });
    if (result?.ok) {
      toastSuccess("You're all set", "Your profile is ready. Continue with your application or workspace.");
      router.push(flowDestination(next));
      router.refresh();
    }
  });

  const countryOptions = COUNTRIES.map((country) => (
    <option key={country.code} value={country.name}>
      {country.name}
    </option>
  ));

  const signedOn = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <FormSection title="Location & work authorization">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
        <fieldset className="flex flex-col gap-4">
          <legend className="text-sm font-medium">Location of residence</legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Country" required error={form.formState.errors.country?.message} htmlFor="onbCountry">
              <Select id="onbCountry" {...form.register("country")}>
                {countryOptions}
              </Select>
            </Field>
            <Field label="State / Province / Region" required error={form.formState.errors.state?.message} htmlFor="onbState">
              <Input id="onbState" {...form.register("state")} />
            </Field>
            <Field label="City" required error={form.formState.errors.city?.message} htmlFor="onbCity">
              <Input id="onbCity" {...form.register("city")} />
            </Field>
            <Field label="Postal code" error={form.formState.errors.postalCode?.message} htmlFor="onbPostal">
              <Input id="onbPostal" {...form.register("postalCode")} />
            </Field>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="text-sm font-medium">Physical working location</legend>
          <Checkbox
            label="Same as my location of residence"
            {...form.register("physicalSame")}
          />
          {!physicalSame ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Country" required error={form.formState.errors.physicalCountry?.message} htmlFor="onbPhysCountry">
                <Select id="onbPhysCountry" {...form.register("physicalCountry")}>
                  {countryOptions}
                </Select>
              </Field>
              <Field label="State / Province / Region" required error={form.formState.errors.physicalState?.message} htmlFor="onbPhysState">
                <Input id="onbPhysState" {...form.register("physicalState")} />
              </Field>
              <Field label="City" required error={form.formState.errors.physicalCity?.message} htmlFor="onbPhysCity">
                <Input id="onbPhysCity" {...form.register("physicalCity")} />
              </Field>
              <Field label="Postal code" error={form.formState.errors.physicalPostalCode?.message} htmlFor="onbPhysPostal">
                <Input id="onbPhysPostal" {...form.register("physicalPostalCode")} />
              </Field>
            </div>
          ) : null}
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="text-sm font-medium">Legal attestation</legend>
          <Field label="Date of birth" required error={form.formState.errors.dateOfBirth?.message} htmlFor="onbDob">
            <Controller control={form.control} name="dateOfBirth" render={({ field }) => (
              <DatePicker {...field} id="onbDob" label="date of birth" max={localDateOnly(new Date())} />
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
          <legend className="text-sm font-medium">Digital signature</legend>
          <Field
            label="Full legal name (signature)"
            required
            hint={`Signing as of ${signedOn}. Typing your name acts as your legal signature.`}
            error={form.formState.errors.signatureName?.message}
            htmlFor="onbSignature"
          >
            <Input id="onbSignature" autoComplete="name" {...form.register("signatureName")} />
          </Field>
        </fieldset>

        <div>
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Saving…" : "Agree & continue"}
          </Button>
        </div>
      </form>
    </FormSection>
  );
}
