"use client";

import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useReducedMotion } from "framer-motion";
import { BenchmarkVisual } from "./visuals/benchmark-visual";
import { EvalReportVisual } from "./visuals/eval-report-visual";
import { AgentRunVisual } from "./visuals/agent-run-visual";
import { ReadinessVisual } from "./visuals/readiness-visual";
import { RegressionBoardVisual } from "./visuals/regression-board-visual";
import { TrainingCurveVisual } from "./visuals/training-curve-visual";
import { BarWaveVisual } from "./visuals/bar-wave-visual";

const services = [
  {
    id: "benchmarking",
    number: "01",
    title: "AI Agent Benchmarking",
    line: "Real-world tasks. Reproducible scores.",
    Visual: BenchmarkVisual,
  },
  {
    id: "evaluation",
    number: "02",
    title: "AI Agent Evaluation",
    line: "Clear rubrics. Evidence behind every verdict.",
    Visual: EvalReportVisual,
  },
  {
    id: "enterprise-agents",
    number: "03",
    title: "Enterprise AI Agents",
    line: "Your workflows, with the right tools and oversight.",
    Visual: AgentRunVisual,
  },
  {
    id: "readiness",
    number: "04",
    title: "Readiness & Risk Assessment",
    line: "Find failure modes before you ship.",
    Visual: ReadinessVisual,
  },
  {
    id: "monitoring",
    number: "05",
    title: "Monitoring & Regression Testing",
    line: "Catch regressions with every release.",
    Visual: RegressionBoardVisual,
  },
  {
    id: "fine-tuning",
    number: "06",
    title: "Fine-tuning & Reinforcement Learning",
    line: "Better behavior, measured on unseen tasks.",
    Visual: TrainingCurveVisual,
  },
  {
    id: "physical-ai",
    number: "07",
    title: "Physical AI",
    line: "From human demonstrations to robot policies.",
    Visual: BarWaveVisual,
  },
] as const;

export function ServiceScroller() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const current = services[active]!;
  const ActiveVisual = current.Visual;

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const selectHash = () => {
      const index = services.findIndex((service) => `#${service.id}` === window.location.hash);
      if (index < 0) return;
      setActive(index);
      if (desktop.matches) rowRefs.current[index]?.scrollIntoView({ block: "center" });
    };
    selectHash();

    const observer = new IntersectionObserver(
      (entries) => {
        if (!desktop.matches) return;
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number(entry.target.getAttribute("data-index")));
        }
      },
      { rootMargin: "-35% 0px -45% 0px" },
    );
    rowRefs.current.forEach((row) => row && observer.observe(row));
    window.addEventListener("hashchange", selectHash);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", selectHash);
    };
  }, []);

  const select = (index: number) => {
    setActive(index);
    if (window.matchMedia("(min-width: 1024px)").matches) {
      rowRefs.current[index]?.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "center",
      });
    }
  };

  return (
    <div className="grid items-start gap-10 pb-16 sm:pb-20 lg:grid-cols-[1.08fr_1fr] lg:gap-16">
      <div className="hidden lg:sticky lg:top-24 lg:block">
        <div
          role="region"
          aria-label={`Service preview: ${current.title}`}
          data-service={current.id}
          className="overflow-hidden rounded-control border border-border bg-surface"
        >
          <ActiveVisual reduced={reduced} />
        </div>
      </div>
      <ol className="min-w-0 divide-y divide-border border-y border-border">
        {services.map((service, index) => (
          <li
            key={service.id}
            id={service.id}
            ref={(element) => { rowRefs.current[index] = element; }}
            data-index={index}
            className="scroll-mt-28"
          >
            <button
              type="button"
              onClick={() => select(index)}
              aria-pressed={index === active}
              aria-label={`Preview ${service.title}`}
              className={`group flex min-h-[136px] w-full items-center gap-5 border-l-2 px-4 py-7 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none sm:gap-6 ${index === active ? "border-primary-ink bg-surface" : "border-transparent hover:bg-surface/70"}`}
            >
              <span className="self-start pt-1 font-mono text-xs text-muted-foreground">{service.number}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-xl font-medium leading-snug tracking-[-0.02em] sm:text-[22px]">
                  {service.title}
                </span>
                <span className="mt-2 block text-[15px] leading-6 text-muted-foreground">
                  {service.line}
                </span>
              </span>
              <HugeiconsIcon icon={ArrowRight01Icon} size={19} className="shrink-0 text-muted-foreground" aria-hidden="true" />
            </button>
            {index === active ? (
              <div
                role="region"
                aria-label={`Service preview: ${service.title}`}
                className="mb-6 mt-2 overflow-hidden rounded-control border border-border bg-surface lg:hidden"
              >
                <ActiveVisual reduced={reduced} />
              </div>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
