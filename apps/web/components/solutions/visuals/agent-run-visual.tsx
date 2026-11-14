"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { CheckIcon } from "@hugeicons/core-free-icons";
import { motion } from "framer-motion";
import ProgressiveBlur from "@/components/pixel-perfect/progressive-blur";
import { WindowChrome } from "./window-chrome";
import { softMask } from "./soft-mask";

const run = [
  { phase: "Task", text: "Process refund request", meta: null },
  { phase: "Plan", text: "Policy check, refund < limit", meta: "0.4s" },
  { phase: "Act", text: "Issue refund, update ledger", meta: "1.2s" },
  { phase: "Verify", text: "Compliant, audit logged", meta: "0.8s" },
] as const;

export function AgentRunVisual({ reduced }: { reduced: boolean | null }) {
  return (
    <div className="relative flex min-h-[240px] flex-1 items-center justify-center overflow-hidden bg-[linear-gradient(to_bottom,#f5f5f2_0%,#fafaf8_58%,#ffffff_100%)] px-5 py-8">
      <div className="relative w-full max-w-[320px]" style={softMask}>
        <div className="overflow-hidden rounded-lg border border-[#e2e2dc] bg-white shadow-[0_20px_50px_rgb(36_33_36/0.08)]">
          <WindowChrome
            title="Agent run · ticket #4821"
            badge={
              <span className="flex shrink-0 items-center gap-1 rounded-full border border-[#d8e8c4] bg-[#eef6e2] px-2 py-0.5 font-mono text-[7px] uppercase tracking-[0.08em] text-[#476127]">
                <span className="size-1 rounded-full bg-[#7ba957]" />
                Live
              </span>
            }
          />

          <div className="space-y-2.5 p-4">
            {run.map((step, index) => (
              <motion.div
                key={step.phase}
                className="flex items-center gap-3"
                initial={reduced ? false : { opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + index * 0.18, duration: 0.4 }}
              >
                <span
                  className={`w-11 shrink-0 font-mono text-[8px] uppercase tracking-[0.1em] ${
                    step.phase === "Verify"
                      ? "text-[#123c67]"
                      : "text-[#8a8587]"
                  }`}
                >
                  {step.phase}
                </span>
                <span className="min-w-0 flex-1 truncate text-[11px] text-[#625d5f]">
                  {step.text}
                </span>
                {step.meta ? (
                  <motion.span
                    className="flex items-center gap-1"
                    initial={reduced ? false : { opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.35 + index * 0.18, duration: 0.3 }}
                  >
                    <span className="flex size-3.5 items-center justify-center rounded-full bg-[#eef6e2]">
                      <HugeiconsIcon
                        icon={CheckIcon}
                        size={8}
                        className="text-[#476127]"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="font-mono text-[8px] text-[#817b7e]">
                      {step.meta}
                    </span>
                  </motion.span>
                ) : null}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      <ProgressiveBlur />
    </div>
  );
}
