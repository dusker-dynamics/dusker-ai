import { formatShortDate } from "@repo/experts-shared/format";
import { listDeletionRequests } from "@/services/deletions.service";
import { Badge } from "@/components/ui/badge";
import { DeletionDecisionButtons } from "@/components/deletions/decision-buttons";

export const dynamic = "force-dynamic";

const TONES: Record<string, "neutral" | "success" | "warning" | "destructive"> = {
  pending: "warning",
  processed: "success",
  rejected: "destructive",
};

export default async function DeletionsPage() {
  const { items } = await listDeletionRequests();
  const pending = items.filter((item) => item.status === "pending");
  const processed = items.filter((item) => item.status !== "pending");

  return (
    <div className="flex flex-col gap-6 px-5 py-6 sm:px-8">
      <header>
        <h1 className="text-2xl font-medium tracking-[-0.02em]">Deletion requests</h1>
        <p className="text-sm text-muted-foreground">
          Processing hard-deletes the account and all of its data via cascades.
        </p>
      </header>

      <section aria-label="Pending" className="flex flex-col gap-3">
        <h2 className="text-lg font-medium tracking-[-0.01em]">Pending ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="rounded-panel border border-border bg-surface-raised px-4 py-6 text-center text-sm text-muted-foreground">
            Nothing waiting. 🎉
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {pending.map((request) => (
              <li key={request.id} className="rounded-panel border border-border bg-surface-raised px-4 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {request.user_name || "Unknown"}{" "}
                      <span className="text-xs font-normal text-subtle-foreground">
                        {request.user_email}
                      </span>
                    </p>
                    <p className="mt-1 text-[13px] text-muted-foreground">
                      Requested {formatShortDate(request.requested_at)}
                      {request.reason ? ` — “${request.reason}”` : " (no reason given)"}
                    </p>
                  </div>
                  <DeletionDecisionButtons requestId={request.id} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {processed.length > 0 ? (
        <section aria-label="Processed" className="flex flex-col gap-3">
          <h2 className="text-lg font-medium tracking-[-0.01em]">Processed ({processed.length})</h2>
          <div className="flex flex-col divide-y divide-border rounded-panel border border-border bg-surface-raised">
            {processed.map((request) => (
              <div key={request.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[13px]">
                    {request.user_name || request.user_email || request.user_id.slice(0, 8) + "…"}
                    <span className="ml-2 text-subtle-foreground">
                      {formatShortDate(request.requested_at)}
                      {request.processed_at ? ` → ${formatShortDate(request.processed_at)}` : ""}
                    </span>
                  </p>
                  {request.note ? (
                    <p className="text-xs text-subtle-foreground">Note: {request.note}</p>
                  ) : null}
                </div>
                <Badge tone={TONES[request.status] ?? "neutral"}>{request.status}</Badge>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
