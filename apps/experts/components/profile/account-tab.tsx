"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { emailSchema } from "@repo/experts-shared/schemas";
import { initials } from "@repo/experts-shared/format";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, FormSection } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/inputs";
import { Badge } from "@/components/ui/primitives";
import { toastError, toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { formResolver } from "@/lib/forms";
import {
  changeEmailAction,
  requestDeletionAction,
  uploadAvatarAction,
} from "@/app/(user)/profile/actions";
import { resendEmailVerificationAction } from "@/app/(auth)/actions";
import type { ProfileRow } from "@/types/profile";

export function AccountTab({
  profile,
  pendingDeletion,
  justVerified,
}: {
  profile: ProfileRow;
  pendingDeletion: { id: string; reason: string | null } | null;
  justVerified?: boolean;
}) {
  const router = useRouter();
  const avatarAction = useServerAction();
  const verificationAction = useServerAction();
  const emailChangeAction = useServerAction();
  const deletionAction = useServerAction();
  const inputId = "avatar-file-input";

  const onAvatar = async (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.set("file", file);
    const result = await avatarAction.run(() => uploadAvatarAction(formData), { errorTitle: "Upload failed" });
    if (result?.ok) {
      toastSuccess("Avatar updated");
      router.refresh();
    }
  };

  const emailForm = useForm<{ email: string }>({
    resolver: formResolver<{ email: string }>(
      z.object({ email: emailSchema }),
    ),
    defaultValues: { email: "" },
    mode: "onBlur",
  });

  const onChangeEmail = emailForm.handleSubmit(async (values) => {
    const result = await emailChangeAction.run(() => changeEmailAction(values.email), { errorTitle: "Change email failed" });
    if (result?.ok) {
      toastSuccess(
        "Check your inbox",
        `We sent a confirmation link to ${values.email}. The change applies after you confirm.`,
      );
      emailForm.reset();
    }
  });

  const [deletionOpen, setDeletionOpen] = useState(false);
  const [resendState, setResendState] = useState<"idle" | "sent" | "error">("idle");

  const resendVerification = async () => {
    setResendState("idle");
    const result = await verificationAction.run(() => resendEmailVerificationAction(), {
      errorTitle: "Could not resend",
    });
    setResendState(result?.ok ? "sent" : "error");
  };

  const deletionForm = useForm<{ reason: string }>({
    resolver: formResolver<{ reason: string }>(
      z.object({
        reason: z
          .string()
          .trim()
          .min(5, "Tell us briefly why (at least 5 characters)")
          .max(1000),
      }),
    ),
    defaultValues: { reason: "" },
    mode: "onBlur",
  });

  const onDelete = deletionForm.handleSubmit(async (values) => {
    const result = await deletionAction.run(() => requestDeletionAction(values.reason), { errorTitle: "Request failed" });
    if (result?.ok) {
      toastSuccess("Deletion request sent", "An administrator will review it shortly.");
      setDeletionOpen(false);
      router.refresh();
    }
  });

  return (
    <div className="flex flex-col gap-8">
      <FormSection title="Avatar" description="PNG, JPG or GIF, up to 2MB. Shown next to your name.">
        <div className="flex items-center gap-4">
          {profile.avatar_path ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/api/avatar?p=${encodeURIComponent(profile.avatar_path)}`}
              alt="Your avatar"
              className="size-16 rounded-control object-cover"
            />
          ) : (
            <span className="flex size-16 items-center justify-center rounded-control bg-muted text-lg font-medium text-foreground">
              {initials(profile.full_name)}
            </span>
          )}
          <div className="flex items-center gap-2">
            <label
              htmlFor={inputId}
              className="inline-flex h-11 cursor-pointer items-center rounded-control border border-border-strong px-4 text-sm font-medium hover:bg-surface-hover"
            >
              {avatarAction.pending ? "Uploading…" : profile.avatar_path ? "Replace" : "Upload avatar"}
            </label>
            <input
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/gif"
              disabled={avatarAction.pending}
              className="sr-only"
              onChange={(event) => {
                void onAvatar(event.target.files);
                event.target.value = "";
              }}
            />
          </div>
        </div>
        {avatarAction.error ? <p role="alert" className="mt-2 text-sm text-destructive">{avatarAction.error}</p> : null}
      </FormSection>

      <FormSection
        title="Email"
        description="Your sign-in email is managed by the Dusker team. Request a change and confirm it from your inbox."
      >
        <div className="flex flex-col gap-3">
          {justVerified ? (
            <p className="rounded-control border border-success/40 bg-success/5 px-3.5 py-2.5 text-[13px] text-foreground">
              Email verified — thank you.
            </p>
          ) : null}
          <Field label="Current email" htmlFor="currentEmail">
            <Input id="currentEmail" value={profile.email} disabled />
          </Field>
          <div className="flex flex-wrap items-center gap-2">
            {profile.email_verified_at ? (
              <Badge tone="success">Verified</Badge>
            ) : (
              <>
                <Badge tone="warning">Not verified</Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resendVerification}
                  disabled={verificationAction.pending || emailChangeAction.pending}
                  aria-busy={verificationAction.pending}
                >
                  {verificationAction.pending ? "Sending…" : "Send verification email"}
                </Button>
              </>
            )}
          </div>
          {resendState === "sent" ? (
            <p className="text-[13px] text-muted-foreground">
              Verification email requested — check your inbox shortly.
            </p>
          ) : null}
          {resendState === "error" ? (
            <p role="alert" className="text-[13px] text-warning">
              {verificationAction.error ?? "Couldn't send right now. Wait a minute and try again."}
            </p>
          ) : null}
          <form onSubmit={onChangeEmail} noValidate className="flex flex-wrap items-start gap-3">
            <Field
              label="New email"
              required
              error={emailForm.formState.errors.email?.message}
              htmlFor="newEmail"
              className="w-full max-w-sm"
            >
              <Input id="newEmail" type="email" placeholder="you@example.com" {...emailForm.register("email")} />
            </Field>
            <div className="sm:pt-6">
              <Button variant="secondary" size="md" type="submit" disabled={emailChangeAction.pending || verificationAction.pending}>
                {emailChangeAction.pending ? "Requesting…" : "Request change"}
              </Button>
            </div>
          </form>
          {emailChangeAction.error ? <p role="alert" className="text-sm text-destructive">{emailChangeAction.error}</p> : null}
        </div>
      </FormSection>

      <FormSection
        title="Delete account"
        description="Deleting your account removes your profile and applications. An administrator processes the request."
      >
        {pendingDeletion ? (
          <div className="rounded-control border border-border px-3.5 py-3">
            <p className="text-sm font-medium">
              Deletion request pending <Badge tone="warning">Awaiting review</Badge>
            </p>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Requested on record{pendingDeletion.reason ? ` — “${pendingDeletion.reason}”` : ""}. Contact support to
              cancel.
            </p>
          </div>
        ) : (
          <Button variant="destructive" onClick={() => setDeletionOpen(true)}>
            Request account deletion
          </Button>
        )}
      </FormSection>

      <Dialog open={deletionOpen} onClose={() => { if (!deletionAction.pending) setDeletionOpen(false); }} title="Request account deletion">
        {deletionAction.error ? <p role="alert" className="text-sm text-destructive">{deletionAction.error}</p> : null}
        <form onSubmit={onDelete} noValidate className="flex flex-col gap-4">
          <Field
            label="Why are you leaving? (helps us improve)"
            required
            error={deletionForm.formState.errors.reason?.message}
            htmlFor="deletionReason"
          >
            <Textarea id="deletionReason" rows={3} {...deletionForm.register("reason")} />
          </Field>
          <p className="text-[13px] text-muted-foreground">
            This does not delete anything immediately — an administrator reviews every request.
          </p>
          <div className="flex items-center gap-2">
            <Button type="submit" variant="destructive" disabled={deletionAction.pending}>
              {deletionAction.pending ? "Sending…" : "Send request"}
            </Button>
            <Button variant="ghost" disabled={deletionAction.pending} onClick={() => setDeletionOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
