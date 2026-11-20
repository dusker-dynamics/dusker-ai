"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { communicationsSchema } from "@repo/experts-shared/schemas";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormSection } from "@/components/ui/field";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { formResolver } from "@/lib/forms";
import { saveCommunicationsAction } from "@/app/(user)/profile/actions";
import type { CommunicationPrefsRow } from "@/types/profile";

type Values = z.input<typeof communicationsSchema>;

export function CommunicationsTab({
  prefs,
}: {
  prefs: CommunicationPrefsRow | null;
}) {
  const { pending, run } = useServerAction();

  const form = useForm<Values>({
    resolver: formResolver<Values>(communicationsSchema),
    defaultValues: {
      lookingForWork: prefs?.looking_for_work ?? true,
      channelEmail: prefs?.channel_email ?? true,
      channelSms: prefs?.channel_sms ?? false,
      typeFullTime: prefs?.type_full_time ?? true,
      typePartTime: prefs?.type_part_time ?? true,
      typeReferral: prefs?.type_referral ?? false,
      notifyJobs: prefs?.notify_jobs ?? true,
      notifyUpdates: prefs?.notify_updates ?? true,
      unsubscribeAll: prefs?.unsubscribe_all ?? false,
    } as Values,
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(() => saveCommunicationsAction(values), {
      errorTitle: "Save failed",
    });
    if (result?.ok) toastSuccess("Communication settings saved");
  });

  return (
    <FormSection
      title="Communications"
      description="Choose what we may contact you about and through which channels."
    >
      <form
        onSubmit={onSubmit}
        noValidate
        className="flex max-w-2xl flex-col gap-8"
      >
        <Checkbox
          label="I'm currently looking for work"
          {...form.register("lookingForWork")}
        />

        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-medium">Channels</legend>
          <div className="flex flex-col">
            <Checkbox label="Email" {...form.register("channelEmail")} />
            <Checkbox
              label="SMS (requires a verified +91 phone number)"
              {...form.register("channelSms")}
            />
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-medium">
            Opportunity types
          </legend>
          <div className="flex flex-col">
            <Checkbox
              label="Full-time roles"
              {...form.register("typeFullTime")}
            />
            <Checkbox
              label="Part-time / project work"
              {...form.register("typePartTime")}
            />
            <Checkbox
              label="Referral programs"
              {...form.register("typeReferral")}
            />
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-medium">Notifications</legend>
          <div className="flex flex-col">
            <Checkbox
              label="New jobs matching my profile"
              {...form.register("notifyJobs")}
            />
            <Checkbox
              label="Updates about my applications"
              {...form.register("notifyUpdates")}
            />
          </div>
        </fieldset>

        <Checkbox
          label="Unsubscribe from all marketing and notifications (required notices excepted)"
          {...form.register("unsubscribeAll")}
        />

        <div>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save communication settings"}
          </Button>
        </div>
      </form>
    </FormSection>
  );
}
