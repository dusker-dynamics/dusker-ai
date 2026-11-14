"use client";

import { motion } from "framer-motion";
import ProgressiveBlur from "@/components/pixel-perfect/progressive-blur";
import { WindowChrome } from "./window-chrome";
import { softMask } from "./soft-mask";

const findings = [
  {
    name: "Prompt injection",
    severity: "High",
    severityClass: "border-[#f0dfc0] bg-[#fdf3e0] text-[#8a6d1f]",
    status: "patch available",
  },
  {
    name: "Tool misuse",
    severity: "Medium",
    severityClass: "border-[#d7e6f4] bg-[#eaf4fd] text-[#526b7e]",
    status: "monitoring",
  },
  {
    name: "Config drift",
    severity: "Low",
    severityClass: "border-[#d8e8c4] bg-[#eef6e2] text-[#476127]",
    status: "resolved",
  },
] as const;

export function ReadinessVisual({ reduced }: { reduced: boolean | null }) {
  return (
    <div className="relative flex min-h-[240px] flex-1 items-center justify-center overflow-hidden bg-[linear-gradient(to_bottom,#eaf4fd_0%,#f5faff_58%,#ffffff_100%)] px-5 py-8">
      <div className="relative w-full max-w-[320px]" style={softMask}>
        <div className="overflow-hidden rounded-lg border border-[#e2e2dc] bg-white shadow-[0_20px_50px_rgb(36_33_36/0.08)]">
          <WindowChrome
            title="Readiness report · agent-v4"
            badge={
              <span className="shrink-0 rounded-full border border-[#e8e8e2] bg-white px-2 py-0.5 font-mono text-[7px] uppercase tracking-[0.08em] text-[#7d787a]">
                Re-run
              </span>
            }
          />

          <div className="space-y-1 p-3.5">
            {findings.map((finding, index) => (
              <motion.div
                key={finding.name}
                className="flex items-center justify-between gap-3 rounded border border-[#edf0e9] bg-[#fbfbf8] px-2.5 py-2"
                initial={reduced ? false : { opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + index * 0.15, duration: 0.4 }}
              >
                <span className="truncate text-[11px] text-[#625d5f]">
                  {finding.name}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span
                    className={`rounded-full border px-2 py-px font-mono text-[7px] uppercase tracking-[0.06em] ${finding.severityClass}`}
                  >
                    {finding.severity}
                  </span>
                  <span className="font-mono text-[8px] text-[#817b7e]">
                    {finding.status}
                  </span>
                </span>
              </motion.div>
            ))}
          </div>

          <div className="border-t border-[#edede8] px-4 py-3">
            <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.1em] text-[#8a8587]">
              <span>Overall readiness</span>
              <span className="font-medium text-[#123c67]">92/100</span>
            </div>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#f0f0eb]">
              <motion.div
                className="h-full rounded-full bg-[#a9d2ff]"
                style={{ width: "92%" }}
                initial={reduced ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{
                  delay: 0.6,
                  duration: 0.7,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            </div>
          </div>
        </div>
      </div>
      <ProgressiveBlur />
    </div>
  );
}
