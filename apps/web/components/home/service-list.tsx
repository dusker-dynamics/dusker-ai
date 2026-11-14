"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  BrainCircuitIcon,
  ChartHistogramIcon,
  GaugeIcon,
  Radar01Icon,
  Activity01Icon,
  Robot01Icon,
  RoboticIcon,
} from "@hugeicons/core-free-icons";
import { motion, useReducedMotion } from "framer-motion";

const services = [
  {
    number: "01",
    title: "AI Agent Benchmarking",
    line: "Score agents on tasks they can't game.",
    icon: ChartHistogramIcon,
  },
  {
    number: "02",
    title: "AI Agent Evaluation",
    line: "Rubric-graded evals with deterministic rewards.",
    icon: GaugeIcon,
  },
  {
    number: "03",
    title: "Enterprise AI Agents",
    line: "Deployed agents for real operational workflows.",
    icon: Robot01Icon,
  },
  {
    number: "04",
    title: "Agent Readiness & Risk Assessment",
    line: "Find failure modes before production does.",
    icon: Radar01Icon,
  },
  {
    number: "05",
    title: "Continuous Monitoring & Regression Testing",
    line: "Regression checks on every release.",
    icon: Activity01Icon,
  },
  {
    number: "06",
    title: "Supervised Fine-Tuning (SFT) & RL",
    line: "Post-training that moves held-out benchmarks.",
    icon: BrainCircuitIcon,
  },
  {
    number: "07",
    title: "Physical AI",
    line: "From teleop data to deployable robot policies.",
    icon: RoboticIcon,
  },
] as const;

export function ServiceList() {
  const reduced = useReducedMotion();

  return (
    <ol className="divide-y divide-[#dedede] overflow-hidden rounded-md border border-[#dedede] bg-white">
      {services.map((service, i) => {
        const Icon = service.icon;

        return (
          <motion.li
            key={service.number}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: 0.35,
              delay: reduced ? 0 : i * 0.04,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Link
              href="/solutions"
              className="group flex items-center gap-4 p-5 transition-colors duration-200 hover:bg-[#fafaf8] motion-reduce:transition-none sm:gap-5 sm:p-6"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-[#e8e8e2] bg-[#fbfbf8] transition-colors duration-200 group-hover:border-[#d7e6f4] group-hover:bg-[#eaf4fd] motion-reduce:transition-none">
                <HugeiconsIcon
                  icon={Icon}
                  size={17}
                  strokeWidth={1.5}
                  className="text-[#526b7e]"
                  aria-hidden="true"
                />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium tracking-[-0.01em] sm:text-base">
                  {service.title}
                </span>
                <span className="mt-0.5 block truncate text-[13px] text-[#686466]">
                  {service.line}
                </span>
              </span>

              <span className="hidden shrink-0 font-mono text-[10px] tabular-nums text-[#c5c5bf] transition-colors duration-200 group-hover:text-[#123c67] motion-reduce:transition-none sm:block">
                {service.number}
              </span>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={17}
                className="shrink-0 text-[#c5c5bf] transition-[color,transform] duration-200 group-hover:translate-x-1 group-hover:text-[#123c67] motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          </motion.li>
        );
      })}
    </ol>
  );
}
