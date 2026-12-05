import { cronAuthorized } from "@repo/experts-shared/delivery";
import { processDeliveries } from "@/services/delivery.service";
import { createLogger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;
const logger = createLogger("delivery-cron");

export async function GET(request: Request) {
  if (!cronAuthorized(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return new Response("Unauthorized", { status: 401 });
  }
  try {
    const result = await processDeliveries(20);
    logger.info("Delivery run finished", result);
    return Response.json(result, { status: result.configured && !result.leaseLost ? 200 : 503 });
  } catch {
    logger.error("Delivery worker failed");
    return Response.json({ error: "Delivery worker failed" }, { status: 503 });
  }
}
