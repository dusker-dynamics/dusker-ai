"use client";

import { WindowChrome } from "./window-chrome";

const benchmarks = [
  { name: "AutomationBench", before: 30.5, after: 41.6 },
  { name: "τ³ Retail", before: 77.6, after: 86.8 },
  { name: "Toolathlon", before: 41.7, after: 46.0 },
] as const;

export function BenchmarkVisual({ reduced }: { reduced: boolean | null }) {
  void reduced;

  return (
    <div className="flex h-[480px] w-full min-w-0 flex-col bg-surface p-5 text-foreground sm:p-8">
      <WindowChrome title="Published benchmarks" badge="pass@1" />

      <div className="mt-5 flex gap-5 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-2.5 w-5 bg-muted-foreground" />
          Before training
        </span>
        <span className="flex items-center gap-2 text-primary-ink">
          <span aria-hidden="true" className="h-2.5 w-5 bg-primary-ink" />
          After training
        </span>
      </div>

      <dl className="flex flex-1 flex-col justify-around divide-y divide-border">
        {benchmarks.map((benchmark) => (
          <div key={benchmark.name} className="py-5">
            <dt className="text-sm font-medium">{benchmark.name}</dt>
            <dd className="mt-3 space-y-2">
              {[
                { label: "Before training", value: benchmark.before, trained: false },
                { label: "After training", value: benchmark.after, trained: true },
              ].map((result) => (
                <div key={result.label} className="grid grid-cols-[minmax(0,1fr)_56px] items-center gap-3">
                  <span className="sr-only">{result.label}</span>
                  <div className="h-3.5 overflow-hidden rounded-sm bg-surface-raised" aria-hidden="true">
                    <div
                      className={`h-full rounded-sm ${result.trained ? "bg-primary-ink" : "bg-muted-foreground"}`}
                      style={{ width: `${result.value}%` }}
                    />
                  </div>
                  <span className={`text-right font-mono text-sm tabular-nums ${result.trained ? "text-primary-ink" : "text-muted-foreground"}`}>
                    {result.value.toFixed(1)}%
                  </span>
                </div>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
