import "server-only";

import { createClient } from "@/lib/supabase/server";
import { single } from "@/lib/supabase/embed";
import { createNotification } from "./notifications.service";

export type ApplicationListItem = {
  id: string;
  status: string;
  started_at: string;
  submitted_at: string | null;
  updated_at: string;
  review_note: string;
  opportunity: {
    id: string;
    slug: string;
    title: string;
    status: string;
    type: string;
    currency: string;
    pay_min: number;
    pay_max: number;
    pay_unit: string;
    location_label: string;
  } | null;
  steps_total: number;
  steps_completed: number;
};

/**
 * The user's applications with reusable-step progress:
 * steps attach to the listing, completion lives with the user.
 */
export async function listUserApplications(): Promise<ApplicationListItem[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: applications } = await supabase
    .from("applications")
    .select(
      `id, opportunity_id, status, started_at, submitted_at, updated_at, review_note,
       opportunity:opportunities (
         id, slug, title, status, type, currency, pay_min, pay_max, pay_unit, location_label
       )`,
    )
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (!applications || applications.length === 0) return [];

  const [allSteps, completions] = await Promise.all([
    supabase.from("opportunity_steps").select("opportunity_id, step_id"),
    supabase
      .from("user_step_completions")
      .select("step_id")
      .eq("user_id", user.id),
  ]);

  const completedSet = new Set(
    (completions.data ?? []).map((row) => row.step_id as string),
  );

  const stepsByOpportunity = new Map<string, string[]>();
  for (const row of allSteps.data ?? []) {
    const list = stepsByOpportunity.get(row.opportunity_id) ?? [];
    list.push(row.step_id);
    stepsByOpportunity.set(row.opportunity_id, list);
  }

  return applications.map((application) => {
    const stepIds = stepsByOpportunity.get(application.opportunity_id) ?? [];
    const opportunity = single<{
      id: string;
      slug: string;
      title: string;
      status: string;
      type: string;
      currency: string;
      pay_min: number;
      pay_max: number;
      pay_unit: string;
      location_label: string;
    }>(application.opportunity);
    return {
      id: application.id,
      status: application.status,
      started_at: application.started_at,
      submitted_at: application.submitted_at,
      updated_at: application.updated_at,
      review_note: application.review_note,
      opportunity,
      steps_total: stepIds.length,
      steps_completed: stepIds.filter((stepId) => completedSet.has(stepId)).length,
    };
  });
}

/** Steps (with template info + questions) for one opportunity. */
export async function getOpportunitySteps(opportunityId: string) {
  const supabase = await createClient();
  if (!supabase) return { steps: [], completions: [] };

  const [stepsResult, completionsResult] = await Promise.all([
    supabase
      .from("opportunity_steps")
      .select(
        `id, sort,
         step:step_templates (
           id, name, kind, description, instructions_md, link_url
         ),
         questions:quiz_questions (
           id, type, prompt, helper_text, image_path, options, max_length, required, sort
         )`,
      )
      .eq("opportunity_id", opportunityId)
      .order("sort", { ascending: true }),
    supabase.from("user_step_completions").select("step_id, payload, completed_at"),
  ]);

  const steps = (stepsResult.data ?? []).map((row) => ({
    id: row.id,
    sort: row.sort,
    step: single<Record<string, unknown>>(row.step),
    questions: ((single<Record<string, unknown>[]>(row.questions)) ?? []).sort(
      (a, b) => Number(a.sort) - Number(b.sort),
    ),
  }));

  const completions = completionsResult.data ?? [];
  return { steps, completions };
}

export async function getApplicationForOpportunity(opportunityId: string) {
  const supabase = await createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("applications")
    .select("*")
    .eq("user_id", user.id)
    .eq("opportunity_id", opportunityId)
    .maybeSingle();
  return data ?? null;
}

/** Start (or resume) an application to a published listing. */
export async function startApplication(
  opportunityId: string,
): Promise<{ ok: true; applicationId: string } | { ok: false; error: string }> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Platform is not configured yet." };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again." };

  const existing = await getApplicationForOpportunity(opportunityId);
  if (existing) {
    if (existing.status !== "in_progress" && existing.status !== "submitted") {
      return { ok: false, error: "You already applied to this opportunity." };
    }
    return { ok: true, applicationId: existing.id };
  }

  const { data, error } = await supabase
    .from("applications")
    .insert({ user_id: user.id, opportunity_id: opportunityId })
    .select("id")
    .single();

  if (error) return { ok: false, error: "Could not start the application." };
  return { ok: true, applicationId: data.id };
}

/**
 * Submit: verifies every required step is complete, snapshots quiz answers
 * into the immutable application_answers table, and flips the application
 * to `submitted`.
 */
export async function submitApplication(
  opportunityId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Platform is not configured yet." };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again." };

  const application = await getApplicationForOpportunity(opportunityId);
  if (!application) return { ok: false, error: "Start the application first." };
  if (application.status !== "in_progress") {
    return { ok: false, error: "This application was already submitted." };
  }

  // Verify required steps are complete (defense in depth against direct calls).
  const { steps, completions } = await getOpportunitySteps(opportunityId);
  const completedSet = new Set(completions.map((row) => row.step_id as string));
  for (const step of steps) {
    const stepId = (step.step as { id: string } | null)?.id;
    if (!stepId || !completedSet.has(stepId)) {
      return { ok: false, error: "Complete every step before submitting." };
    }
  }

  const { data: opportunity } = await supabase
    .from("opportunities")
    .select("title, slug")
    .eq("id", opportunityId)
    .single();

  // Quiz answers were collected per-step at completion time; copy them into
  // the immutable application_answers snapshot.
  const answers: Array<{ questionId: string; answer: string }> = [];
  for (const step of steps) {
    const stepId = (step.step as { id: string; kind?: string } | null)?.id;
    if (!stepId) continue;
    const completion = completions.find((row) => row.step_id === stepId);
    const payloadAnswers = (completion?.payload as { answers?: Record<string, string> } | null)
      ?.answers;
    if (!payloadAnswers) continue;
    for (const question of step.questions) {
      const value = payloadAnswers[String(question.id)];
      if (value != null && value !== "") {
        answers.push({ questionId: String(question.id), answer: value });
      }
    }
  }

  if (answers.length > 0) {
    const { error } = await supabase.from("application_answers").insert(
      answers.map((answer) => ({
        application_id: application.id,
        question_id: answer.questionId,
        answer: answer.answer,
      })),
    );
    if (error) return { ok: false, error: "Could not save your answers." };
  }

  const { error: submitError } = await supabase
    .from("applications")
    .update({ status: "submitted" })
    .eq("id", application.id);

  if (submitError) return { ok: false, error: "Could not submit the application." };

  await createNotification({
    userId: user.id,
    kind: "application_submitted",
    title: `Applied: ${opportunity?.title ?? "Opportunity"}`,
    body: "Your application was submitted. We'll notify you when there's an update.",
    link: `/applications/${application.id}`,
  });

  return { ok: true };
}

/**
 * Mark one reusable step complete for the signed-in user (upsert). The step
 * must be attached to a published listing; completions persist across apps.
 */
export async function completeStep(
  opportunityId: string,
  stepTemplateId: string,
  payload: Record<string, unknown>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Platform is not configured yet." };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again." };

  const { data: attached } = await supabase
    .from("opportunity_steps")
    .select("id")
    .eq("opportunity_id", opportunityId)
    .eq("step_id", stepTemplateId)
    .maybeSingle();
  if (!attached) return { ok: false, error: "That step is not part of this application." };

  const { error } = await supabase.from("user_step_completions").upsert(
    {
      user_id: user.id,
      step_id: stepTemplateId,
      payload,
    },
    { onConflict: "user_id,step_id" },
  );

  if (error) return { ok: false, error: "Could not save this step." };
  return { ok: true };
}

export async function withdrawApplication(
  applicationId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Platform is not configured yet." };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again." };

  const { error } = await supabase
    .from("applications")
    .update({ status: "withdrawn" })
    .eq("id", applicationId)
    .eq("user_id", user.id)
    .in("status", ["in_progress", "submitted"]);

  if (error) return { ok: false, error: "Could not withdraw the application." };
  return { ok: true };
}

export async function getApplicationDetail(applicationId: string) {
  const supabase = await createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: application } = await supabase
    .from("applications")
    .select(
      `id, status, started_at, submitted_at, updated_at, review_note,
       opportunity:opportunities (
         id, slug, title, type, currency, pay_min, pay_max, pay_unit, location_label, status
       )`,
    )
    .eq("id", applicationId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!application) return null;

  const { data: answers } = await supabase
    .from("application_answers")
    .select(
      `answer, question:quiz_questions ( prompt, type )`,
    )
    .eq("application_id", applicationId);

  return {
    application: {
      ...application,
      opportunity: single<Record<string, unknown>>(application.opportunity),
    },
    answers: (answers ?? []).map((row) => ({
      answer: row.answer,
      question: single<{ prompt: string; type: string }>(row.question),
    })),
  };
}
