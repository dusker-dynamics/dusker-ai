"use server";

import { revalidatePath } from "next/cache";
import {
  onboardingProfileSchema,
  locationDetailsSchema,
} from "@repo/experts-shared/schemas";
import { createLogger } from "@/lib/logger";
import {
  getActiveResume,
  updateProfileFields,
  upsertSingle,
} from "@/services/profile.service";
import { getCurrentProfile } from "@/services/auth.service";

const logger = createLogger("onboarding");

type ActionResult = { ok: boolean; error?: string };

function failure(error: unknown): ActionResult {
  logger.error("Onboarding action failed", { error });
  return {
    ok: false,
    error: error instanceof Error ? error.message : "Something went wrong.",
  };
}

/** Step 1 — profile basics. Requires a resume or an explicit no-resume flag. */
export async function saveOnboardingProfileAction(
  input: unknown,
): Promise<ActionResult> {
  const parsed = onboardingProfileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the form",
    };
  }
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.status !== "active") return { ok: false, error: "An active account is required." };
    const hasResume = Boolean(await getActiveResume());
    if (!hasResume && !parsed.data.noResume) {
      return {
        ok: false,
        error: "Upload your resume or confirm you don't have one",
      };
    }
    await updateProfileFields({
      full_name: parsed.data.fullName,
      linkedin_url: parsed.data.linkedinNoAccount
        ? null
        : parsed.data.linkedinUrl,
      linkedin_no_account: parsed.data.linkedinNoAccount,
      has_no_resume: !hasResume && parsed.data.noResume,
      onboarding_step: Math.max(profile.onboarding_step ?? 1, 2),
    });
    revalidatePath("/onboarding");
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

/** Marks a wizard step reached (forward-only). */
export async function advanceOnboardingStepAction(
  step: 2 | 3,
): Promise<ActionResult> {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return { ok: false, error: "Please sign in again." };
    if (profile.onboarding_completed_at) return { ok: true };
    if (step === 3 && !profile.phone_verified_at) {
      return { ok: false, error: "Verify your phone before continuing." };
    }
    if ((profile.onboarding_step ?? 1) >= step) return { ok: true };
    await updateProfileFields({ onboarding_step: step });
    revalidatePath("/onboarding");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

/** Step 3 — work authorization + digital signature; completes onboarding. */
export async function completeWorkAuthorizationAction(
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
    const profile = await getCurrentProfile();
    if (!profile) return { ok: false, error: "Please sign in again." };
    if (!profile.phone_verified_at) {
      return {
        ok: false,
        error: "Verify your phone before completing onboarding.",
      };
    }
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
    await updateProfileFields({
      onboarding_step: 3,
      onboarding_completed_at: new Date().toISOString(),
    });
    revalidatePath("/onboarding");
    revalidatePath("/home");
    revalidatePath("/profile");
    revalidatePath("/explore");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}
