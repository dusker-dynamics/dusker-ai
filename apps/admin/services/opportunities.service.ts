import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { single } from "@/lib/supabase/embed";
import { createLogger } from "@/lib/logger";
import { PAGE_SIZE, BADGES } from "@repo/experts-shared/constants";
import { slugify } from "@repo/experts-shared/format";
import { recordAdminAction } from "./audit.service";
import { hasActiveAdminSession } from "./auth.service";

const logger = createLogger("admin-opportunities");

export type AdminOpportunityRow = {
  id: string;
  slug: string;
  title: string;
  type: string;
  status: string;
  currency: string;
  pay_min: number;
  pay_max: number;
  pay_unit: string;
  contract_label: string;
  location_label: string;
  country_gating: string[];
  description_md: string;
  requirements_md: string;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  applications_count: number;
  steps_count: number;
};

export async function listOpportunities(options: {
  status?: string;
  page?: number;
}): Promise<{ items: AdminOpportunityRow[]; total: number }> {
  if (!(await hasActiveAdminSession())) return { items: [], total: 0 };
  const admin = createAdminClient();
  if (!admin) return { items: [], total: 0 };

  const page = options.page ?? 1;
  let query = admin
    .from("opportunities")
    .select(
      `id, slug, title, type, status, currency, pay_min, pay_max, pay_unit,
       contract_label, location_label, country_gating, description_md, requirements_md,
       published_at, created_at, updated_at,
       applications:applications (count)`,
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (options.status && options.status !== "all") {
    query = query.eq("status", options.status);
  }

  const { data, count } = await query;

  const ids = (data ?? []).map((row) => row.id as string);
  const { data: steps } = await admin
    .from("opportunity_steps")
    .select("opportunity_id")
    .in(
      "opportunity_id",
      ids.length > 0 ? ids : ["00000000-0000-0000-0000-000000000000"],
    );
  const stepsCount = new Map<string, number>();
  for (const row of steps ?? []) {
    stepsCount.set(
      row.opportunity_id as string,
      (stepsCount.get(row.opportunity_id as string) ?? 0) + 1,
    );
  }

  return {
    items: (data ?? []).map((row) => ({
      ...row,
      pay_min: Number(row.pay_min),
      pay_max: Number(row.pay_max),
      country_gating: (row.country_gating as string[]) ?? [],
      applications_count:
        ((row.applications as Array<{ count: number }> | null)?.[0]
          ?.count as number) ?? 0,
      steps_count: stepsCount.get(row.id as string) ?? 0,
    })) as AdminOpportunityRow[],
    total: count ?? 0,
  };
}

export async function getOpportunity(id: string) {
  if (!(await hasActiveAdminSession())) return null;
  const admin = createAdminClient();
  if (!admin) return null;

  const [{ data: opportunity }, stepsResult, templates] = await Promise.all([
    admin.from("opportunities").select("*").eq("id", id).maybeSingle(),
    admin
      .from("opportunity_steps")
      .select(
        `id, sort, step_id,
         template:step_templates ( id, name, kind, description, instructions_md, link_url )`,
      )
      .eq("opportunity_id", id)
      .order("sort", { ascending: true }),
    admin
      .from("step_templates")
      .select("id, name, kind, is_system, description")
      .order("name"),
  ]);

  if (!opportunity) return null;

  if (stepsResult.error) {
    logger.error("Could not load opportunity steps", {
      opportunityId: id,
      error: stepsResult.error,
    });
  }

  const stepRows = stepsResult.data ?? [];
  const stepIds = stepRows
    .map((row) => row.step_id as string)
    .filter(Boolean);

  // quiz_questions references step_templates, not opportunity_steps — an
  // embedded select on opportunity_steps fails with PGRST200. Fetch them
  // separately and group by step_id.
  let questions: Array<Record<string, unknown>> = [];
  if (stepIds.length > 0) {
    const { data, error } = await admin
      .from("quiz_questions")
      .select(
        "id, step_id, type, prompt, helper_text, options, max_length, required, sort",
      )
      .in("step_id", stepIds)
      .order("sort", { ascending: true });

    if (error) {
      logger.error("Could not load screening questions", {
        opportunityId: id,
        error,
      });
    } else {
      questions = (data ?? []) as Array<Record<string, unknown>>;
    }
  }

  const questionsByStep = new Map<string, Array<Record<string, unknown>>>();
  for (const question of questions) {
    const stepId = String(question.step_id);
    const bucket = questionsByStep.get(stepId) ?? [];
    bucket.push(question);
    questionsByStep.set(stepId, bucket);
  }

  return {
    opportunity: {
      ...opportunity,
      pay_min: Number(opportunity.pay_min),
      pay_max: Number(opportunity.pay_max),
      country_gating: (opportunity.country_gating as string[]) ?? [],
    },
    steps: stepRows.map((row) => ({
      id: row.id as string,
      sort: row.sort as number,
      step_id: row.step_id as string,
      template: single<{
        id: string;
        name: string;
        kind: string;
        description: string;
        instructions_md: string;
        link_url: string;
      }>(row.template),
      questions: (questionsByStep.get(row.step_id as string) ?? []).map(
        (question) => ({
          id: String(question.id),
          type: String(question.type),
          prompt: String(question.prompt),
          helper_text: String(question.helper_text ?? ""),
          options: (question.options as string[]) ?? [],
          max_length: (question.max_length as number | null) ?? null,
          required: Boolean(question.required),
        }),
      ),
    })),
    templates: templates.data ?? [],
  };
}

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  const admin = createAdminClient();
  if (!admin) return base;
  let candidate = base || "opportunity";
  for (let attempt = 2; attempt < 50; attempt += 1) {
    const { data } = await admin
      .from("opportunities")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle();
    if (!data || data.id === excludeId) return candidate;
    candidate = `${base}-${attempt}`;
  }
  return `${base}-${Date.now()}`;
}

export async function createOpportunity(
  adminId: string,
  input: Record<string, unknown>,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const slug = await uniqueSlug(
    slugify(String(input.slug || input.title || "")),
  );

  const { data, error } = await admin
    .from("opportunities")
    .insert({
      slug,
      title: input.title,
      type: input.type,
      currency: input.currency,
      pay_min: input.payMin,
      pay_max: input.payMax,
      pay_unit: input.payUnit,
      contract_label: input.contractLabel || "Hourly contract",
      location_label: input.locationLabel || "Remote",
      country_gating: input.countryGating ?? [],
      description_md: input.descriptionMd,
      requirements_md: input.requirementsMd ?? "",
      status: "draft",
      created_by: adminId,
    })
    .select("id")
    .single();

  if (error) return { ok: false, error: error.message };

  await recordAdminAction({
    adminId,
    action: "opportunity_created",
    targetType: "opportunity",
    targetId: data.id,
    details: { title: input.title, slug },
  });

  return { ok: true, id: data.id };
}

export async function updateOpportunity(
  adminId: string,
  id: string,
  input: Record<string, unknown>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const slug = await uniqueSlug(
    slugify(String(input.slug || input.title || "")),
    id,
  );

  const { error } = await admin
    .from("opportunities")
    .update({
      slug,
      title: input.title,
      type: input.type,
      currency: input.currency,
      pay_min: input.payMin,
      pay_max: input.payMax,
      pay_unit: input.payUnit,
      contract_label: input.contractLabel || "Hourly contract",
      location_label: input.locationLabel || "Remote",
      country_gating: input.countryGating ?? [],
      description_md: input.descriptionMd,
      requirements_md: input.requirementsMd ?? "",
    })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  await recordAdminAction({
    adminId,
    action: "opportunity_updated",
    targetType: "opportunity",
    targetId: id,
    details: { title: input.title },
  });

  return { ok: true };
}

export async function setOpportunityStatus(
  adminId: string,
  id: string,
  status: "published" | "closed" | "draft",
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { data: current } = await admin
    .from("opportunities")
    .select("title, slug, status, published_at")
    .eq("id", id)
    .single();
  if (!current) return { ok: false, error: "Opportunity not found." };

  const { error } = await admin
    .from("opportunities")
    .update({
      status,
      published_at:
        status === "published" && !current.published_at
          ? new Date().toISOString()
          : current.published_at,
    })
    .eq("id", id);
  if (error) return { ok: false, error: error.message };

  await recordAdminAction({
    adminId,
    action: `opportunity_${status}`,
    targetType: "opportunity",
    targetId: id,
    details: { title: current.title, from: current.status },
  });

  // Manual close only — publish fans out to opted-in users (decision #29).
  if (status === "published") {
    await notifyMatchingUsers(
      id,
      String(current.title),
      String(current.slug ?? ""),
    );
  }

  return { ok: true };
}

async function notifyMatchingUsers(
  opportunityId: string,
  title: string,
  slug: string,
): Promise<void> {
  const admin = createAdminClient();
  if (!admin) return;

  const { data: optedIn } = await admin
    .from("communication_prefs")
    .select("user_id, looking_for_work, notify_jobs, unsubscribe_all")
    .eq("looking_for_work", true)
    .eq("notify_jobs", true)
    .eq("unsubscribe_all", false);

  const userIds = (optedIn ?? []).map((row) => row.user_id as string);
  if (userIds.length === 0) return;

  await admin.from("notifications").insert(
    userIds.map((userId) => ({
      user_id: userId,
      kind: "job_published",
      title: `New opportunity: ${title}`,
      body: "A new project just opened for applications.",
      link: `/jobs/${slug}`,
    })),
  );
}

/* ------------------------- Steps & questions ------------------------- */

export async function attachStep(
  adminId: string,
  opportunityId: string,
  stepTemplateId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { data: existing } = await admin
    .from("opportunity_steps")
    .select("id")
    .eq("opportunity_id", opportunityId)
    .eq("step_id", stepTemplateId)
    .maybeSingle();
  if (existing) return { ok: false, error: "That step is already attached." };

  const { count } = await admin
    .from("opportunity_steps")
    .select("id", { count: "exact", head: true })
    .eq("opportunity_id", opportunityId);

  const { error } = await admin.from("opportunity_steps").insert({
    opportunity_id: opportunityId,
    step_id: stepTemplateId,
    sort: count ?? 0,
  });
  if (error) return { ok: false, error: error.message };

  await recordAdminAction({
    adminId,
    action: "opportunity_step_attached",
    targetType: "opportunity",
    targetId: opportunityId,
    details: { stepTemplateId },
  });

  return { ok: true };
}

export async function detachStep(
  adminId: string,
  opportunityId: string,
  stepRowId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { error } = await admin
    .from("opportunity_steps")
    .delete()
    .eq("id", stepRowId)
    .eq("opportunity_id", opportunityId);
  if (error) return { ok: false, error: error.message };

  await recordAdminAction({
    adminId,
    action: "opportunity_step_detached",
    targetType: "opportunity",
    targetId: opportunityId,
    details: { stepRowId },
  });

  return { ok: true };
}

export async function reorderSteps(
  adminId: string,
  opportunityId: string,
  orderedStepRowIds: string[],
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const updates = orderedStepRowIds.map((stepRowId, index) =>
    admin
      .from("opportunity_steps")
      .update({ sort: index })
      .eq("id", stepRowId)
      .eq("opportunity_id", opportunityId),
  );
  const results = await Promise.all(updates);
  const failed = results.find((result) => result.error);
  if (failed?.error) return { ok: false, error: failed.error.message };

  await recordAdminAction({
    adminId,
    action: "opportunity_steps_reordered",
    targetType: "opportunity",
    targetId: opportunityId,
    details: { order: orderedStepRowIds },
  });

  return { ok: true };
}

export async function createStepTemplate(
  adminId: string,
  input: Record<string, unknown>,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { data, error } = await admin
    .from("step_templates")
    .insert({
      name: input.name,
      kind: input.kind,
      description: input.description ?? "",
      instructions_md: input.instructionsMd ?? "",
      link_url: input.linkUrl ?? "",
      is_system: false,
      created_by: adminId,
    })
    .select("id")
    .single();

  if (error) return { ok: false, error: error.message };

  await recordAdminAction({
    adminId,
    action: "step_template_created",
    targetType: "step_template",
    targetId: data.id,
    details: { name: input.name, kind: input.kind },
  });

  return { ok: true, id: data.id };
}

export async function addQuestion(
  adminId: string,
  stepId: string,
  input: Record<string, unknown>,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { count } = await admin
    .from("quiz_questions")
    .select("id", { count: "exact", head: true })
    .eq("step_id", stepId);

  const { data, error } = await admin
    .from("quiz_questions")
    .insert({
      step_id: stepId,
      type: input.type,
      prompt: input.prompt,
      helper_text: input.helperText ?? "",
      options: input.options ?? [],
      max_length: input.maxLength ?? null,
      required: input.required ?? true,
      sort: count ?? 0,
    })
    .select("id")
    .single();

  if (error) return { ok: false, error: error.message };

  await recordAdminAction({
    adminId,
    action: "quiz_question_added",
    targetType: "step_template",
    targetId: stepId,
    details: { questionId: data.id, type: input.type },
  });

  return { ok: true, id: data.id };
}

export async function versionQuestion(adminId: string, opportunityId: string, stepId: string | null,
  questionId: string | null, operation: "add" | "update" | "delete", value: Record<string, unknown> = {}) {
  if (!(await hasActiveAdminSession())) return { ok: false as const, error: "Active admin session required." };
  const admin = createAdminClient();
  if (!admin) return { ok: false as const, error: "Console is not configured." };
  const { data, error } = await admin.rpc("version_screening_question", {
    actor: adminId, listing_id: opportunityId, source_step: stepId, source_question: questionId, operation, value,
  });
  return error ? { ok: false as const, error: error.message } : { ok: true as const, id: String(data) };
}

export async function updateQuestion(
  adminId: string,
  questionId: string,
  input: Record<string, unknown>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { error } = await admin
    .from("quiz_questions")
    .update({
      type: input.type,
      prompt: input.prompt,
      helper_text: input.helperText ?? "",
      options: input.options ?? [],
      max_length: input.maxLength ?? null,
      required: input.required ?? true,
    })
    .eq("id", questionId);
  if (error) return { ok: false, error: error.message };

  await recordAdminAction({
    adminId,
    action: "quiz_question_updated",
    targetType: "quiz_question",
    targetId: questionId,
    details: {},
  });

  return { ok: true };
}

export async function deleteQuestion(
  adminId: string,
  questionId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { error } = await admin
    .from("quiz_questions")
    .delete()
    .eq("id", questionId);
  if (error) return { ok: false, error: error.message };

  await recordAdminAction({
    adminId,
    action: "quiz_question_deleted",
    targetType: "quiz_question",
    targetId: questionId,
    details: {},
  });

  return { ok: true };
}

export { BADGES };
