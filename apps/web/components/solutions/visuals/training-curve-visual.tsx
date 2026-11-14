"use client";

import { WindowChrome } from "./window-chrome";

export function TrainingCurveVisual({ reduced }: { reduced: boolean | null }) {
  void reduced;

  return (
    <div className="flex h-[480px] w-full min-w-0 flex-col bg-surface p-5 text-foreground sm:p-8">
      <WindowChrome title="Select for generalization" badge="Example" />

      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs">
        <span className="flex items-center gap-2">
          <span className="w-5 border-t-2 border-foreground" aria-hidden="true" />
          Training
        </span>
        <span className="flex items-center gap-2 text-primary-ink">
          <span className="w-5 border-t-2 border-dashed border-primary-ink" aria-hidden="true" />
          Held-out tasks
        </span>
      </div>

      <figure className="mt-5 flex min-h-0 flex-1 flex-col">
        <p className="text-xs text-muted-foreground">Normalized reward</p>
        <div className="mt-3 flex min-h-0 flex-1 gap-3">
          <div className="flex shrink-0 flex-col justify-between font-mono text-xs text-muted-foreground" aria-hidden="true">
            <span>1.0</span>
            <span>0.5</span>
            <span>0.0</span>
          </div>
          <svg
            viewBox="0 0 600 256"
            preserveAspectRatio="none"
            className="h-full min-h-0 min-w-0 flex-1"
            fill="none"
            role="img"
            aria-label="Illustrative curves, not measured results. Training reward rises, while held-out reward peaks at selected checkpoint 6 then declines."
          >
            {[1, 128, 255].map((y) => (
              <path key={y} d={`M0 ${y}H600`} className="stroke-border" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
            <path d="M0 255H600" className="stroke-muted-foreground" vectorEffect="non-scaling-stroke" />
            <path d="M450 0V255" className="stroke-primary-ink" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
            <path d="M0 228L75 199L150 159L225 119L300 86L375 61L450 39L525 23L600 12" className="stroke-foreground" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <path d="M0 236L75 212L150 177L225 142L300 116L375 103L450 95L525 116L600 145" className="stroke-primary-ink" strokeWidth="3" strokeDasharray="7 6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <circle cx="450" cy="95" r="7" className="fill-surface-raised stroke-primary-ink" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <div className="mt-3 ml-9 flex justify-between font-mono text-xs text-muted-foreground" aria-hidden="true">
          <span>0</span>
          <span>2</span>
          <span>4</span>
          <span className="text-primary-ink">6 ↑</span>
          <span>8</span>
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground">Training checkpoint</p>
        <figcaption className="mt-5 border-t border-border pt-4 text-sm">
          <span className="font-medium text-primary-ink">Checkpoint 6</span>
          <span className="text-muted-foreground"> · best held-out reward. Illustrative.</span>
        </figcaption>
      </figure>
    </div>
  );
}
