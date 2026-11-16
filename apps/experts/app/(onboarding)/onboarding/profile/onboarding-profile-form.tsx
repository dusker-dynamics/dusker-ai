"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  educationSchema,
  onboardingProfileSchema,
  workExperienceSchema,
} from "@repo/experts-shared/schemas";
import { formatShortDate } from "@repo/experts-shared/format";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/inputs";
import { Spinner } from "@/components/ui/primitives";
import { EntitySection, type EntityRow } from "@/components/profile/entity-section";
import { toastError, toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { formResolver } from "@/lib/forms";
import { saveOnboardingProfileAction } from "@/app/(onboarding)/onboarding/actions";
import { uploadResumeAction } from "@/app/(user)/profile/actions";
import type { ResumeRow } from "@/types/profile";

type Values = z.input<typeof onboardingProfileSchema>;

type Props = {
  fullName: string;
  email: string;
  linkedinUrl: string;
  linkedinNoAccount: boolean;
  noResume: boolean;
  activeResume: ResumeRow | null;
  education: EntityRow[];
  workExperience: EntityRow[];
};

export function OnboardingProfileForm({
  fullName,
  email,
  linkedinUrl,
  linkedinNoAccount,
  noResume,
  activeResume,
  education,
  workExperience,
}: Props) {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const inputId = "onboarding-resume-input";
  const [resume, setResume] = useState<ResumeRow | null>(activeResume);

  const form = useForm<Values>({
    resolver: zodResolver(onboardingProfileSchema),
    defaultValues: {
      fullName,
      linkedinUrl,
      linkedinNoAccount,
      noResume,
    },
    mode: "onBlur",
  });

  const noLinkedin = form.watch("linkedinNoAccount");
  const noResumeChecked = form.watch("noResume");
  const [resumeMissing, setResumeMissing] = useState(false);

  const onUpload = async (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.set("file", file);
    const result = await run(() => uploadResumeAction(formData), { errorTitle: "Upload failed" });
    if (result?.ok) {
      toastSuccess("Resume uploaded");
      // A resume replaces the "no resume yet" choice.
      form.setValue("noResume", false);
      setResumeMissing(false);
      // Refresh-safe optimistic row: details arrive from the server after refresh.
      setResume((previous) =>
        previous ?? {
          id: `local-${Date.now()}`,
          original_name: file.name,
          size_bytes: file.size,
          is_active: true,
          uploaded_at: new Date().toISOString(),
          path: "",
        },
      );
    }
  };

  const onSubmit = form.handleSubmit(async (values) => {
    if (!resume && !values.noResume) {
      setResumeMissing(true);
      toastError("Resume required", "Upload your resume, or confirm below that you don't have one.");
      return;
    }
    setResumeMissing(false);
    const result = await run(() => saveOnboardingProfileAction(values), { errorTitle: "Save failed" });
    if (result?.ok) {
      router.push("/onboarding/phone");
      router.refresh();
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <Field label="Full legal name" required error={form.formState.errors.fullName?.message} htmlFor="onbFullName">
          <Input id="onbFullName" autoComplete="name" {...form.register("fullName")} />
        </Field>
        <Field label="Email" hint="This is your sign-in email." htmlFor="onbEmail">
          <Input id="onbEmail" value={email} disabled />
        </Field>

        {!noLinkedin ? (
          <Field
            label="LinkedIn URL"
            required
            error={form.formState.errors.linkedinUrl?.message}
            htmlFor="onbLinkedin"
          >
            <Input
              id="onbLinkedin"
              type="url"
              placeholder="https://linkedin.com/in/you"
              {...form.register("linkedinUrl")}
            />
          </Field>
        ) : null}
        <Checkbox label="I don't have a LinkedIn" {...form.register("linkedinNoAccount")} />
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium">
          Resume <span className="text-destructive">*</span>
        </p>
        {resume ? (
          <div className="flex items-center justify-between rounded-control border border-border px-3.5 py-3">
            <div>
              <p className="text-sm font-medium">{resume.original_name}</p>
              <p className="text-[13px] text-muted-foreground">
                Uploaded on {formatShortDate(resume.uploaded_at)} ·{" "}
                {(resume.size_bytes / (1024 * 1024)).toFixed(2)}MB
              </p>
            </div>
            <label
              htmlFor={inputId}
              className="inline-flex h-9 cursor-pointer items-center rounded-control border border-border-strong px-3 text-[13px] font-medium hover:bg-surface-hover"
            >
              Replace
            </label>
          </div>
        ) : (
          <>
            <label
              htmlFor={inputId}
              className={
                "flex min-h-16 cursor-pointer items-center justify-center rounded-control border border-dashed px-4 py-3 text-sm hover:bg-surface " +
                (resumeMissing
                  ? "border-destructive text-foreground"
                  : "border-border-strong text-muted-foreground")
              }
            >
              {pending ? <Spinner /> : "Upload resume (PDF, up to 5MB)"}
            </label>
            <Checkbox
              label="I don't have a resume right now"
              {...form.register("noResume")}
              onChange={(event) => {
                form.register("noResume").onChange(event);
                setResumeMissing(false);
              }}
            />
            {noResumeChecked ? (
              <p className="text-[13px] text-subtle-foreground">
                No problem — you can upload one later from your profile.
              </p>
            ) : resumeMissing ? (
              <p className="text-[13px] text-destructive">
                Upload your resume, or confirm you don't have one to continue.
              </p>
            ) : null}
          </>
        )}
        <input
          id={inputId}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(event) => {
            void onUpload(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      <EntitySection
        title="Work experience"
        addLabel="Add work experience"
        table="work_experience"
        schema={workExperienceSchema}
        items={workExperience}
        titleOf={(item) => `${String(item.role ?? "")} at ${String(item.company ?? "")}`}
        subtitleOf={(item) =>
          `${String(item.start_year ?? "")}–${item.end_year ? String(item.end_year) : "Present"}${item.city ? ` · ${String(item.city)}` : ""}`
        }
        fields={[
          { name: "company", label: "Company", type: "text", required: true, placeholder: "Company name" },
          { name: "role", label: "Role", type: "text", required: true, placeholder: "Software Engineer" },
          { name: "startYear", label: "Start year", type: "year", required: true },
          { name: "endYear", label: "End year", type: "endYear" },
          { name: "city", label: "City", type: "text", placeholder: "Ajmer" },
          { name: "country", label: "Country", type: "text", placeholder: "India" },
          { name: "description", label: "Description", type: "textarea", wide: true, placeholder: "What did you work on?" },
        ]}
      />

      <EntitySection
        title="Education"
        addLabel="Add education"
        table="education"
        schema={educationSchema}
        items={education}
        titleOf={(item) => String(item.school ?? "")}
        subtitleOf={(item) =>
          `${String(item.degree ?? "")} · ${String(item.start_year ?? "")}–${String(item.end_year ?? "")}`
        }
        fields={[
          { name: "school", label: "School", type: "text", required: true, placeholder: "IIT Delhi" },
          { name: "degree", label: "Degree", type: "text", required: true, placeholder: "B.Tech, Computer Science" },
          { name: "startYear", label: "Start year", type: "year", required: true },
          { name: "endYear", label: "End year", type: "year", required: true },
          { name: "major", label: "Major", type: "text", placeholder: "Computer Science" },
          { name: "gpa", label: "GPA", type: "number", placeholder: "8.7" },
        ]}
      />

      <div className="flex items-center gap-3">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving…" : "Save & continue"}
        </Button>
        <span className="text-[13px] text-subtle-foreground">
          Work experience and education are optional.
        </span>
      </div>
    </form>
  );
}
