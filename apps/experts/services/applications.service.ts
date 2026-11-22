import "server-only";
import { decodeChoices } from "@repo/experts-shared/answers";
import { isDateOnly } from "@repo/experts-shared/date-only";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { single } from "@/lib/supabase/embed";
import { createLogger } from "@/lib/logger";
import { createNotification } from "./notifications.service";

const logger = createLogger("applications");

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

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
      steps_completed: stepIds.filter((stepId) => completedSet.has(stepId))
        .length,
    };
  });
}

/** Steps (with template info + questions) for one opportunity. */
export async function getOpportunitySteps(opportunityId: string) {
  const supabase = await createClient();
  if (!supabase) return { steps: [], completions: [] };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in to load application steps.");

  const [stepsResult, completionsResult] = await Promise.all([
    supabase
      .from("opportunity_steps")
      .select(
        `id, sort, step_id,
         step:step_templates (
           id, name, kind, description, instructions_md, link_url
         )`,
      )
      .eq("opportunity_id", opportunityId)
      .order("sort", { ascending: true }),
    supabase
      .from("user_step_completions")
      .select("step_id, payload, completed_at").eq("user_id", user.id),
  ]);

  if (stepsResult.error || completionsResult.error) throw new Error("Could not load application progress.");
  const stepRows = stepsResult.data ?? [];
  const stepIds = stepRows
    .map((row) => row.step_id as string)
    .filter(Boolean);

  // quiz_questions references step_templates, not opportunity_steps, so an
  // embedded select on opportunity_steps fails. Fetch and group separately.
  const questionsByStep = new Map<string, Array<Record<string, unknown>>>();
  if (stepIds.length > 0) {
    const { data: questionRows, error: questionsError } = await supabase
      .from("quiz_questions")
      .select(
        "id, step_id, type, prompt, helper_text, image_path, options, max_length, required, sort",
      )
      .in("step_id", stepIds)
      .order("sort", { ascending: true });
    if (questionsError) throw new Error("Could not load screening questions.");

    for (const question of questionRows ?? []) {
      const key = String(question.step_id);
      const bucket = questionsByStep.get(key) ?? [];
      bucket.push(question as Record<string, unknown>);
      questionsByStep.set(key, bucket);
    }
  }

  const steps = stepRows.map((row) => ({
    id: row.id,
    sort: row.sort,
    step: single<Record<string, unknown>>(row.step),
    questions: questionsByStep.get(String(row.step_id)) ?? [],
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

  // Supabase occasionally fails a PostgREST read (network-class error) while
  // the next request succeeds. Treating that as "no application" used to cause
  // a duplicate insert and a misleading 404, so retry before falling back.
  let lastError: unknown = null;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const { data, error } = await supabase
      .from("applications")
      .select("*")
      .eq("user_id", user.id)
      .eq("opportunity_id", opportunityId)
      .maybeSingle();

    if (!error) return data ?? null;
    lastError = error;
    if (attempt === 1) await sleep(300);
  }

  // Trusted fallback: still filtered by the authenticated caller's id and the
  // unique (user_id, opportunity_id) key, so it cannot expose another user's
  // application. Service role bypasses the flaky RLS path.
  const admin = createAdminClient();
  if (admin) {
    const { data, error } = await admin
      .from("applications")
      .select("*")
      .eq("user_id", user.id)
      .eq("opportunity_id", opportunityId)
      .maybeSingle();
    if (!error) return data ?? null;
    lastError = error;
  }

  logger.warn("Could not read application state", {
    opportunityId,
    userId: user.id,
    error: lastError,
  });
  throw new Error("Could not read application state. Please try again.");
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

  // The insert is idempotent thanks to unique (user_id, opportunity_id).
  const [{ data: profile, error: profileError }, { data: opportunity, error: opportunityError }] = await Promise.all([
    supabase.from("profiles").select("status, onboarding_completed_at").eq("id", user.id).single(),
    supabase.from("opportunities").select("status").eq("id", opportunityId).single(),
  ]);
  if (profileError || !profile || profile.status !== "active")
    return { ok: false, error: "An active account is required to start a draft." };
  if (opportunityError || opportunity?.status !== "published")
    return { ok: false, error: "This opportunity is no longer accepting applications." };
  // A transient network failure can still leave the row committed, so a retry
  // that hits 23505 recovers the existing application instead of failing.
  let lastError: unknown = null;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const { data, error } = await supabase
      .from("applications")
      .insert({ user_id: user.id, opportunity_id: opportunityId })
      .select("id")
      .single();

    if (!error && data) {
      if (attempt > 1) {
        logger.info("Application insert recovered after retry", {
          opportunityId,
          userId: user.id,
        });
      }
      return { ok: true, applicationId: data.id };
    }

    lastError = error;

    if (error?.code === "23505") {
      for (let read = 0; read < 3; read += 1) {
        const raced = await getApplicationForOpportunity(opportunityId);
        if (raced) {
          if (raced.status !== "in_progress" && raced.status !== "submitted") {
            return { ok: false, error: "You already applied to this opportunity." };
          }
          return { ok: true, applicationId: raced.id };
        }
        await sleep(300);
      }
    }

    if (attempt === 1) {
      await sleep(400);
    }
  }

  logger.error("Could not start application", {
    opportunityId,
    userId: user.id,
    error: lastError,
  });
  return {
    ok: false,
    error: "We couldn't start your application. Please try again.",
  };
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
    const completion = completions.find((row) => row.step_id === stepId);
    const answers = (
      completion?.payload as { answers?: Record<string, unknown> } | null
    )?.answers;
    for (const question of step.questions) {
      if (!question.required) continue;
      const value = answers?.[String(question.id)];
      if (typeof value !== "string" || value.trim() === "") {
        return {
          ok: false,
          error: "Answer every required screening question.",
        };
      }
    }
  }

  // Migration 0011 captures answers, immutable definitions and notification
  // transactionally with this status transition, including direct API calls.
  const { error: submitError } = await supabase
    .from("applications")
    .update({ status: "submitted" })
    .eq("id", application.id);

  if (submitError)
    return { ok: false, error: "Could not submit the application." };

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

  if (JSON.stringify(payload).length > 64_000) {
    return { ok: false, error: "This step response is too large." };
  }

  const { data: attached } = await supabase
    .from("opportunity_steps")
    .select("id, step:step_templates ( id, kind )")
    .eq("opportunity_id", opportunityId)
    .eq("step_id", stepTemplateId)
    .maybeSingle();
  if (!attached)
    return { ok: false, error: "That step is not part of this application." };

  const template = single<{ id: string; kind: string }>(attached.step);
  if (!template)
    return { ok: false, error: "That application step no longer exists." };

  if (template.kind === "screener_quiz") {
    const answers = payload.answers;
    if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
      return { ok: false, error: "Submit valid screening answers." };
    }
    const { data: questions } = await supabase
      .from("quiz_questions")
      .select("id, type, options, max_length, required")
      .eq("step_id", stepTemplateId);
    const answerMap = answers as Record<string, unknown>;
    const questionIds = new Set(
      (questions ?? []).map((question) => question.id),
    );
    if (Object.keys(answerMap).some((id) => !questionIds.has(id))) {
      return {
        ok: false,
        error: "Submit answers only for this screening step.",
      };
    }
    for (const question of questions ?? []) {
      const value = answerMap[question.id];
      if (
        question.required &&
        (typeof value !== "string" || value.trim() === "")
      ) {
        return {
          ok: false,
          error: "Answer every required screening question.",
        };
      }
      if (value == null || value === "") continue;
      if (typeof value !== "string") {
        return { ok: false, error: "Submit valid screening answers." };
      }
      const limit = question.max_length ?? 5000;
      if (value.trim().length > limit) {
        return {
          ok: false,
          error: `Answers must be ${limit} characters or fewer.`,
        };
      }
      if (["single_choice", "dropdown"].includes(question.type)) {
        const options = Array.isArray(question.options) ? question.options : [];
        if (!options.includes(value)) {
          return { ok: false, error: "Choose one of the available answers." };
        }
      }
      if (question.type === "multi_choice") {
        const options = Array.isArray(question.options) ? question.options : [];
        const choices = decodeChoices(value);
        if (!choices.length || new Set(choices).size !== choices.length || choices.some((choice) => !options.includes(choice))) {
          return { ok: false, error: "Choose only available answers." };
        }
      }
      if (question.type === "number" && !Number.isFinite(Number(value))) {
        return { ok: false, error: "Enter a valid number." };
      }
      if (question.type === "date" && !isDateOnly(value)) {
        return { ok: false, error: "Enter a valid date." };
      }
    }
  } else if (["assessment", "custom"].includes(template.kind)) {
    if (payload.confirmed !== true) {
      return { ok: false, error: "Confirm this step before continuing." };
    }
  } else if (template.kind === "resume") {
    const resumeId =
      typeof payload.resumeId === "string" ? payload.resumeId : "";
    const { data: resume } = await supabase
      .from("resumes")
      .select("id")
      .eq("id", resumeId)
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle();
    if (!resume) return { ok: false, error: "Select your active resume." };
  } else if (template.kind === "work_authorization") {
    const { data: location } = await supabase
      .from("location_details")
      .select("attested_authorized, attested_location, work_auth_verified_at")
      .eq("user_id", user.id)
      .maybeSingle();
    if (
      !location?.attested_authorized ||
      !location.attested_location ||
      !location.work_auth_verified_at
    ) {
      return {
        ok: false,
        error: "Complete work authorization in your profile first.",
      };
    }
  }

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

  const { data, error } = await supabase
    .from("applications")
    .update({ status: "withdrawn" })
    .eq("id", applicationId)
    .eq("user_id", user.id)
    .in("status", ["in_progress", "submitted"])
    .select("id")
    .maybeSingle();

  if (error) return { ok: false, error: "Could not withdraw the application." };
  if (!data)
    return { ok: false, error: "This application can no longer be withdrawn." };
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

  const { data: snapshot, error: snapshotError } = await supabase.from("application_snapshots")
    .select("opportunity, steps").eq("application_id", applicationId).maybeSingle();
  if (snapshotError) throw new Error("Could not load the submitted application record.");
  if (snapshot) {
    const capturedSteps = snapshot.steps as Array<{ questions: Array<{ prompt: string; type: string; answer: string | null }> }>;
    return {
      application: { ...application, opportunity: snapshot.opportunity as Record<string, unknown> },
      answers: capturedSteps.flatMap((step) => step.questions.filter((q) => q.answer != null && q.answer !== "").map((q) => ({
        answer: q.type === "multi_choice" ? decodeChoices(q.answer!).join(", ") : q.answer!,
        question: { prompt: q.prompt, type: q.type },
      }))),
    };
  }

  const { data: answers } = await supabase
    .from("application_answers")
    .select(`answer, question:quiz_questions ( prompt, type )`)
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
