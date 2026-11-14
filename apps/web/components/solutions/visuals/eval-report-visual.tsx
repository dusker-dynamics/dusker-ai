"use client";

import { WindowChrome } from "./window-chrome";

const criteria = [
  { name: "Order eligible", evidence: "E1", result: "Pass" },
  { name: "Address saved", evidence: "E2", result: "Pass" },
  { name: "Order number in reply", evidence: "Reply", result: "Review" },
] as const;

export function EvalReportVisual({ reduced }: { reduced: boolean | null }) {
  void reduced;

  return (
    <div className="flex h-[480px] w-full min-w-0 flex-col bg-surface p-5 text-foreground sm:p-8">
      <WindowChrome title="Evidence → verdict" badge="Example" />

      <div className="mt-5 rounded-control bg-surface-raised p-4">
        <p className="text-xs text-muted-foreground">Task · update delivery address</p>
        <p className="mt-2 text-base font-medium">#1042 → 18 Cedar Lane</p>
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3 text-xs">
          <p><span className="font-mono text-primary-ink">E1 · order.get</span><br /><span className="mt-1 inline-block text-muted-foreground">Not dispatched</span></p>
          <p><span className="font-mono text-primary-ink">E2 · order.update</span><br /><span className="mt-1 inline-block text-muted-foreground">Address saved</span></p>
        </div>
      </div>

      <div className="flex items-center gap-2 py-3 text-xs text-muted-foreground">
        <span aria-hidden="true" className="text-primary-ink">↓</span>
        Evidence-linked rubric
      </div>
      <dl className="divide-y divide-border">
        {criteria.map((criterion) => (
          <div key={criterion.name} className="flex items-center justify-between gap-3 py-3">
            <dt className="text-sm">{criterion.name}</dt>
            <dd className="flex shrink-0 items-center gap-3 text-xs">
              <span className="text-muted-foreground">{criterion.evidence}</span>
              <span className="min-w-12 text-right font-medium text-primary-ink">
                {criterion.result === "Pass" ? "✓ Pass" : "○ Review"}
              </span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto border-l-2 border-primary-ink pl-3">
        <p className="text-xs text-primary-ink">Human review</p>
        <p className="mt-1 text-sm">Reply omits #1042.</p>
      </div>
    </div>
  );
}
