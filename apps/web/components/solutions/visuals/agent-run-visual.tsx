"use client";

import { WindowChrome } from "./window-chrome";

export function AgentRunVisual({ reduced }: { reduced: boolean | null }) {
  void reduced;

  return (
    <div className="flex h-[480px] w-full min-w-0 flex-col bg-surface p-5 text-foreground sm:p-8">
      <WindowChrome title="A bounded agent run" badge="Example" />

      <ol className="mt-5 flex flex-1 flex-col justify-between">
        <li>
          <div className="rounded-control bg-surface-raised px-4 py-3">
            <p className="text-xs text-muted-foreground">01 / Request</p>
            <p className="mt-1 text-sm font-medium">Refund the duplicate charge.</p>
          </div>
        </li>
        <li aria-hidden="true" className="pl-4 text-sm leading-4 text-primary-ink">↓</li>
        <li>
          <div className="border-l-2 border-border px-4 py-2">
            <p className="text-xs text-muted-foreground">02 / Policy + tool checks</p>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              <span>✓ Eligible charge</span>
              <span>✓ Scoped tools</span>
            </div>
          </div>
        </li>
        <li aria-hidden="true" className="pl-4 text-sm leading-4 text-primary-ink">↓</li>
        <li>
          <div className="rounded-control border border-dashed border-primary-ink px-4 py-3">
            <p className="text-xs text-primary-ink">03 / Human approval</p>
            <p className="mt-1 text-sm font-medium">Evidence reviewed → approved</p>
          </div>
        </li>
        <li aria-hidden="true" className="pl-4 text-sm leading-4 text-primary-ink">↓</li>
        <li>
          <div className="rounded-control bg-surface-raised px-4 py-3">
            <p className="text-xs text-muted-foreground">04 / Audited action</p>
            <p className="mt-1 text-sm font-medium">Refund issued</p>
            <p className="mt-2 text-xs text-muted-foreground">Policy · approval · tool receipt</p>
          </div>
        </li>
      </ol>
    </div>
  );
}
