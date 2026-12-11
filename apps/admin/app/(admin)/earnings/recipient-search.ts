"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasActiveAdminSession } from "@/services/auth.service";

export type Recipient = { id: string; full_name: string };
type Result = { items: Recipient[]; error?: string };

export async function searchRecipients(input: unknown): Promise<Result> {
  if (!(await hasActiveAdminSession())) return { items: [], error: "Active admin session required." };
  const term = typeof input === "string" ? input.trim() : "";
  // PostgREST treats * as an alias for %. Never pass it through as user text.
  if (term.length < 2 || term.length > 80 || term.includes("*") || term.includes("\0")) {
    return { items: [], error: "Enter 2–80 characters of a name without wildcards, or a full user ID." };
  }
  const admin = createAdminClient();
  if (!admin) return { items: [], error: "Recipient search is unavailable." };
  const profiles = admin.from("profiles").select("id, full_name");
  const query = z.uuid().safeParse(term).success ? profiles.eq("id", term)
    : profiles.ilike("full_name", `%${term.replace(/[\\%_]/g, "\\$&")}%`);
  const { data, error } = await query.order("full_name").order("id").limit(12);
  return error ? { items: [], error: "Search failed. Edit the search to try again." } : { items: data ?? [] };
}
