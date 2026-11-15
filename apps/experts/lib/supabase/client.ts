import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

let client: SupabaseClient | undefined;

/** Browser-side Supabase client (anon key, RLS applies). Null if unconfigured. */
export function createClient(): SupabaseClient | null {
  const env = getSupabaseEnv();
  if (!env) return null;
  if (!client) {
    client = createBrowserClient(env.url, env.anonKey);
  }
  return client;
}
