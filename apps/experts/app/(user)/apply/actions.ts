"use server";

import { revalidatePath } from "next/cache";
import { startApplication } from "@/services/applications.service";
import { completeStep } from "@/services/applications.service";
import {
  submitApplication,
  withdrawApplication,
} from "@/services/applications.service";
import { toggleSaved } from "@/services/explore.service";

export type ActionResult = { ok: boolean; error?: string };

export async function startApplicationAction(opportunityId: string): Promise<ActionResult> {
  const result = await startApplication(opportunityId);
  if (result.ok) revalidatePath("/", "layout");
  return result.ok ? { ok: true } : { ok: false, error: result.error };
}

export async function withdrawApplicationAction(applicationId: string): Promise<ActionResult> {
  const result = await withdrawApplication(applicationId);
  if (result.ok) revalidatePath("/", "layout");
  return result.ok ? { ok: true } : { ok: false, error: result.error };
}

export async function completeStepAction(
  opportunityId: string,
  stepTemplateId: string,
  payload: Record<string, unknown>,
): Promise<ActionResult> {
  const result = await completeStep(opportunityId, stepTemplateId, payload);
  if (result.ok) revalidatePath("/", "layout");
  return result.ok ? { ok: true } : { ok: false, error: result.error };
}

export async function submitApplicationAction(opportunityId: string): Promise<ActionResult> {
  const result = await submitApplication(opportunityId);
  if (result.ok) {
    revalidatePath("/", "layout");
  }
  return result.ok ? { ok: true } : { ok: false, error: result.error };
}

export async function toggleSavedAction(
  opportunityId: string,
  saved: boolean,
): Promise<{ ok: boolean; saved?: boolean; error?: string }> {
  if (typeof saved !== "boolean") return { ok: false, error: "Choose whether to save this opportunity." };
  const result = await toggleSaved(opportunityId, saved);
  if (result.ok) {
    revalidatePath("/home");
    revalidatePath("/explore");
    revalidatePath("/jobs/[slug]", "page");
  }
  return result.ok ? { ok: true, saved: result.saved } : { ok: false, error: result.error };
}
