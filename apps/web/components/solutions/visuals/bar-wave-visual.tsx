"use client";

import { WindowChrome } from "./window-chrome";

export function BarWaveVisual({ reduced }: { reduced: boolean | null }) {
  void reduced;

  return (
    <div className="flex h-[480px] w-full min-w-0 flex-col bg-surface p-5 text-foreground sm:p-8">
      <WindowChrome title="Motion → learning" badge="Example" />

      <figure className="mt-5 flex min-h-0 flex-1 flex-col rounded-control bg-surface-raised p-4">
        <figcaption className="text-sm font-medium">Teleoperated pick &amp; place</figcaption>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs">
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-0.5 w-5 bg-primary-ink" />
            Shoulder
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="w-5 border-t-2 border-dashed border-foreground" />
            Wrist
          </span>
          <span className="text-muted-foreground">Joint position</span>
        </div>
        <svg
          viewBox="0 0 600 220"
          preserveAspectRatio="none"
          className="mt-5 min-h-0 w-full flex-1"
          fill="none"
          role="img"
          aria-label="Illustrative shoulder and wrist traces through reach, grasp, transfer, and release. Dotted boundaries mark the selected episode."
        >
          <path d="M24 10H576V210H24Z" className="fill-surface" />
          {[30, 110, 190].map((y) => (
            <path key={y} d={`M0 ${y}H600`} className="stroke-border" vectorEffect="non-scaling-stroke" />
          ))}
          {[150, 300, 450].map((x) => (
            <path key={x} d={`M${x} 10V210`} className="stroke-border" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
          ))}
          <path d="M24 10V210M576 10V210" className="stroke-primary-ink" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
          <path d="M0 183H24C64 183 88 86 132 81S186 79 225 79H272C318 79 344 36 384 36H434C482 36 514 118 548 118H600" className="stroke-primary-ink" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          <path d="M0 145H24C76 145 91 127 130 127H165C194 127 190 171 222 171H274C320 171 345 94 385 94H450C491 94 504 155 546 155H600" className="stroke-foreground" strokeWidth="2" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
          <circle cx="24" cy="183" r="5" className="fill-primary-ink" />
          <circle cx="576" cy="118" r="5" className="fill-primary-ink" />
        </svg>
        <div className="mt-3 grid grid-cols-4 gap-2 text-center text-xs text-muted-foreground">
          <span>Reach</span>
          <span>Grasp</span>
          <span>Transfer</span>
          <span>Release</span>
        </div>
      </figure>

      <ol className="mt-5 grid grid-cols-3 gap-3 text-sm">
        <li><span className="block text-xs text-primary-ink">01 / Capture</span><span className="mt-1 block">Teleoperate</span></li>
        <li><span className="block text-xs text-primary-ink">02 / Curate</span><span className="mt-1 block">Verify episode</span></li>
        <li><span className="block text-xs text-primary-ink">03 / Learn</span><span className="mt-1 block">Train + evaluate</span></li>
      </ol>
    </div>
  );
}
