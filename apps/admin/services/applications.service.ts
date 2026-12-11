import "server-only";
import { decodeChoices } from "@repo/experts-shared/answers";

import { createAdminClient } from "@/lib/supabase/admin";
import { single } from "@/lib/supabase/embed";
import { PAGE_SIZE } from "@repo/experts-shared/constants";
import { hasActiveAdminSession } from "./auth.service";

export type AdminApplicationRow = {
  id: string;
  status: string;
  submitted_at: string | null;
  started_at: string;
  updated_at: string;
  review_note: string;
  user: { id: string; full_name: string; email: string } | null;
  opportunity: {
    id: string;
    slug: string;
    title: string;
    status: string;
  } | null;
};

export async function listApplications(options: {
  opportunityId?: string;
  userId?: string;
  status?: string;
  page?: number;
}): Promise<{ items: AdminApplicationRow[]; total: number }> {
  if (!(await hasActiveAdminSession())) return { items: [], total: 0 };
  const admin = createAdminClient();
  if (!admin) return { items: [], total: 0 };

  const page = options.page ?? 1;
  let query = admin
    .from("applications")
    .select(
      `id, status, submitted_at, started_at, updated_at, review_note,
       user:profiles ( id, full_name ),
       opportunity:opportunities ( id, slug, title, status )`,
      { count: "exact" },
    )
    .order("updated_at", { ascending: false })
    .order("id", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (options.opportunityId)
    query = query.eq("opportunity_id", options.opportunityId);
  if (options.userId) query = query.eq("user_id", options.userId);
  if (options.status && options.status !== "all")
    query = query.eq("status", options.status);

  const { data, count, error } = await query;
  if (error) throw new Error("Could not load applications. Please try again.");
  const userIds = (data ?? [])
    .map((row) => single<{ id: string }>(row.user)?.id)
    .filter((id): id is string => Boolean(id));

  const emails = await userEmails(admin, userIds);

  return {
    items: (data ?? []).map((row) => {
      const user = single<{ id: string; full_name: string }>(row.user);
      return {
        id: row.id as string,
        status: row.status as string,
        submitted_at: (row.submitted_at as string | null) ?? null,
        started_at: row.started_at as string,
        updated_at: row.updated_at as string,
        review_note: (row.review_note as string) ?? "",
        user: user
          ? {
              id: user.id,
              full_name: user.full_name,
              email: emails.get(user.id) ?? "",
            }
          : null,
        opportunity: single<{
          id: string;
          slug: string;
          title: string;
          status: string;
        }>(row.opportunity),
      };
    }),
    total: count ?? 0,
  };
}

export async function getApplicationDetail(applicationId: string) {
  if (!(await hasActiveAdminSession())) return null;
  const admin = createAdminClient();
  if (!admin) throw new Error("Console is not configured.");

  const { data: application, error: applicationError } = await admin
    .from("applications")
    .select(
      `id, status, submitted_at, started_at, updated_at, review_note, user_id, opportunity_id,
       user:profiles ( id, full_name, phone, phone_verified_at, email_verified_at, linkedin_url,
                       summary, status, role ),
       opportunity:opportunities ( id, slug, title, type, currency, pay_min, pay_max, pay_unit )`,
    )
    .eq("id", applicationId)
    .maybeSingle();

  if (applicationError) throw new Error("Could not load application.");
  if (!application) return null;

  const { data: snapshot, error: snapshotError } = await admin.from("application_snapshots")
    .select("steps").eq("application_id", applicationId).maybeSingle();
  if (snapshotError) throw new Error("Could not load the submitted application record.");
  if (snapshot && !Array.isArray(snapshot.steps)) throw new Error("Could not read the submitted application record.");
  const capturedSteps = snapshot?.steps as Array<{ questions: Array<{ prompt: string; type: string; helper_text: string; answer: string | null }> }> | undefined;
  const [answers, authUser, resume, completions, applicationCount] = await Promise.all([
    capturedSteps ? { data: [], error: null } : admin
      .from("application_answers")
      .select(
        `answer, question:quiz_questions ( id, prompt, type, helper_text )`,
      )
      .eq("application_id", applicationId),
    admin.auth.admin.getUserById(application.user_id as string),
    admin
      .from("resumes")
      .select("*")
      .eq("user_id", application.user_id as string)
      .eq("is_active", true)
      .maybeSingle(),
    admin
      .from("user_step_completions")
      .select("step_id, payload, completed_at")
      .eq("user_id", application.user_id as string),
    admin
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", application.user_id as string),
  ]);

  if (answers.error || resume.error || completions.error) throw new Error("Could not load review evidence.");
  const email = authUser?.data?.user?.email ?? "";
  const profile = single<{
    id: string;
    full_name: string;
    phone: string | null;
    phone_verified_at: string | null;
    email_verified_at: string | null;
    linkedin_url: string | null;
    summary: string | null;
    status: string;
    role: string;
  }>(application.user);

  return {
    id: application.id as string,
    status: application.status as string,
    submitted_at: (application.submitted_at as string | null) ?? null,
    started_at: application.started_at as string,
    updated_at: application.updated_at as string,
    review_note: (application.review_note as string) ?? "",
    user: {
      id: String(application.user_id),
      full_name: String(profile?.full_name ?? ""),
      email: authUser.error ? "Unavailable" : email,
      phone: String(profile?.phone ?? ""),
      phone_verified_at: profile?.phone_verified_at ?? null,
      email_verified_at: profile?.email_verified_at ?? null,
      linkedin_url: String(profile?.linkedin_url ?? ""),
      summary: String(profile?.summary ?? ""),
      status: String(profile?.status ?? "unknown"),
      role: String(profile?.role ?? "unknown"),
    },
    application_count: applicationCount.error ? null : applicationCount.count ?? null,
    opportunity: single<{
      id: string;
      slug: string;
      title: string;
      type: string;
      currency: string;
      pay_min: number;
      pay_max: number;
      pay_unit: string;
    }>(application.opportunity),
    answers: capturedSteps ? capturedSteps.flatMap((step) => step.questions.filter((q) => q.answer != null && q.answer !== "").map((q) => ({
      answer: q.type === "multi_choice" ? decodeChoices(q.answer!).join(", ") : q.answer!,
      question: { prompt: q.prompt, type: q.type, helper_text: q.helper_text },
    }))) : (answers.data ?? []).map((row) => ({
      answer: single<{ type: string }>(row.question)?.type === "multi_choice"
        ? decodeChoices(row.answer as string).join(", ")
        : row.answer as string,
      question: single<{ prompt: string; type: string; helper_text: string }>(
        row.question,
      ),
    })),
    resume: resume.data
      ? {
          id: resume.data.id as string,
          original_name: resume.data.original_name as string,
          path: resume.data.path as string,
          size_bytes: resume.data.size_bytes as number,
        }
      : null,
    completions: completions.data ?? [],
  };
}

export async function setApplicationStatus(input: {
  adminId: string;
  applicationId: string;
  status: "in_review" | "accepted" | "rejected";
  expectedStatus: string;
  note?: string;
}): Promise<{ ok: true } | { ok: false; error: string; conflict?: boolean }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };
  if (!(await hasActiveAdminSession())) return { ok: false, error: "Active admin session required." };
  const { data, error } = await admin.rpc("review_application", {
    p_actor: input.adminId, p_id: input.applicationId, p_status: input.status,
    p_expected: input.expectedStatus, p_note: input.note ?? "",
  });
  if (data === "unchanged" || error?.message === "Application changed; refresh before reviewing") {
    return { ok: false, conflict: true, error: "The application status changed. Check the latest decision before continuing; your message was not sent." };
  }
  if (error) return { ok: false, error: "Could not update the application. Check its status before trying again." };
  return { ok: true };
}

async function userEmail(
  admin: NonNullable<ReturnType<typeof createAdminClient>>,
  userId: string,
) {
  const { data } = await admin.auth.admin.getUserById(userId);
  return data?.user?.email ?? null;
}

async function userEmails(
  admin: NonNullable<ReturnType<typeof createAdminClient>>,
  userIds: string[],
): Promise<Map<string, string>> {
  if (userIds.length === 0) return new Map();
  const map = new Map<string, string>();
  for (const userId of userIds) {
    const email = await userEmail(admin, userId);
    if (email) map.set(userId, email);
  }
  return map;
}
