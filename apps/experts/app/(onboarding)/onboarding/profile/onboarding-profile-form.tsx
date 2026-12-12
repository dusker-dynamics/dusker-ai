"use client";

import { useRef, useState } from "react";
import { withReturnPath } from "@/lib/navigation";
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
import { resumeUploadError } from "@repo/experts-shared/constants";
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
  next?: string;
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
  next,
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
  const { pending, run, error } = useServerAction();
  const fileInput = useRef<HTMLInputElement>(null);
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
    const uploadError = resumeUploadError(file);
    if (uploadError) {
      toastError("Upload failed", uploadError);
      return;
    }
    const formData = new FormData();
    formData.set("file", file);
    const result = await run(() => uploadResumeAction(formData), { errorTitle: "Upload failed" });
    if (result?.ok) {
      toastSuccess("Resume uploaded");
      // A resume replaces the "no resume yet" choice.
      form.setValue("noResume", false);
      setResumeMissing(false);
      if (result.resume) setResume(result.resume);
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
      router.push(withReturnPath("/onboarding/phone", next));
      router.refresh();
    }
  });

  return (
    <div className="flex flex-col gap-8">
    <form id="onboarding-profile" onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      {error ? <p role="alert" className="rounded-control border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p> : null}
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        <Field label="Full legal name" required error={form.formState.errors.fullName?.message} htmlFor="onbFullName">
          <Input id="onbFullName" autoComplete="name" {...form.register("fullName")} />
        </Field>
        <Field label="Email" hint="This is your sign-in email." htmlFor="onbEmail">
          <Input id="onbEmail" value={email} disabled />
        </Field>
      </div>
      <div className="flex flex-col gap-3">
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

      <section className="flex min-w-0 flex-col gap-3 border-t border-border pt-6" aria-labelledby="onboarding-resume">
        <h2 id="onboarding-resume" className="text-base font-medium">Resume</h2>
        {resume ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-border px-3.5 py-3">
            <div className="min-w-0">
              <p className="break-all text-sm font-medium">{resume.original_name}</p>
              <p className="text-[13px] text-muted-foreground">
                Uploaded on {formatShortDate(resume.uploaded_at)} ·{" "}
                {(resume.size_bytes / (1024 * 1024)).toFixed(2)}MB
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              type="button"
              disabled={pending}
              onClick={() => fileInput.current?.click()}
            >
              Replace
            </Button>
          </div>
        ) : (
          <>
            <button
              type="button" disabled={pending} onClick={() => fileInput.current?.click()}
              aria-label="Upload resume (PDF, up to 4 MiB)"
              aria-describedby={resumeMissing ? "onboarding-resume-error" : undefined}
              className={
                "flex min-h-16 cursor-pointer items-center justify-center rounded-control border border-dashed px-4 py-3 text-sm hover:bg-surface " +
                (resumeMissing
                  ? "border-destructive text-foreground"
                  : "border-border-strong text-muted-foreground")
              }
            >
              {pending ? <Spinner /> : "Upload resume (PDF, up to 4 MiB)"}
            </button>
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
              <p id="onboarding-resume-error" role="alert" className="text-sm text-destructive">
                Upload your resume, or confirm you don't have one to continue.
              </p>
            ) : null}
          </>
        )}
        <input
          ref={fileInput}
          id={inputId}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(event) => {
            void onUpload(event.target.files);
            event.target.value = "";
          }}
        />
      </section>
    </form>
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
          { name: "company", label: "Company", type: "text", required: true },
          { name: "role", label: "Role", type: "text", required: true },
          { name: "startYear", label: "Start year", type: "year", required: true },
          { name: "endYear", label: "End year", type: "endYear" },
          { name: "city", label: "City", type: "text" },
          { name: "country", label: "Country", type: "text" },
          { name: "description", label: "Description", type: "textarea", wide: true },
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
          { name: "school", label: "School", type: "text", required: true },
          { name: "degree", label: "Degree", type: "text", required: true },
          { name: "startYear", label: "Start year", type: "year", required: true },
          { name: "endYear", label: "End year", type: "year", required: true },
          { name: "major", label: "Major", type: "text" },
          { name: "gpa", label: "GPA", type: "number" },
        ]}
      />

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" form="onboarding-profile" size="lg" disabled={pending}>
          {pending ? "Saving…" : "Save & continue"}
        </Button>
        <span className="text-[13px] text-subtle-foreground">
          Work experience and education are optional.
        </span>
      </div>
    </div>
  );
}
