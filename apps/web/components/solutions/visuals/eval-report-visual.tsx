"use client";

import { motion } from "framer-motion";
import ProgressiveBlur from "@/components/pixel-perfect/progressive-blur";
import { WindowChrome } from "./window-chrome";
import { softMask } from "./soft-mask";

const rows = [
  { task: "Reasoning set A", score: "96.1", fill: "88%", status: "pass" },
  { task: "Tool-use traces", score: "91.4", fill: "78%", status: "pass" },
  { task: "Tone calibration", score: "88.7", fill: "64%", status: "review" },
] as const;

export function EvalReportVisual({ reduced }: { reduced: boolean | null }) {
  return (
    <div className="relative flex min-h-[240px] flex-1 items-center justify-center overflow-hidden bg-[linear-gradient(to_bottom,#eaf4fd_0%,#f5faff_58%,#ffffff_100%)] px-5 py-8">
      <div className="relative w-full max-w-[300px]" style={softMask}>
        <div className="overflow-hidden rounded-lg border border-[#e2e2dc] bg-white shadow-[0_20px_50px_rgb(36_33_36/0.08)]">
          <WindowChrome
            title="Eval run · agent-v4"
            badge={
              <span className="flex shrink-0 items-center gap-1 rounded-full border border-[#d8e8c4] bg-[#eef6e2] px-2 py-0.5 font-mono text-[7px] uppercase tracking-[0.08em] text-[#476127]">
                <span className="size-1 rounded-full bg-[#7ba957]" />
                Live
              </span>
            }
          />

          <div className="space-y-1 p-3.5">
            {rows.map((row, index) => (
              <motion.div
                key={row.task}
                initial={reduced ? false : { opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + index * 0.15, duration: 0.4 }}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-[#625d5f]">{row.task}</span>
                  <span className="flex items-center gap-2">
                    <span
                      className={`size-1.5 rounded-full ${
                        row.status === "pass" ? "bg-[#7ba957]" : "bg-[#d8a342]"
                      }`}
                    />
                    <span className="font-mono text-[9px] text-[#817b7e]">
                      {row.score}
                    </span>
                  </span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#f0f0eb]">
                  <motion.div
                    className="h-full rounded-full bg-[#a9d2ff]"
                    style={{ width: row.fill }}
                    initial={reduced ? false : { scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{
                      delay: 0.35 + index * 0.15,
                      duration: 0.6,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                </div>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-3 divide-x divide-[#efefea] border-t border-[#edede8] bg-[#fbfbf8]">
            {[
              { label: "Pass@1", value: "94.2" },
              { label: "Timeouts", value: "1.1%" },
              { label: "Cost/task", value: "$0.42" },
            ].map((stat) => (
              <div key={stat.label} className="px-3 py-2 text-center">
                <p className="font-mono text-[7px] uppercase tracking-[0.1em] text-[#969193]">
                  {stat.label}
                </p>
                <p className="mt-0.5 text-sm font-medium tracking-[-0.02em]">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <ProgressiveBlur />
    </div>
  );
}
