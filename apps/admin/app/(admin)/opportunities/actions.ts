"use server";

import { revalidatePath } from "next/cache";
import {
  opportunitySchema,
  quizQuestionSchema,
  stepTemplateSchema,
} from "@repo/experts-shared/schemas";
import { getActiveAdminProfile as getAdminProfile } from "@/services/auth.service";
import {
  addQuestion,
  attachStep,
  createOpportunity,
  createStepTemplate,
  deleteQuestion,
  detachStep,
  reorderSteps,
  setOpportunityStatus,
  updateOpportunity,
  updateQuestion,
} from "@/services/opportunities.service";

type ActionResult = { ok: boolean; error?: string; id?: string };

async function requireAdmin(): Promise<{ ok: true; adminId: string } | { ok: false; error: string }> {
  const profile = await getAdminProfile();
  if (!profile || profile.role !== "admin") {
    return { ok: false, error: "Admin session required." };
  }
  return { ok: true, adminId: profile.id };
}

export async function createOpportunityAction(input: unknown): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = opportunitySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form" };
  }

  const result = await createOpportunity(auth.adminId, parsed.data);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/opportunities");
  return { ok: true, id: result.id };
}

export async function updateOpportunityAction(id: string, input: unknown): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = opportunitySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form" };
  }

  const result = await updateOpportunity(auth.adminId, id, parsed.data);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/opportunities");
  revalidatePath(`/opportunities/${id}`);
  return { ok: true };
}

export async function setOpportunityStatusAction(
  id: string,
  status: "published" | "closed" | "draft",
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const result = await setOpportunityStatus(auth.adminId, id, status);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/opportunities");
  revalidatePath(`/opportunities/${id}`);
  return { ok: true };
}

export async function attachStepAction(
  opportunityId: string,
  stepTemplateId: string,
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const result = await attachStep(auth.adminId, opportunityId, stepTemplateId);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/opportunities");
  revalidatePath(`/opportunities/${opportunityId}`);
  return { ok: true };
}

export async function detachStepAction(
  opportunityId: string,
  stepRowId: string,
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const result = await detachStep(auth.adminId, opportunityId, stepRowId);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/opportunities");
  revalidatePath(`/opportunities/${opportunityId}`);
  return { ok: true };
}

export async function reorderStepsAction(
  opportunityId: string,
  orderedStepRowIds: string[],
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const result = await reorderSteps(auth.adminId, opportunityId, orderedStepRowIds);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/opportunities");
  revalidatePath(`/opportunities/${opportunityId}`);
  return { ok: true };
}

export async function createStepTemplateAction(input: unknown): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = stepTemplateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form" };
  }

  const result = await createStepTemplate(auth.adminId, parsed.data);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/opportunities");
  return { ok: true, id: result.id };
}

export async function addQuestionAction(
  stepId: string,
  opportunityId: string,
  input: unknown,
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = quizQuestionSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form" };
  }

  const result = await addQuestion(auth.adminId, stepId, parsed.data);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath(`/opportunities/${opportunityId}`);
  return { ok: true, id: result.id };
}

export async function updateQuestionAction(
  questionId: string,
  opportunityId: string,
  input: unknown,
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = quizQuestionSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form" };
  }

  const result = await updateQuestion(auth.adminId, questionId, parsed.data);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath(`/opportunities/${opportunityId}`);
  return { ok: true };
}

export async function deleteQuestionAction(
  questionId: string,
  opportunityId: string,
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const result = await deleteQuestion(auth.adminId, questionId);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath(`/opportunities/${opportunityId}`);
  return { ok: true };
}
