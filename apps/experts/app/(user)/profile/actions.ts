"use server";

import { revalidatePath } from "next/cache";
import { profileEntityToRow } from "@repo/experts-shared/profile-fields";
import { resumeUploadError } from "@repo/experts-shared/constants";
import {
  awardSchema,
  certificationSchema,
  codingProfilesSchema,
  communicationsSchema,
  educationSchema,
  languageSchema,
  locationDetailsSchema,
  personalInfoSchema,
  profileLinkSchema,
  projectSchema,
  publicationSchema,
  skillSchema,
  summarySchema,
  workExperienceSchema,
  workPreferencesSchema,
  availabilitySchema,
} from "@repo/experts-shared/schemas";
import {
  addNamed,
  addResume,
  deleteRow,
  getPendingDeletionRequest,
  insertRows,
  removeNamed,
  removeResume,
  requestAccountDeletion,
  setActiveResume,
  updateProfileFields,
  updateRow,
  upsertSingle,
} from "@/services/profile.service";
import { createLogger } from "@/lib/logger";
import type { ResumeRow } from "@/types/profile";

const logger = createLogger("profile-actions");

type ActionResult = { ok: boolean; error?: string };

function failure(error: unknown): ActionResult {
  logger.error("Profile action failed", { error });
  return {
    ok: false,
    error: error instanceof Error ? error.message : "Something went wrong.",
  };
}

/** Whitelist of repeatable tables + their zod schemas (defense in depth). */
const ENTITY_SCHEMAS = {
  education: educationSchema,
  work_experience: workExperienceSchema,
  projects: projectSchema,
  publications: publicationSchema,
  certifications: certificationSchema,
  awards: awardSchema,
  profile_links: profileLinkSchema,
} as const;

type EntityTable = keyof typeof ENTITY_SCHEMAS;

export async function addProfileEntityAction(
  table: string,
  input: unknown,
): Promise<ActionResult> {
  const schema = ENTITY_SCHEMAS[table as EntityTable];
  if (!schema) return { ok: false, error: "Unknown section." };
  const parsed = schema.safeParse(input ?? {});
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the form",
    };
  }
  try {
    await insertRows(table as EntityTable, [profileEntityToRow(parsed.data)]);
    revalidatePath("/profile");
    revalidatePath("/onboarding/profile");
    revalidatePath("/home");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function updateProfileEntityAction(
  table: string,
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const schema = ENTITY_SCHEMAS[table as EntityTable];
  if (!schema) return { ok: false, error: "Unknown section." };
  const parsed = schema.safeParse(input ?? {});
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the form",
    };
  }
  try {
    await updateRow(table as EntityTable, id, profileEntityToRow(parsed.data));
    revalidatePath("/profile");
    revalidatePath("/onboarding/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteProfileEntityAction(
  table: string,
  id: string,
): Promise<ActionResult> {
  if (!(table in ENTITY_SCHEMAS))
    return { ok: false, error: "Unknown section." };
  try {
    await deleteRow(table as EntityTable, id);
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function savePersonalInfoAction(
  input: unknown,
): Promise<ActionResult> {
  const parsed = personalInfoSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the form",
    };
  }
  try {
    const { getCurrentProfile } = await import("@/services/auth.service");
    const current = await getCurrentProfile();
    await updateProfileFields({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone,
      ...(current?.phone_verified_at && current.phone !== parsed.data.phone
        ? { phone_verified_at: null }
        : {}),
      linkedin_url: parsed.data.linkedinNoAccount
        ? null
        : parsed.data.linkedinUrl,
      linkedin_no_account: parsed.data.linkedinNoAccount,
    });
    revalidatePath("/profile");
    revalidatePath("/home");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function saveSummaryAction(input: unknown): Promise<ActionResult> {
  const parsed = summarySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Keep the summary under 2000 characters" };
  }
  try {
    await updateProfileFields({ summary: parsed.data.summary });
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function saveCodingProfilesAction(
  input: unknown,
): Promise<ActionResult> {
  const parsed = codingProfilesSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the usernames" };
  try {
    await upsertSingle("coding_profiles", parsed.data);
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function saveLocationDetailsAction(
  input: unknown,
): Promise<ActionResult> {
  const parsed = locationDetailsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the form",
    };
  }
  try {
    const data = parsed.data as Record<string, unknown>;
    await upsertSingle("location_details", {
      country: data.country,
      state: data.state,
      city: data.city,
      postal_code: data.postalCode ?? "",
      physical_same: data.physicalSame,
      physical_country: data.physicalSame ? "" : (data.physicalCountry ?? ""),
      physical_state: data.physicalSame ? "" : (data.physicalState ?? ""),
      physical_city: data.physicalSame ? "" : (data.physicalCity ?? ""),
      physical_postal_code: data.physicalSame
        ? ""
        : (data.physicalPostalCode ?? ""),
      date_of_birth: data.dateOfBirth,
      attested_authorized: true,
      attested_location: true,
      signature_name: data.signatureName,
      signature_signed_at: new Date().toISOString(),
      work_auth_verified_at: new Date().toISOString(),
    });
    revalidatePath("/profile");
    revalidatePath("/home");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function saveAvailabilityAction(
  input: unknown,
): Promise<ActionResult> {
  const parsed = availabilitySchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the form",
    };
  }
  try {
    const data = parsed.data;
    await upsertSingle("availability", {
      start_availability: data.startAvailability,
      hours_per_week: data.hoursPerWeek,
      timezone: data.timezone,
      updated_at: new Date().toISOString(),
    });
    const { replaceAvailabilityHours } =
      await import("@/services/profile.service");
    await replaceAvailabilityHours(
      data.weeklyHours.map((row) => ({
        day: row.day,
        unavailable: row.unavailable,
        ranges: row.ranges,
      })),
    );
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function addAvailabilityExceptionAction(
  input: unknown,
): Promise<ActionResult & { exception?: import("@/types/profile").ExceptionRow }> {
  const { availabilityExceptionSchema } =
    await import("@repo/experts-shared/schemas");
  const parsed = availabilityExceptionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the exception details",
    };
  }
  try {
    const { saveAvailabilityException } = await import("@/services/profile.service");
    const exception = await saveAvailabilityException({
      date: parsed.data.date,
      kind: parsed.data.kind,
      ranges: parsed.data.ranges,
      note: parsed.data.note ?? "",
    });
    revalidatePath("/profile");
    return { ok: true, exception: exception as import("@/types/profile").ExceptionRow };
  } catch (error) {
    return failure(error);
  }
}

export async function removeAvailabilityExceptionAction(
  id: string,
): Promise<ActionResult> {
  try {
    const { deleteRow } = await import("@/services/profile.service");
    await deleteRow("availability_exceptions", id);
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function saveWorkPreferencesAction(
  input: unknown,
): Promise<ActionResult> {
  const parsed = workPreferencesSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the form",
    };
  }
  try {
    await upsertSingle("work_preferences", {
      domains: parsed.data.domains,
      other_domains: parsed.data.otherDomains,
      min_comp_full_time: parsed.data.minCompFullTime,
      min_comp_part_time: parsed.data.minCompPartTime,
    });
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function saveCommunicationsAction(
  input: unknown,
): Promise<ActionResult> {
  const parsed = communicationsSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, error: "Check your notification settings" };
  try {
    await upsertSingle("communication_prefs", parsed.data);
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function addSkillAction(name: string): Promise<ActionResult> {
  const parsed = skillSchema.safeParse({ name });
  if (!parsed.success) return { ok: false, error: "Enter a skill" };
  try {
    await addNamed("skills", parsed.data.name);
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function removeSkillAction(id: string): Promise<ActionResult> {
  try {
    await removeNamed("skills", id);
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function addLanguageAction(
  name: string,
  proficiency: string,
): Promise<ActionResult> {
  const parsed = languageSchema.safeParse({ name, proficiency });
  if (!parsed.success) return { ok: false, error: "Enter a language" };
  try {
    await addNamed("languages", parsed.data.name, {
      proficiency: parsed.data.proficiency,
    });
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function removeLanguageAction(id: string): Promise<ActionResult> {
  try {
    await removeNamed("languages", id);
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function addHobbyAction(name: string): Promise<ActionResult> {
  const parsed = skillSchema.safeParse({ name });
  if (!parsed.success) return { ok: false, error: "Enter a hobby" };
  try {
    await addNamed("hobbies", parsed.data.name);
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function removeHobbyAction(id: string): Promise<ActionResult> {
  try {
    await removeNamed("hobbies", id);
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

/** Resume upload: accepts FormData with a single "file" field (PDF ≤4 MiB). */
export async function uploadResumeAction(
  formData: FormData,
): Promise<ActionResult & { resume?: ResumeRow }> {
  const file = formData.get("file");
  if (!(file instanceof File))
    return { ok: false, error: "Choose a PDF file." };
  const uploadError = resumeUploadError(file);
  if (uploadError) return { ok: false, error: uploadError };

  let uploadedPath: string | null = null;
  try {
    const { uploadUserFile } = await import("@/services/storage.service");
    const path = await uploadUserFile("resumes", file);
    uploadedPath = path;
    const created = await addResume({
      path,
      original_name: file.name,
      size_bytes: file.size,
    });
    revalidatePath("/profile");
    revalidatePath("/home");
    return {
      ok: true,
      resume: {
        id: created.id,
        path: created.path,
        original_name: created.original_name,
        size_bytes: created.size_bytes,
        is_active: created.is_active,
        uploaded_at: created.uploaded_at,
      },
    };
  } catch (error) {
    if (uploadedPath) {
      const { removeUserFile } = await import("@/services/storage.service");
      await removeUserFile("resumes", uploadedPath);
    }
    return failure(error);
  }
}

export async function setActiveResumeAction(
  resumeId: string,
): Promise<ActionResult> {
  try {
    await setActiveResume(resumeId);
    revalidatePath("/profile");
    revalidatePath("/home");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function removeResumeAction(
  resumeId: string,
): Promise<ActionResult> {
  try {
    await removeResume(resumeId);
    revalidatePath("/profile");
    revalidatePath("/home");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function uploadAvatarAction(
  formData: FormData,
): Promise<ActionResult> {
  const file = formData.get("file");
  if (!(file instanceof File)) return { ok: false, error: "Choose an image." };
  const allowed = ["image/jpeg", "image/png", "image/gif"];
  if (!allowed.includes(file.type))
    return { ok: false, error: "JPG, PNG or GIF only." };
  if (file.size > 2 * 1024 * 1024)
    return { ok: false, error: "Avatar must be 2MB or smaller." };

  try {
    const { uploadUserFile, getPublicUrl, removeUserFile } =
      await import("@/services/storage.service");
    const { getCurrentProfile } = await import("@/services/auth.service");
    const profile = await getCurrentProfile();
    const path = await uploadUserFile("avatars", file);
    try {
      await updateProfileFields({ avatar_path: path });
    } catch (error) {
      await removeUserFile("avatars", path);
      throw error;
    }
    if (profile?.avatar_path)
      await removeUserFile("avatars", profile.avatar_path);
    void getPublicUrl;
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function changeEmailAction(
  newEmail: string,
): Promise<ActionResult> {
  const { emailSchema } = await import("@repo/experts-shared/schemas");
  const parsed = emailSchema.safeParse(newEmail);
  if (!parsed.success)
    return { ok: false, error: "Enter a valid email address." };
  try {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    if (!supabase)
      return { ok: false, error: "Platform is not configured yet." };
    const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
    if (!origin || !/^https?:\/\//.test(origin))
      return { ok: false, error: "The public site URL is not configured." };
    const { requestEmailChange } = await import("@/lib/email-change");
    const result = await requestEmailChange(
      supabase.auth,
      parsed.data,
      `${origin}/api/auth/callback?next=%2Fprofile`,
      async (userId, email) => {
        const { createAdminClient } = await import("@/lib/supabase/admin");
        const admin = createAdminClient();
        if (!admin) throw new Error("Platform is not configured yet.");
        const { error } = await admin
          .from("profiles")
          .update({ email_verified_at: null })
          .eq("id", userId);
        if (error) throw new Error("Could not update email verification.");
        const { sendEmailVerification } =
          await import("@/services/email-verification.service");
        const verification = await sendEmailVerification(userId, email);
        if (!verification.ok) throw new Error(verification.error);
      },
    );
    if (result.ok) revalidatePath("/profile");
    return result;
  } catch (error) {
    return failure(error);
  }
}

export async function requestDeletionAction(
  reason: string,
): Promise<ActionResult> {
  try {
    const existing = await getPendingDeletionRequest();
    if (existing)
      return {
        ok: false,
        error: "You already have a pending deletion request.",
      };
    await requestAccountDeletion(reason);
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}
