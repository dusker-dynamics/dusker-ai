"use client";

import { motion } from "framer-motion";
import ProgressiveBlur from "@/components/pixel-perfect/progressive-blur";
import { WindowChrome } from "./window-chrome";
import { softMask } from "./soft-mask";

const rows = [
  {
    suite: "Tool use",
    delta: "+0.3",
    good: true,
    spark: "M0 9L12 7L24 8L36 5L48 4",
  },
  {
    suite: "Reasoning",
    delta: "0.0",
    good: true,
    spark: "M0 6L12 6L24 5L36 6L48 6",
  },
  {
    suite: "Browser ops",
    delta: "-0.9",
    good: false,
    spark: "M0 4L12 5L24 4L36 7L48 9",
  },
] as const;

export function RegressionBoardVisual({
  reduced,
}: {
  reduced: boolean | null;
}) {
  return (
    <div className="relative flex min-h-[240px] flex-1 items-center justify-center overflow-hidden bg-[linear-gradient(to_bottom,#f5f5f2_0%,#fafaf8_58%,#ffffff_100%)] px-5 py-8">
      <div className="relative w-full max-w-[300px]" style={softMask}>
        <div className="overflow-hidden rounded-lg border border-[#e2e2dc] bg-white shadow-[0_20px_50px_rgb(36_33_36/0.08)]">
          <WindowChrome
            title="Regression watch · v1.3"
            badge={
              <span className="flex shrink-0 items-center gap-1 font-mono text-[7px] uppercase tracking-[0.08em] text-[#476127]">
                <span className="size-1.5 rounded-full bg-[#7ba957]" />
                Live
              </span>
            }
          />

          <div className="space-y-1.5 p-3.5">
            {rows.map((row, index) => (
              <motion.div
                key={row.suite}
                className="flex items-center justify-between gap-3 rounded border border-[#edede8] bg-[#fbfbf8] px-2.5 py-2"
                initial={reduced ? false : { opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + index * 0.15, duration: 0.4 }}
              >
                <span className="font-mono text-[8px] uppercase tracking-[0.08em] text-[#8a8587]">
                  {row.suite}
                </span>
                <svg
                  viewBox="0 0 48 13"
                  className="h-3 w-12 shrink-0"
                  fill="none"
                  aria-hidden="true"
                >
                  <motion.path
                    d={row.spark}
                    stroke={row.good ? "#7ba957" : "#d8a342"}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    initial={reduced ? false : { pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 + index * 0.15, duration: 0.5 }}
                  />
                </svg>
                <span
                  className={`font-mono text-[9px] font-medium ${
                    row.good ? "text-[#476127]" : "text-[#8a6d1f]"
                  }`}
                >
                  {row.delta}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      <ProgressiveBlur />
    </div>
  );
}
