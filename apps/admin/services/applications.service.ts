import "server-only";
import { decodeChoices } from "@repo/experts-shared/answers";

import { createAdminClient } from "@/lib/supabase/admin";
import { single } from "@/lib/supabase/embed";
import { PAGE_SIZE } from "@repo/experts-shared/constants";
import { recordAdminAction } from "./audit.service";
import { sendEmail } from "./email.service";
import { createNotification } from "@/services/notifications.service";
import { escapeHtml } from "@/lib/html";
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

const STATUS_TITLES: Record<string, string> = {
  in_review: "Your application is in review",
  accepted: "You've been accepted 🎉",
  rejected: "Update on your application",
  withdrawn: "Your application was withdrawn",
};

const STATUS_BODIES: Record<string, string> = {
  in_review: "The recruiting team is reviewing your application now.",
  accepted:
    "Congratulations — the team wants to move forward. Watch your email for next steps.",
  rejected:
    "After careful review, the team has decided not to move forward this time. Keep applying — new projects open regularly.",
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
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (options.opportunityId)
    query = query.eq("opportunity_id", options.opportunityId);
  if (options.userId) query = query.eq("user_id", options.userId);
  if (options.status && options.status !== "all")
    query = query.eq("status", options.status);

  const { data, count } = await query;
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
  if (!admin) return null;

  const { data: application } = await admin
    .from("applications")
    .select(
      `id, status, submitted_at, started_at, updated_at, review_note, user_id, opportunity_id,
       user:profiles ( id, full_name, phone, phone_verified_at, email_verified_at, linkedin_url,
                       summary, status, role ),
       opportunity:opportunities ( id, slug, title, type, currency, pay_min, pay_max, pay_unit )`,
    )
    .eq("id", applicationId)
    .maybeSingle();

  if (!application) return null;

  const { data: snapshot, error: snapshotError } = await admin.from("application_snapshots")
    .select("steps").eq("application_id", applicationId).maybeSingle();
  if (snapshotError) throw new Error("Could not load the submitted application record.");
  const capturedSteps = snapshot?.steps as Array<{ questions: Array<{ prompt: string; type: string; helper_text: string; answer: string | null }> }> | undefined;
  const [answers, authUser, resume, completions, applicationCount] = await Promise.all([
    admin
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
      email,
      phone: String(profile?.phone ?? ""),
      phone_verified_at: profile?.phone_verified_at ?? null,
      email_verified_at: profile?.email_verified_at ?? null,
      linkedin_url: String(profile?.linkedin_url ?? ""),
      summary: String(profile?.summary ?? ""),
      status: String(profile?.status ?? "active"),
      role: String(profile?.role ?? "user"),
    },
    application_count: applicationCount.count ?? 0,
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
      answer: row.answer as string,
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
  note?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { data: current } = await admin
    .from("applications")
    .select("id, status, user_id, opportunity_id")
    .eq("id", input.applicationId)
    .single();
  if (!current) return { ok: false, error: "Application not found." };
  if (!["submitted", "in_review"].includes(current.status)) return { ok: false, error: "Only submitted applications can be reviewed." };
  if (current.status === input.status) return { ok: true };

  const { data: changed, error } = await admin
    .from("applications")
    .update({
      status: input.status,
      review_note: input.note ?? "",
    })
    .eq("id", input.applicationId)
    .eq("status", current.status)
    .select("id").maybeSingle();
  if (error) return { ok: false, error: error.message };
  if (!changed) return { ok: false, error: "This application changed while you were reviewing. Refresh before trying again." };

  const { data: opportunity } = await admin
    .from("opportunities")
    .select("title")
    .eq("id", current.opportunity_id as string)
    .single();

  const title = opportunity?.title ?? "your application";
  const userId = current.user_id as string;

  await createNotification({
    userId,
    kind: `application_${input.status}`,
    title: STATUS_TITLES[input.status] ?? "Update on your application",
    body: `${STATUS_BODIES[input.status] ?? ""} (${title})`.trim(),
    link: `/applications/${input.applicationId}`,
    options: { ignorePreferences: true },
  });

  const email = await userEmail(admin, userId);
  if (email) {
    await sendEmail({
      userId,
      to: email,
      kind: `application_${input.status}`,
      subject: `${STATUS_TITLES[input.status] ?? "Update"} — ${title}`,
      html: buildStatusEmailHtml(title, input.status, input.note ?? ""),
    });
  }

  await recordAdminAction({
    adminId: input.adminId,
    action: `application_${input.status}`,
    targetType: "application",
    targetId: input.applicationId,
    details: { note: input.note ?? "", previousStatus: current.status },
  });

  return { ok: true };
}

function buildStatusEmailHtml(
  title: string,
  status: string,
  note: string,
): string {
  const heading = STATUS_TITLES[status] ?? "Update on your application";
  const body = STATUS_BODIES[status] ?? "";
  const safeTitle = escapeHtml(title);
  const safeNote = escapeHtml(note);
  return [
    `<h2>${heading}</h2>`,
    `<p>Regarding your application to <strong>${safeTitle}</strong>:</p>`,
    `<p>${body}</p>`,
    note ? `<p><em>Recruiter note:</em> ${safeNote}</p>` : "",
    `<p style="color:#64645f">Dusker Experts</p>`,
  ].join("\n");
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
