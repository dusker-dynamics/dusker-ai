import "server-only";
import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
import { getServiceRoleKey, getSupabaseEnv } from "./env";

let adminClient: SupabaseClient | undefined;

/**
 * Service-role client. Server-only: bypasses RLS for trusted operations
 * (admin console actions, notifications fan-out, user lifecycle).
 */
export function createAdminClient(): SupabaseClient | null {
  const env = getSupabaseEnv();
  const serviceRoleKey = getServiceRoleKey();
  if (!env || !serviceRoleKey) return null;
  if (!adminClient) {
    adminClient = createSupabaseClient(env.url, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return adminClient;
}
