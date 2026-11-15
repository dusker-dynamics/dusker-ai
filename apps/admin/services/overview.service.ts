import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export type OverviewStats = {
  usersTotal: number;
  usersBanned: number;
  opportunitiesPublished: number;
  opportunitiesDraft: number;
  opportunitiesClosed: number;
  applicationsInProgress: number;
  applicationsSubmitted: number;
  applicationsInReview: number;
  applicationsAccepted: number;
  applicationsRejected: number;
  deletionRequestsPending: number;
  earningsRecorded: number;
  earningsPaid: number;
};

export async function getOverviewStats(): Promise<OverviewStats> {
  const admin = createAdminClient();
  if (!admin) {
    return {
      usersTotal: 0,
      usersBanned: 0,
      opportunitiesPublished: 0,
      opportunitiesDraft: 0,
      opportunitiesClosed: 0,
      applicationsInProgress: 0,
      applicationsSubmitted: 0,
      applicationsInReview: 0,
      applicationsAccepted: 0,
      applicationsRejected: 0,
      deletionRequestsPending: 0,
      earningsRecorded: 0,
      earningsPaid: 0,
    };
  }

  const [
    usersTotal,
    usersBanned,
    oppPublished,
    oppDraft,
    oppClosed,
    appsInProgress,
    appsSubmitted,
    appsInReview,
    appsAccepted,
    appsRejected,
    deletionsPending,
    earningsRecorded,
    earningsPaid,
  ] = await Promise.all([
    admin.from("profiles").select("id", { count: "exact", head: true }),
    admin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("status", "banned"),
    admin
      .from("opportunities")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    admin
      .from("opportunities")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),
    admin
      .from("opportunities")
      .select("id", { count: "exact", head: true })
      .eq("status", "closed"),
    admin
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "in_progress"),
    admin
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "submitted"),
    admin
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "in_review"),
    admin
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "accepted"),
    admin
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "rejected"),
    admin
      .from("deletion_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    admin
      .from("earnings_records")
      .select("amount", { count: "exact" })
      .eq("status", "recorded"),
    admin
      .from("earnings_records")
      .select("amount", { count: "exact" })
      .eq("status", "paid"),
  ]);

  const sum = (rows: Array<{ amount: unknown }> | null) =>
    (rows ?? []).reduce((acc, row) => acc + Number(row.amount ?? 0), 0);

  return {
    usersTotal: usersTotal.count ?? 0,
    usersBanned: usersBanned.count ?? 0,
    opportunitiesPublished: oppPublished.count ?? 0,
    opportunitiesDraft: oppDraft.count ?? 0,
    opportunitiesClosed: oppClosed.count ?? 0,
    applicationsInProgress: appsInProgress.count ?? 0,
    applicationsSubmitted: appsSubmitted.count ?? 0,
    applicationsInReview: appsInReview.count ?? 0,
    applicationsAccepted: appsAccepted.count ?? 0,
    applicationsRejected: appsRejected.count ?? 0,
    deletionRequestsPending: deletionsPending.count ?? 0,
    earningsRecorded: sum(earningsRecorded.data),
    earningsPaid: sum(earningsPaid.data),
  };
}

export async function listRecentAudit(limit = 5) {
  const admin = createAdminClient();
  if (!admin) return [];
  const { data } = await admin
    .from("admin_actions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}
