import { cronAuthorized } from "@repo/experts-shared/delivery";
import { createAdminClient } from "@/lib/supabase/admin";
import { createLogger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const logger = createLogger("cleanup-cron");

export async function GET(request: Request) {
  if (!cronAuthorized(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return new Response("Unauthorized", { status: 401 });
  }
  const admin = createAdminClient();
  if (!admin) return Response.json({ error: "Console is not configured" }, { status: 503 });
  const { data, error } = await admin.rpc("cleanup_platform_data", { p_limit: 5000 });
  if (error) {
    logger.error("Cleanup failed", { code: error.code });
    return Response.json({ error: "Cleanup failed" }, { status: 503 });
  }
  logger.info("Cleanup finished", { counts: data });
  return Response.json(data);
}
