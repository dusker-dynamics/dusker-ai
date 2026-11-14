const benchmarks = [
  { name: "AutomationBench", baseline: 30.5, tuned: 41.6 },
  { name: "τ³ Retail", baseline: 77.6, tuned: 86.8 },
  { name: "Toolathlon", baseline: 41.7, tuned: 46.0 },
] as const;

export function ResearchVisual() {
  return (
    <div className="flex h-full items-center px-6 sm:px-8">
      <div className="w-full">
        <p className="mb-6 font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground">
          Baseline → After one epoch
        </p>
        <div className="space-y-5">
          {benchmarks.map((row) => (
            <div key={row.name}>
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs">
                <span className="text-foreground">{row.name}</span>
                <span className="font-mono tabular-nums text-primary-ink">
                  {row.baseline.toFixed(1)} → {row.tuned.toFixed(1)}
                </span>
              </div>
              <div className="relative h-2 bg-border">
                <div className="absolute inset-y-0 left-0 bg-primary-ink" style={{ width: `${row.tuned}%` }} />
                <div className="absolute inset-y-0 left-0 bg-border-strong" style={{ width: `${row.baseline}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
