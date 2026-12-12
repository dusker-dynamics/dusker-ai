import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type { parsePublicFilters } from "@/lib/opportunity-filters";

export const PUBLIC_PAGE_SIZE = 12;

/** An anonymous projection: no service-role key, auth cookies, or user context. */
export async function listPublicOpportunities(filters: ReturnType<typeof parsePublicFilters>) {
  const env = getSupabaseEnv();
  if (!env) return { configured: false as const, items: [], total: 0, page: 1 };
  const supabase = createClient(env.url, env.anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const buildQuery = () => {
    let query = supabase.from("opportunities")
      .select("id, slug, title, type, currency, pay_min, pay_max, pay_unit, contract_label, location_label, country_gating, published_at", { count: "exact" })
      .eq("status", "published");
    if (filters.type) query = query.eq("type", filters.type);
    if (filters.currency) query = query.eq("currency", filters.currency);
    if (filters.query) query = query.or(`title.ilike.%${filters.query}%,location_label.ilike.%${filters.query}%`);
    return query.order("published_at", { ascending: false }).order("id", { ascending: false });
  };
  let page = filters.page;
  let result = await buildQuery().range((page - 1) * PUBLIC_PAGE_SIZE, page * PUBLIC_PAGE_SIZE - 1);
  // PostgREST can reject a stale offset before returning the exact count.
  if (page > 1 && result.error?.code === "PGRST103") {
    result = await buildQuery().range(0, PUBLIC_PAGE_SIZE - 1);
    page = 1;
  }
  if (result.error) throw new Error("Could not load opportunities. Please try again.");
  const lastPage = Math.max(1, Math.ceil((result.count ?? 0) / PUBLIC_PAGE_SIZE));
  const targetPage = Math.min(filters.page, lastPage);
  if (page !== targetPage) {
    page = targetPage;
    result = await buildQuery().range((page - 1) * PUBLIC_PAGE_SIZE, page * PUBLIC_PAGE_SIZE - 1);
    if (result.error) throw new Error("Could not load opportunities. Please try again.");
  }
  return { configured: true as const, items: result.data ?? [], total: result.count ?? 0, page };
}
