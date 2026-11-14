"use client";

import { Fragment } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { motion, useReducedMotion } from "framer-motion";

const steps = [
  { index: "01", name: "Assess", caption: "Readiness and risk" },
  { index: "02", name: "Benchmark", caption: "Eval on our suites" },
  { index: "03", name: "Tune", caption: "SFT and RL" },
  { index: "04", name: "Monitor", caption: "Regression watch" },
] as const;

export function EngagementSteps() {
  const reduced = useReducedMotion();

  return (
    <section className="border-t border-[#dedede] pb-14 pt-14 sm:pb-20 sm:pt-20">
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#686466]">
        How an engagement runs
      </p>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-stretch">
        {steps.map((step, i) => (
          <Fragment key={step.index}>
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{
                duration: 0.5,
                delay: i * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex-1 rounded-md border border-[#dedede] bg-white p-6 transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#e7e7e3] hover:shadow-[0_18px_36px_-22px_rgba(36,33,36,0.3)] motion-reduce:transition-none"
            >
              <p className="font-mono text-[11px] tabular-nums text-[#123c67]">
                {step.index}
              </p>
              <p className="mt-3 text-lg font-medium tracking-[-0.02em]">
                {step.name}
              </p>
              <p className="mt-1 text-sm text-[#686466]">{step.caption}</p>
            </motion.div>
            {i < steps.length - 1 ? (
              <motion.div
                aria-hidden="true"
                className="hidden items-center px-0.5 sm:flex"
                initial={reduced ? false : { opacity: 0, x: -6 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 + 0.2, duration: 0.35 }}
              >
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={18}
                  className="text-[#817b7e]"
                />
              </motion.div>
            ) : null}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
