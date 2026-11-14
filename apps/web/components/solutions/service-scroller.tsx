"use client";

import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { BenchmarkVisual } from "./visuals/benchmark-visual";
import { EvalReportVisual } from "./visuals/eval-report-visual";
import { AgentRunVisual } from "./visuals/agent-run-visual";
import { ReadinessVisual } from "./visuals/readiness-visual";
import { RegressionBoardVisual } from "./visuals/regression-board-visual";
import { TrainingCurveVisual } from "./visuals/training-curve-visual";
import { BarWaveVisual } from "./visuals/bar-wave-visual";

const services = [
  {
    number: "01",
    label: "Benchmarking",
    title: "AI Agent Benchmarking",
    line: "Score agents on tasks they can't game.",
    Visual: BenchmarkVisual,
  },
  {
    number: "02",
    label: "Evaluation",
    title: "AI Agent Evaluation",
    line: "Rubric-graded evals with deterministic rewards.",
    Visual: EvalReportVisual,
  },
  {
    number: "03",
    label: "Agents",
    title: "Enterprise AI Agents",
    line: "Deployed agents for real operational workflows.",
    Visual: AgentRunVisual,
  },
  {
    number: "04",
    label: "Risk",
    title: "Agent Readiness & Risk Assessment",
    line: "Find failure modes before production does.",
    Visual: ReadinessVisual,
  },
  {
    number: "05",
    label: "Monitoring",
    title: "Continuous Monitoring & Regression Testing",
    line: "Regression checks on every release.",
    Visual: RegressionBoardVisual,
  },
  {
    number: "06",
    label: "Tuning",
    title: "Supervised Fine-Tuning (SFT) & RL",
    line: "Post-training that moves held-out benchmarks.",
    Visual: TrainingCurveVisual,
  },
  {
    number: "07",
    label: "Physical AI",
    title: "Physical AI",
    line: "From teleop data to deployable robot policies.",
    Visual: BarWaveVisual,
  },
];

export function ServiceScroller() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(Number(entry.target.getAttribute("data-index")));
          }
        }
      },
      // Only the row crossing the viewport's centre becomes active.
      { rootMargin: "-45% 0px -45% 0px" },
    );
    rowRefs.current.forEach((row) => row && observer.observe(row));
    return () => observer.disconnect();
  }, []);

  const select = (index: number) => {
    setActive(index);
    rowRefs.current[index]?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "center",
    });
  };

  return (
    <section className="pb-14 sm:pb-20">
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#686466]">
        What we deliver
      </p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        {/* Sticky visual stage (desktop) */}
        <div className="relative hidden lg:block">
          <div className="sticky top-28 h-[520px] overflow-hidden rounded-2xl border border-[#e3e3df] bg-white">
            {services.map((service, i) => {
              const Visual = service.Visual;

              return (
                <div
                  key={service.number}
                  aria-hidden={i !== active}
                  className={cn(
                    "absolute inset-0 flex transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    i === active
                      ? "opacity-100"
                      : "pointer-events-none opacity-0",
                  )}
                >
                  <Visual reduced={reduced} />
                </div>
              );
            })}

            <span className="absolute bottom-5 left-5 z-40 flex items-center gap-2 rounded-full border border-[#e2e2dc] bg-white/90 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-[#526b7e] shadow-[0_6px_18px_rgb(36_33_36/0.12)] backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-[#a9d2ff]" />
              {services[active]!.number} · {services[active]!.label}
            </span>

            {/* Selection rail */}
            <div className="absolute right-4 top-1/2 z-40 flex -translate-y-1/2 flex-col items-center gap-2">
              {services.map((service, i) => (
                <button
                  key={service.number}
                  type="button"
                  onClick={() => select(i)}
                  aria-label={`Show ${service.title}`}
                  aria-current={i === active}
                  className={cn(
                    "rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    i === active
                      ? "h-6 w-2 bg-[#123c67] ring-2 ring-white/70"
                      : "size-2 bg-[#c5c5bf] hover:bg-[#8b8688]",
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Scroll list */}
        <div className="min-w-0">
          {services.map((service, i) => {
            const Visual = service.Visual;
            const isActive = i === active;

            return (
              <div
                key={service.number}
                ref={(el) => {
                  rowRefs.current[i] = el;
                }}
                data-index={i}
                className="border-b border-[#e3e3df] py-10 first:pt-2 sm:py-12"
              >
                {/* Inline visual (mobile only) */}
                <div className="mb-8 overflow-hidden rounded-xl border border-[#e3e3df] lg:hidden">
                  <Visual reduced={reduced} />
                </div>

                <button
                  type="button"
                  onClick={() => select(i)}
                  className="group flex w-full cursor-pointer items-start gap-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <span
                    className={cn(
                      "mt-1 font-mono text-[11px] tabular-nums transition-colors duration-300 motion-reduce:transition-none",
                      isActive ? "text-[#123c67]" : "text-[#c5c5bf]",
                    )}
                  >
                    {service.number}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "font-mono text-[10px] uppercase tracking-[0.12em] transition-colors duration-300 motion-reduce:transition-none",
                        isActive ? "text-[#123c67]" : "text-[#c5c5bf]",
                      )}
                    >
                      {service.label}
                    </p>
                    <h3
                      className={cn(
                        "mt-2 text-2xl font-medium leading-tight tracking-[-0.03em] transition-colors duration-300 sm:text-[1.75rem] motion-reduce:transition-none",
                        "group-hover:text-[#242124]",
                        isActive ? "text-[#242124]" : "text-[#8b8688]",
                      )}
                    >
                      {service.title}
                    </h3>
                    <p
                      className={cn(
                        "mt-2 max-w-xl text-[15px] leading-7 transition-colors duration-300 motion-reduce:transition-none",
                        isActive ? "text-[#686466]" : "text-[#a3a09b]",
                      )}
                    >
                      {service.line}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-2 shrink-0 text-[#123c67] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                      isActive
                        ? "translate-x-0 opacity-100"
                        : "-translate-x-1 opacity-0",
                    )}
                  >
                    <HugeiconsIcon icon={ArrowRight01Icon} size={20} />
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
