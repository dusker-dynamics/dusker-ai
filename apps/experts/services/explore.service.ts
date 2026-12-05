import "server-only";

import { createClient } from "@/lib/supabase/server";
import { single } from "@/lib/supabase/embed";
import { BADGES } from "@repo/experts-shared/constants";

export type OpportunityCard = {
  id: string;
  slug: string;
  title: string;
  type: string;
  currency: string;
  pay_min: number;
  pay_max: number;
  pay_unit: string;
  contract_label: string;
  location_label: string;
  country_gating: string[];
  status: string;
  published_at: string | null;
  created_at: string;
  steps_total: number;
  steps_completed: number;
  is_saved: boolean;
  description_md: string;
};

export type ExploreFilters = {
  tab: "all" | "project_based" | "one_time";
  query: string;
  payMin: number | null;
  currency: string;
  payUnit: string;
  domain: string | null;
  workArrangement: string | null;
  eligibleOnly: boolean;
  stepsRemaining: boolean;
  sort: "recent" | "pay_desc";
  page: number;
};

export const DEFAULT_FILTERS: ExploreFilters = {
  tab: "all",
  query: "",
  payMin: null,
  currency: "USD",
  payUnit: "hour",
  domain: null,
  workArrangement: null,
  eligibleOnly: false,
  stepsRemaining: false,
  sort: "recent",
  page: 1,
};

/**
 * Published listings for the explore grid. Filters run server-side so
 * bookmarks/eligibility come from one round trip.
 */
export async function listOpportunities(
  filters: Partial<ExploreFilters> = {},
): Promise<{ items: OpportunityCard[]; total: number; page: number }> {
  const merged = { ...DEFAULT_FILTERS, ...filters };
  merged.page = Number.isFinite(merged.page)
    ? Math.min(Math.max(Math.trunc(merged.page), 1), 10_000)
    : 1;
  // `.or()` accepts raw PostgREST filter syntax. Keep search text out of that
  // grammar so commas/parentheses/wildcards cannot alter the filter.
  merged.query = merged.query
    .trim()
    .slice(0, 100)
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .replace(/\s+/g, " ");
  const supabase = await createClient();
  if (!supabase) return { items: [], total: 0, page: merged.page };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { items: [], total: 0, page: merged.page };
  merged.currency = ["USD", "INR"].includes(merged.currency) ? merged.currency : "USD";
  merged.payUnit = ["hour", "task", "year"].includes(merged.payUnit) ? merged.payUnit : "hour";
  if (merged.payMin != null && !Number.isFinite(merged.payMin)) merged.payMin = null;
  // Filtering, member joins, step counts and slicing all happen in PostgreSQL.
  const { data, error } = await supabase.rpc("browse_member_opportunities", { p_filters: merged });
  if (error) throw new Error("Could not load opportunities. Please try again.");
  const result = data as { items: OpportunityCard[]; total: number };
  return { items: result.items.map((row) => ({ ...row, pay_min: Number(row.pay_min), pay_max: Number(row.pay_max) })), total: result.total, page: merged.page };
}

export async function getOpportunityBySlug(slug: string) {
  const supabase = await createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: opportunity } = await supabase
    .from("opportunities")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!opportunity) return null;

  const [steps, saved, application] = await Promise.all([
    supabase
      .from("opportunity_steps")
      .select(
        `id, sort, step_id,
         step:step_templates ( id, name, kind, description )`,
      )
      .eq("opportunity_id", opportunity.id)
      .order("sort"),
    user
      ? supabase
          .from("saved_opportunities")
          .select("opportunity_id")
          .eq("user_id", user.id)
          .eq("opportunity_id", opportunity.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    user
      ? supabase
          .from("applications")
          .select("id, status")
          .eq("user_id", user.id)
          .eq("opportunity_id", opportunity.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const stepRows = steps.data ?? [];
  const stepIds = stepRows
    .map((row) => row.step_id as string)
    .filter(Boolean);

  // quiz_questions references step_templates, not opportunity_steps, so an
  // embedded select on opportunity_steps fails. Fetch counts separately.
  const questionCounts = new Map<string, number>();
  if (stepIds.length > 0) {
    const { data: questionRows } = await supabase
      .from("quiz_questions")
      .select("id, step_id")
      .in("step_id", stepIds);

    for (const question of questionRows ?? []) {
      const key = String(question.step_id);
      questionCounts.set(key, (questionCounts.get(key) ?? 0) + 1);
    }
  }

  const hydratedSteps = stepRows.map((row) => ({
    ...row,
    step: single<{ id: string; name: string; kind: string; description: string }>(row.step),
    questions: Array.from(
      { length: questionCounts.get(String(row.step_id)) ?? 0 },
      () => ({}),
    ),
  }));

  const completions = user
    ? await supabase
        .from("user_step_completions")
        .select("step_id")
        .eq("user_id", user.id)
        .in("step_id", stepIds)
    : { data: [] as Array<{ step_id: string }> };

  const completedSet = new Set(
    (completions.data ?? []).map((row) => row.step_id as string),
  );

  const existingApplication = single<{ id: string; status: string }>(
    application.data,
  );

  return {
    ...opportunity,
    steps: hydratedSteps.map((row) => ({ ...row, completed: completedSet.has(row.step_id) })),
    steps_completed: hydratedSteps.filter((row) => {
      const step = single<{ id: string }>(row.step);
      return step ? completedSet.has(step.id) : false;
    }).length,
    is_saved: Boolean(saved.data),
    application: existingApplication,
  };
}

export async function getOpportunityById(id: string) {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("opportunities")
    .select("*")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();
  if (!data) return null;
  return {
    ...data,
    pay_min: Number(data.pay_min),
    pay_max: Number(data.pay_max),
    country_gating: (data.country_gating as string[]) ?? [],
  };
}

/** Public (no-auth) fetch for listing pages and OG metadata. */
export async function getPublicOpportunity(slug: string) {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("opportunities")
    .select(
      `id, slug, title, type, currency, pay_min, pay_max, pay_unit, contract_label,
       location_label, country_gating, description_md, requirements_md, published_at, status`,
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw new Error("Could not load this opportunity. Please try again.");
  if (!data) return null;
  const { data: steps, error: stepsError } = await supabase
    .from("opportunity_steps")
    .select("id, sort, step:step_templates(id, name, kind, description)")
    .eq("opportunity_id", data.id)
    .order("sort").order("id");
  if (stepsError) throw new Error("Could not load the application requirements. Please try again.");
  return {
    ...data,
    steps: (steps ?? []).map((row) => ({
      ...row,
      step: single<{ id: string; name: string; kind: string; description: string }>(row.step),
      questions: [],
      completed: false,
    })),
    pay_min: Number(data.pay_min),
    pay_max: Number(data.pay_max),
    country_gating: (data.country_gating as string[]) ?? [],
  };
}

export async function listSimilarOpportunities(
  opportunityId: string,
  type: string,
): Promise<OpportunityCard[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("opportunities")
    .select("id, slug, title, type, currency, pay_min, pay_max, pay_unit, contract_label, location_label, country_gating, status, published_at, created_at, description_md")
    .eq("status", "published")
    .eq("type", type)
    .neq("id", opportunityId)
    .order("published_at", { ascending: false })
    .limit(3);
  return (data ?? []).map((row) => ({
    ...row,
    pay_min: Number(row.pay_min),
    pay_max: Number(row.pay_max),
    steps_total: 0,
    steps_completed: 0,
    is_saved: false,
  }));
}

export async function listSavedOpportunities(page = 1): Promise<{ items: OpportunityCard[]; total: number }> {
  const supabase = await createClient();
  if (!supabase) return { items: [], total: 0 };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { items: [], total: 0 };
  const { data, error } = await supabase.rpc("member_saved_page", { p_page: page });
  if (error) throw new Error("Could not load saved opportunities.");
  const result = data as { items: OpportunityCard[]; total: number };
  return { ...result, items: result.items.map((row) => ({ ...row, pay_min: Number(row.pay_min), pay_max: Number(row.pay_max) })) };
}

export async function toggleSaved(
  opportunityId: string,
  saved: boolean,
): Promise<{ ok: true; saved: boolean } | { ok: false; error: string }> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Platform is not configured yet." };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again." };

  if (!saved) {
    const { error } = await supabase
      .from("saved_opportunities")
      .delete()
      .eq("user_id", user.id)
      .eq("opportunity_id", opportunityId);
    if (error) return { ok: false, error: "Could not update your saved list." };
    return { ok: true, saved: false };
  }

  const { error } = await supabase
    .from("saved_opportunities")
    .upsert({ user_id: user.id, opportunity_id: opportunityId }, { onConflict: "user_id,opportunity_id", ignoreDuplicates: true });
  if (error) return { ok: false, error: "Could not save the listing." };
  return { ok: true, saved: true };
}

/** Badge rules (decision #14): New ≤7 days, Early <20 applications. */
export function computeBadges(opportunity: {
  published_at: string | null;
  steps_total: number;
  steps_completed: number;
}): Array<"new" | "early" | "one_click"> {
  const badges: Array<"new" | "early" | "one_click"> = [];
  if (
    opportunity.published_at &&
    Date.now() - new Date(opportunity.published_at).getTime() <=
      BADGES.NEW_DAYS * 24 * 60 * 60 * 1000
  ) {
    badges.push("new");
  }
  if (
    opportunity.steps_total > 0 &&
    opportunity.steps_completed >= opportunity.steps_total
  ) {
    badges.push("one_click");
  }
  return badges;
}
