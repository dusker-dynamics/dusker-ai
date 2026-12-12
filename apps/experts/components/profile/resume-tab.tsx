"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import {
  awardSchema,
  certificationSchema,
  codingProfilesSchema,
  educationSchema,
  personalInfoSchema,
  profileLinkSchema,
  projectSchema,
  publicationSchema,
  summarySchema,
  workExperienceSchema,
} from "@repo/experts-shared/schemas";
import { formResolver } from "@/lib/forms";
import { formatShortDate } from "@repo/experts-shared/format";
import { Button, buttonClass } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FormSection } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/inputs";
import { PhoneInput } from "@/components/ui/phone-input";
import { Badge } from "@/components/ui/primitives";
import {
  EntitySection,
  type EntityRow,
} from "./entity-section";
import {
  addHobbyAction,
  addLanguageAction,
  addSkillAction,
  removeHobbyAction,
  removeLanguageAction,
  removeResumeAction,
  removeSkillAction,
  saveCodingProfilesAction,
  savePersonalInfoAction,
  saveSummaryAction,
  setActiveResumeAction,
  uploadResumeAction,
} from "@/app/(user)/profile/actions";
import { ChipInput } from "@/components/ui/chip-input";
import { HOBBY_PRESETS, resumeUploadError } from "@repo/experts-shared/constants";
import { toastError, toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import type { z } from "zod";
import type { ProfileRow, ResumeRow } from "@/types/profile";

type PersonalValues = z.input<typeof personalInfoSchema>;
type SummaryValues = z.input<typeof summarySchema>;
type CodingValues = z.input<typeof codingProfilesSchema>;

export const RESUME_SECTIONS = [
  { id: "section-personal", label: "Personal info" },
  { id: "section-resume", label: "Resume" },
  { id: "section-summary", label: "Summary" },
  { id: "section-education", label: "Education" },
  { id: "section-work_experience", label: "Work experience" },
  { id: "section-projects", label: "Projects" },
  { id: "section-publications", label: "Publications" },
  { id: "section-certifications", label: "Certifications" },
  { id: "section-awards", label: "Awards" },
  { id: "section-coding_profiles", label: "Coding profiles" },
  { id: "section-profile_links", label: "Links" },
  { id: "section-skills", label: "Skills" },
  { id: "section-languages", label: "Languages" },
  { id: "section-hobbies", label: "Hobbies" },
] as const;

export function ResumeTab({ bundle }: { bundle: ProfileBundleInput }) {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[180px_minmax(0,1fr)]">
      <ScrollSpy items={RESUME_SECTIONS} />
      <div className="flex min-w-0 flex-col gap-6 [&>section+section]:border-t [&>section+section]:border-border [&>section+section]:pt-6">
        <PersonalInfoForm profile={bundle.profile} />
        <ResumeSection resumes={bundle.resumes} />
        <SummaryForm initial={bundle.profile.summary ?? ""} />

        <EntitySection
          title="Education"
          addLabel="Add education"
          table="education"
          schema={educationSchema}
          items={bundle.education}
          titleOf={(item) => String(item.school ?? "")}
          subtitleOf={(item) =>
            `${String(item.degree ?? "")} · ${String(item.start_year ?? "")}–${String(item.end_year ?? "")}`
          }
          fields={[
            { name: "school", label: "School", type: "text", required: true },
            { name: "degree", label: "Degree", type: "text", required: true },
            {
              name: "startYear",
              label: "Start year",
              type: "year",
              required: true,
            },
            {
              name: "endYear",
              label: "End year",
              type: "year",
              required: true,
            },
            { name: "major", label: "Major", type: "text" },
            { name: "gpa", label: "GPA", type: "number" },
          ]}
        />

        <EntitySection
          title="Work experience"
          addLabel="Add work experience"
          table="work_experience"
          schema={workExperienceSchema}
          items={bundle.work_experience}
          titleOf={(item) =>
            `${String(item.role ?? "")} at ${String(item.company ?? "")}`
          }
          subtitleOf={(item) =>
            `${String(item.start_year ?? "")}–${item.end_year ? String(item.end_year) : "Present"}${item.city ? ` · ${String(item.city)}` : ""}`
          }
          fields={[
            { name: "company", label: "Company", type: "text", required: true },
            { name: "role", label: "Role", type: "text", required: true },
            {
              name: "startYear",
              label: "Start year",
              type: "year",
              required: true,
            },
            { name: "endYear", label: "End year", type: "endYear" },
            { name: "city", label: "City", type: "text" },
            { name: "country", label: "Country", type: "text" },
            {
              name: "description",
              label: "Description",
              type: "textarea",
              wide: true,
            },
          ]}
        />

        <EntitySection
          title="Projects"
          addLabel="Add project"
          table="projects"
          schema={projectSchema}
          items={bundle.projects}
          titleOf={(item) => String(item.name ?? "")}
          subtitleOf={(item) =>
            `${String(item.start_year ?? "")}–${item.end_year ? String(item.end_year) : "Present"}`
          }
          fields={[
            {
              name: "name",
              label: "Project name",
              type: "text",
              required: true,
            },
            {
              name: "startYear",
              label: "Start year",
              type: "year",
              required: true,
            },
            { name: "endYear", label: "End year", type: "endYear" },
            {
              name: "description",
              label: "Description",
              type: "textarea",
              wide: true,
            },
          ]}
        />

        <EntitySection
          title="Publications"
          addLabel="Add publication"
          table="publications"
          schema={publicationSchema}
          items={bundle.publications}
          titleOf={(item) => String(item.title ?? "")}
          subtitleOf={(item) =>
            [item.venue ? String(item.venue) : "", String(item.year ?? "")]
              .filter(Boolean)
              .join(" · ")
          }
          fields={[
            { name: "title", label: "Title", type: "text", required: true },
            { name: "venue", label: "Venue / publisher", type: "text" },
            { name: "year", label: "Year", type: "year", required: true },
            {
              name: "link",
              label: "Link",
              type: "url",
              placeholder: "https://",
            },
            {
              name: "description",
              label: "Description",
              type: "textarea",
              wide: true,
            },
          ]}
        />

        <EntitySection
          title="Certifications"
          addLabel="Add certification"
          table="certifications"
          schema={certificationSchema}
          items={bundle.certifications}
          titleOf={(item) => String(item.name ?? "")}
          subtitleOf={(item) =>
            [item.issuer ? String(item.issuer) : "", String(item.year ?? "")]
              .filter(Boolean)
              .join(" · ")
          }
          fields={[
            { name: "name", label: "Name", type: "text", required: true },
            { name: "issuer", label: "Issuer", type: "text" },
            { name: "year", label: "Year", type: "year", required: true },
            {
              name: "link",
              label: "Link",
              type: "url",
              placeholder: "https://",
            },
          ]}
        />

        <EntitySection
          title="Awards"
          addLabel="Add award"
          table="awards"
          schema={awardSchema}
          items={bundle.awards}
          titleOf={(item) => String(item.title ?? "")}
          subtitleOf={(item) =>
            [item.issuer ? String(item.issuer) : "", String(item.year ?? "")]
              .filter(Boolean)
              .join(" · ")
          }
          fields={[
            { name: "title", label: "Title", type: "text", required: true },
            { name: "issuer", label: "Issuer", type: "text" },
            { name: "year", label: "Year", type: "year", required: true },
            {
              name: "description",
              label: "Description",
              type: "textarea",
              wide: true,
            },
          ]}
        />

        <CodingProfilesForm initial={bundle.coding_profiles[0] ?? null} />

        <EntitySection
          title="Links"
          addLabel="Add more links"
          table="profile_links"
          schema={profileLinkSchema}
          items={bundle.profile_links}
          titleOf={(item) =>
            item.label
              ? String(item.label)
              : item.kind === "portfolio"
                ? "Portfolio"
                : "Other link"
          }
          subtitleOf={(item) => String(item.url ?? "")}
          fields={[
            {
              name: "kind",
              label: "Type",
              type: "select",
              required: true,
              options: [
                { value: "portfolio", label: "Portfolio" },
                { value: "other", label: "Other" },
              ],
            },
            { name: "label", label: "Label (optional)", type: "text" },
            {
              name: "url",
              label: "URL",
              type: "url",
              required: true,
              placeholder: "https://",
            },
          ]}
        />

        <NamedChipsSection
          title="Skills"
          hint="Type a skill and press Enter."
          items={bundle.skills.map((row) => ({
            id: String(row.id),
            name: String(row.name),
          }))}
          onAdd={addSkillAction}
          onRemove={removeSkillAction}
        />

        <LanguagesSection items={bundle.languages} />

        <NamedChipsSection
          title="Hobbies"
          hint="What do you enjoy outside of work?"
          suggestions={HOBBY_PRESETS}
          items={bundle.hobbies.map((row) => ({
            id: String(row.id),
            name: String(row.name),
          }))}
          onAdd={addHobbyAction}
          onRemove={removeHobbyAction}
        />
      </div>
    </div>
  );
}

export type ProfileBundleInput = {
  profile: ProfileRow;
  resumes: ResumeRow[];
  education: EntityRow[];
  work_experience: EntityRow[];
  projects: EntityRow[];
  publications: EntityRow[];
  certifications: EntityRow[];
  awards: EntityRow[];
  coding_profiles: EntityRow[];
  profile_links: EntityRow[];
  skills: EntityRow[];
  languages: EntityRow[];
  hobbies: EntityRow[];
};

/* ------------------------------------------------------------------ */

function ScrollSpy({
  items,
}: {
  items: ReadonlyArray<{ id: string; label: string }>;
}) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    for (const item of items) {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="Resume sections" className="min-w-0">
      <div className="lg:hidden">
        <Field label="Jump to section" htmlFor="resume-section">
          <Select id="resume-section" value={active} onChange={(event) => {
            setActive(event.target.value);
            window.location.hash = event.target.value;
          }}>
            {items.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </Select>
        </Field>
      </div>
      <ul className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] flex-col gap-1 overflow-y-auto lg:flex">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? "location" : undefined}
              className={`block rounded-control px-3 py-1.5 text-sm transition-colors ${
                active === item.id
                  ? "bg-surface-hover font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function PersonalInfoForm({ profile }: { profile: ProfileRow }) {
  const { pending, run } = useServerAction();

  const form = useForm<PersonalValues>({
    resolver: formResolver<PersonalValues>(personalInfoSchema),
    defaultValues: {
      fullName: profile.full_name ?? "",
      phone: profile.phone ?? "",
      linkedinUrl: profile.linkedin_url ?? "",
      linkedinNoAccount: profile.linkedin_no_account ?? false,
    },
    mode: "onBlur",
  });

  const noLinkedin = form.watch("linkedinNoAccount");

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(() => savePersonalInfoAction(values), {
      errorTitle: "Save failed",
    });
    if (result?.ok) toastSuccess("Personal info saved");
  });

  return (
    <FormSection
      id="section-personal"
      title="Personal info"
      description="This is how you appear to Dusker's recruiting team."
    >
      <form
        onSubmit={onSubmit}
        noValidate
        className="flex scroll-mt-20 flex-col gap-4"
      >
        <Field
          label="Full legal name"
          required
          error={form.formState.errors.fullName?.message}
          htmlFor="fullName"
        >
          <Input
            id="fullName"
            autoComplete="name"
            {...form.register("fullName")}
          />
        </Field>
        <Field
          label="Email"
          hint="Request an email change in Account."
          htmlFor="email"
        >
          <Input id="email" value={profile.email} disabled />
        </Field>
        <Field
          label="Phone number"
          required
          hint={
            profile.phone_verified_at
              ? `Verified ${formatShortDate(profile.phone_verified_at)}`
              : "Verify it from the Home tasks to start applying."
          }
          error={form.formState.errors.phone?.message}
          htmlFor="phone"
        >
          <Controller
            control={form.control}
            name="phone"
            render={({ field }) => (
              <PhoneInput
                id="phone"
                name={field.name}
                ref={field.ref}
                value={field.value ?? ""}
                onBlur={field.onBlur}
                onValueChange={field.onChange}
                invalid={Boolean(form.formState.errors.phone)}
              />
            )}
          />
        </Field>
        {!noLinkedin ? (
          <Field
            label="LinkedIn URL"
            required
            error={form.formState.errors.linkedinUrl?.message}
            htmlFor="linkedinUrl"
          >
            <Input
              id="linkedinUrl"
              type="url"
              placeholder="https://linkedin.com/in/you"
              {...form.register("linkedinUrl")}
            />
          </Field>
        ) : null}
        <Checkbox
          label="I don't have a LinkedIn"
          {...form.register("linkedinNoAccount")}
        />
        <div>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Saving…" : "Save personal info"}
          </Button>
        </div>
      </form>
    </FormSection>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function ResumeSection({ resumes }: { resumes: ResumeRow[] }) {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const fileInput = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<ResumeRow[]>(resumes);
  const [serverRows, setServerRows] = useState<ResumeRow[]>(resumes);

  // Adopt refreshed server data after router.refresh() without an effect.
  if (resumes !== serverRows) {
    setServerRows(resumes);
    setRows(resumes);
  }

  const ordered = [...rows].sort(
    (a, b) => Date.parse(b.uploaded_at) - Date.parse(a.uploaded_at),
  );
  const active = ordered.find((resume) => resume.is_active) ?? null;
  const previous = active
    ? ordered.filter((resume) => resume.id !== active.id)
    : ordered;

  const onFile = async (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    const uploadError = resumeUploadError(file);
    if (uploadError) {
      toastError("Upload failed", uploadError);
      return;
    }
    const formData = new FormData();
    formData.set("file", file);
    const result = await run(() => uploadResumeAction(formData), {
      errorTitle: "Upload failed",
    });
    if (result?.ok && result.resume) {
      const uploaded = result.resume;
      setRows((prev) => [
        uploaded,
        ...prev.map((row) => ({ ...row, is_active: false })),
      ]);
      toastSuccess("Resume uploaded");
      router.refresh();
    }
  };

  const remove = async (resume: ResumeRow) => {
    const result = await run(() => removeResumeAction(resume.id), {
      errorTitle: "Remove failed",
    });
    if (!result?.ok) return;
    setRows((prev) => {
      const remaining = prev.filter((row) => row.id !== resume.id);
      if (remaining.some((row) => row.is_active) || remaining.length === 0) {
        return remaining;
      }
      const latest = [...remaining].sort(
        (a, b) => Date.parse(b.uploaded_at) - Date.parse(a.uploaded_at),
      )[0];
      return remaining.map((row) => ({
        ...row,
        is_active: row.id === latest?.id,
      }));
    });
    toastSuccess("Resume removed");
    router.refresh();
  };

  const activate = async (resume: ResumeRow) => {
    const result = await run(() => setActiveResumeAction(resume.id), {
      errorTitle: "Could not switch resume",
    });
    if (!result?.ok) return;
    setRows((prev) =>
      prev.map((row) => ({ ...row, is_active: row.id === resume.id })),
    );
    toastSuccess("Active resume updated");
    router.refresh();
  };

  return (
    <FormSection
      id="section-resume"
      title="Resume"
      description="PDF, up to 4 MiB. The active resume is attached to every application."
    >
      <div className="flex flex-col gap-3">
        {active ? (
          <div className="flex flex-col gap-3 rounded-panel border border-border bg-surface-raised px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-medium">
                  {active.original_name}
                </p>
                <Badge tone="success">Active</Badge>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Uploaded on {formatShortDate(active.uploaded_at)} ·{" "}
                {formatFileSize(active.size_bytes)}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <a
                href={`/api/resumes/${active.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass("secondary", "sm")}
              >
                View
              </a>
              <Button variant="secondary" size="sm" disabled={pending} onClick={() => fileInput.current?.click()}>
                Replace
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive"
                disabled={pending}
                onClick={() => void remove(active)}
              >
                Remove
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="secondary" className="self-start" disabled={pending} onClick={() => fileInput.current?.click()}>
            {pending ? "Uploading…" : "Upload resume (PDF)"}
          </Button>
        )}

        {previous.length > 0 ? (
          <div className="flex flex-col gap-2 rounded-panel border border-border px-4 py-3.5">
            <p className="text-sm font-medium">Previous versions</p>
            <ul className="flex flex-col divide-y divide-border">
              {previous.map((resume) => (
                <li
                  key={resume.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {resume.original_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatShortDate(resume.uploaded_at)} ·{" "}
                      {formatFileSize(resume.size_bytes)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <a
                      href={`/api/resumes/${resume.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClass("ghost", "sm")}
                    >
                      View
                    </a>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={pending}
                      onClick={() => void activate(resume)}
                    >
                      Use this version
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      disabled={pending}
                      onClick={() => void remove(resume)}
                    >
                      Remove
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <input
          ref={fileInput}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(event) => {
            void onFile(event.target.files);
            event.target.value = "";
          }}
        />
      </div>
    </FormSection>
  );
}

function SummaryForm({ initial }: { initial: string }) {
  const { pending, run } = useServerAction();

  const form = useForm<SummaryValues>({
    resolver: formResolver<SummaryValues>(summarySchema),
    defaultValues: { summary: initial },
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(() => saveSummaryAction(values), {
      errorTitle: "Save failed",
    });
    if (result?.ok) toastSuccess("Summary saved");
  });

  return (
    <FormSection
      id="section-summary"
      title="Summary"
      description="A short professional summary recruiters will read first."
    >
      <form
        onSubmit={onSubmit}
        noValidate
        className="flex scroll-mt-20 flex-col gap-3"
      >
        <Field
          label="Profile summary"
          error={form.formState.errors.summary?.message}
          htmlFor="summary"
        >
          <Textarea
            id="summary"
            rows={5}
            maxLength={2000}
            {...form.register("summary")}
          />
        </Field>
        <div>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Saving…" : "Save summary"}
          </Button>
        </div>
      </form>
    </FormSection>
  );
}

function CodingProfilesForm({ initial }: { initial: EntityRow | null }) {
  const { pending, run } = useServerAction();

  const form = useForm<CodingValues>({
    resolver: formResolver<CodingValues>(codingProfilesSchema),
    defaultValues: {
      hackerrank: String(initial?.hackerrank ?? ""),
      github: String(initial?.github ?? ""),
      codechef: String(initial?.codechef ?? ""),
      codeforces: String(initial?.codeforces ?? ""),
    },
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(() => saveCodingProfilesAction(values), {
      errorTitle: "Save failed",
    });
    if (result?.ok) toastSuccess("Coding profiles saved");
  });

  return (
    <FormSection
      id="section-coding_profiles"
      title="Coding profiles"
      description="Usernames only — no URLs."
    >
      <form
        onSubmit={onSubmit}
        noValidate
        className="grid scroll-mt-20 grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <Field label="HackerRank username" htmlFor="hackerrank">
          <Input id="hackerrank" {...form.register("hackerrank")} />
        </Field>
        <Field label="GitHub username" htmlFor="github">
          <Input
            id="github"
            placeholder="username"
            {...form.register("github")}
          />
        </Field>
        <Field label="CodeChef username" htmlFor="codechef">
          <Input id="codechef" {...form.register("codechef")} />
        </Field>
        <Field label="Codeforces username" htmlFor="codeforces">
          <Input id="codeforces" {...form.register("codeforces")} />
        </Field>
        <div className="sm:col-span-2">
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Saving…" : "Save coding profiles"}
          </Button>
        </div>
      </form>
    </FormSection>
  );
}

function NamedChipsSection({
  title,
  hint,
  suggestions,
  items,
  onAdd,
  onRemove,
}: {
  title: string;
  hint: string;
  suggestions?: readonly string[];
  items: Array<{ id: string; name: string }>;
  onAdd: (name: string) => Promise<{ ok: boolean; error?: string }>;
  onRemove: (id: string) => Promise<{ ok: boolean; error?: string }>;
}) {
  const [values, setValues] = useState(items.map((item) => item.name));
  const sectionId = `section-${title.toLowerCase()}`;

  const add = async (name: string) => {
    if (values.includes(name)) return;
    const result = await onAdd(name);
    if (result.ok) setValues((prev) => [...prev, name]);
    else toastError("Could not add", result.error);
  };

  const remove = async (name: string) => {
    const row = items.find((item) => item.name === name);
    if (!row) return;
    const result = await onRemove(row.id);
    if (result.ok) setValues((prev) => prev.filter((v) => v !== name));
    else toastError("Could not remove", result.error);
  };

  return (
    <FormSection id={sectionId} title={title} description={hint}>
        <ChipInput
          value={values}
          onChange={(next) => void syncValues(next)}
          suggestions={suggestions}
        />
    </FormSection>
  );

  function syncValues(next: string[]) {
    const added = next.find((v) => !values.includes(v));
    const removed = values.find((v) => !next.includes(v));
    if (added) void add(added);
    if (removed) void remove(removed);
  }
}

function LanguagesSection({ items }: { items: EntityRow[] }) {
  const [rows, setRows] = useState(
    items.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      proficiency: String(row.proficiency ?? "fluent"),
    })),
  );
  const [draft, setDraft] = useState("");
  const [proficiency, setProficiency] = useState("fluent");
  const { pending, run } = useServerAction();

  const onAdd = async () => {
    const name = draft.trim();
    if (!name) return;
    const result = await run(() => addLanguageAction(name, proficiency), {
      errorTitle: "Could not add",
    });
    if (result?.ok) {
      setRows((prev) => [
        ...prev,
        // Preserve the temporary row identity used by the existing language form.
        { id: `tmp-${Date.now()}`, name, proficiency },
      ]);
      setDraft("");
    }
  };

  const onRemove = async (id: string, name: string) => {
    const result = await run(() => removeLanguageAction(id), {
      errorTitle: "Could not remove",
    });
    if (result?.ok)
      setRows((prev) =>
        prev.filter((row) => row.name !== name || row.id !== id),
      );
  };

  return (
    <FormSection
      id="section-languages"
      title="Languages"
      description="What languages can you natively speak, read, and write?"
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Language name"
            aria-label="Language name"
            className="max-w-52"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void onAdd();
              }
            }}
          />
          <Select
            value={proficiency}
            onChange={(event) => setProficiency(event.target.value)}
            className="max-w-44"
            aria-label="Proficiency"
          >
            <option value="native">Native</option>
            <option value="fluent">Fluent</option>
            <option value="conversational">Conversational</option>
            <option value="basic">Basic</option>
          </Select>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void onAdd()}
            disabled={pending}
          >
            Add
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No languages added yet.
            </p>
          ) : null}
          {rows.map((row) => (
            <span
              key={`${row.id}-${row.name}`}
              className="inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-control bg-muted px-2 py-1 text-sm"
            >
              <span className="wrap-anywhere font-medium">{row.name}</span>
              <span className="text-muted-foreground">
                · {row.proficiency}
              </span>
              <button
                type="button"
                aria-label={`Remove ${row.name}`}
                onClick={() => void onRemove(row.id, row.name)}
                className="rounded p-0.5 text-muted-foreground hover:text-foreground"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>
    </FormSection>
  );
}
