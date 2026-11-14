"use client";

import { motion, useReducedMotion } from "framer-motion";
import { WindowChrome } from "@/components/solutions/visuals/window-chrome";

// Research visual: a benchmark "delta dumbbell" in a site-style window —
// one row per suite, baseline dot (sky) and tuned dot (ink) on a shared
// track, with the tuned dot sliding to its post-training position on
// reveal. Direct labels and deltas so color is never the only signal.
const benchmarks = [
  { name: "AutomationBench", baseline: 30.5, tuned: 41.6 },
  { name: "τ³ Retail", baseline: 77.6, tuned: 86.8 },
  { name: "Toolathlon", baseline: 41.7, tuned: 46.0 },
  { name: "SWE-Bench Ext", baseline: 62.0, tuned: 68.3 },
] as const;

const SKY = "#b8dcff";
const INK = "#242124";

export function ResearchVisual() {
  const reduced = useReducedMotion();

  return (
    <div className="flex h-full items-center justify-center bg-[linear-gradient(to_bottom,#f5f5f2_0%,#fafaf8_58%,#ffffff_100%)] px-6 py-10 sm:px-8">
      <div className="w-full max-w-[560px] overflow-hidden rounded-xl border border-[#e2e2dc] bg-white shadow-[0_24px_70px_rgb(36_33_36/0.1)]">
        <WindowChrome
          title="Benchmark deltas · pass@1"
          badge={
            <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#e8e8e2] bg-white px-2 py-0.5 font-mono text-[7px] uppercase tracking-[0.08em] text-[#7d787a]">
              <span className="size-1 rounded-full bg-[#7ba957]" />
              Live
            </span>
          }
        />

        <div className="px-6 py-2">
          {benchmarks.map((row, i) => {
            const delta = row.tuned - row.baseline;

            return (
              <div
                key={row.name}
                className="flex items-center gap-4 border-b border-[#f2f2ed] py-4 last:border-b-0"
              >
                <span className="w-[110px] shrink-0 truncate font-mono text-[10px] uppercase tracking-[0.08em] text-[#817b7e]">
                  {row.name}
                </span>

                <div className="relative h-4 min-w-0 flex-1">
                  {/* Track */}
                  <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#e3e3dd]" />

                  {/* Delta connector */}
                  <motion.div
                    className="absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-[#123c67]/25"
                    style={{ left: `${row.baseline}%`, width: `${delta}%`, originX: 0 }}
                    initial={reduced ? false : { scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 0.7, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                  />

                  {/* Baseline dot */}
                  <motion.span
                    className="absolute top-1/2"
                    style={{ left: `${row.baseline}%` }}
                    initial={reduced ? false : { opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 0.4, delay: i * 0.12 }}
                  >
                    <span
                      className="block size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white"
                      style={{ background: SKY }}
                    />
                  </motion.span>

                  {/* Tuned dot slides out from the baseline */}
                  <motion.span
                    className="absolute top-1/2"
                    style={{ left: `${row.baseline}%` }}
                    initial={reduced ? false : { left: `${row.baseline}%`, opacity: 0 }}
                    whileInView={{ left: `${row.tuned}%`, opacity: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ type: "spring", stiffness: 110, damping: 19, delay: 0.15 + i * 0.12 }}
                  >
                    <span
                      className="block size-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{ background: INK }}
                    />
                  </motion.span>
                </div>

                <span className="w-10 shrink-0 text-right font-mono text-[10px] font-medium tabular-nums text-[#123c67]">
                  +{delta.toFixed(1)}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-4 border-t border-[#efefea] bg-[#fbfbf8] px-6 py-2.5 font-mono text-[8px] uppercase tracking-[0.1em] text-[#969193]">
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full" style={{ background: SKY }} />
            Baseline
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full" style={{ background: INK }} />
            After one epoch
          </span>
          <span className="ml-auto">pass@1</span>
        </div>

        <p className="border-t border-[#edede8] bg-[#fbfbf8] px-6 py-2.5 text-center font-mono text-[8px] uppercase tracking-[0.1em] text-[#969193]">
          Held-out suites · Evals Sep 25 to Oct 5, 2026 · Reproducible harness
        </p>
      </div>
    </div>
  );
}
