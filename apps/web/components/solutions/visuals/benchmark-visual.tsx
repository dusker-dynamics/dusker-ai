"use client";

import { motion } from "framer-motion";
import ProgressiveBlur from "@/components/pixel-perfect/progressive-blur";
import { WindowChrome } from "./window-chrome";
import { softMask } from "./soft-mask";

const rows = [
  { rank: 1, model: "dusker-agent-v4", score: "84.1", bar: 84, ours: true },
  { rank: 2, model: "frontier-a-1", score: "79.6", bar: 80, ours: false },
  { rank: 3, model: "frontier-b-2", score: "76.2", bar: 76, ours: false },
  { rank: 4, model: "open-70b", score: "71.8", bar: 72, ours: false },
] as const;

export function BenchmarkVisual({ reduced }: { reduced: boolean | null }) {
  return (
    <div className="relative flex min-h-[240px] flex-1 items-center justify-center overflow-hidden bg-[linear-gradient(to_bottom,#f5f5f2_0%,#fafaf8_58%,#ffffff_100%)] px-5 py-8 sm:min-h-[300px]">
      <div className="relative w-full max-w-[320px]" style={softMask}>
        <div className="overflow-hidden rounded-lg border border-[#e2e2dc] bg-white shadow-[0_20px_50px_rgb(36_33_36/0.08)]">
          <WindowChrome
            title="Dusker Arena · Terminal-Bench 2"
            badge={
              <span className="flex shrink-0 items-center gap-1 rounded-full border border-[#e8e8e2] bg-white px-2 py-0.5 font-mono text-[7px] uppercase tracking-[0.08em] text-[#7d787a]">
                <span className="size-1 rounded-full bg-[#7ba957]" />
                2,000 tasks
              </span>
            }
          />

          <div className="px-4 py-2">
            {rows.map((row, index) => (
              <motion.div
                key={row.model}
                className="border-b border-[#f4f4ef] py-2 last:border-b-0"
                initial={reduced ? false : { opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + index * 0.12, duration: 0.4 }}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="w-3 shrink-0 font-mono text-[9px] text-[#8a8587]">
                      {row.rank}
                    </span>
                    <span
                      className={`truncate font-mono text-[9px] ${
                        row.ours
                          ? "font-medium text-[#123c67]"
                          : "text-[#625d5f]"
                      }`}
                    >
                      {row.model}
                    </span>
                    {row.ours ? (
                      <span className="shrink-0 rounded-full bg-[#dceeff] px-1.5 py-px font-mono text-[7px] uppercase tracking-[0.06em] text-[#123c67]">
                        ours
                      </span>
                    ) : null}
                  </span>
                  <span className="shrink-0 font-mono text-[9px] font-medium text-[#242124]">
                    {row.score}%
                  </span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#f0f0eb]">
                  <motion.div
                    className={`h-full rounded-full ${
                      row.ours ? "bg-[#a9d2ff]" : "bg-[#e2e2dc]"
                    }`}
                    style={{ width: `${row.bar}%` }}
                    initial={reduced ? false : { scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{
                      delay: 0.35 + index * 0.12,
                      duration: 0.6,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                </div>
              </motion.div>
            ))}
          </div>

          <div className="border-t border-[#edede8] bg-[#fbfbf8] px-4 py-2 text-center font-mono text-[7px] uppercase tracking-[0.1em] text-[#969193]">
            pass@1 · harbor harness · deterministic end-state
          </div>
        </div>
      </div>
      <ProgressiveBlur />
    </div>
  );
}
