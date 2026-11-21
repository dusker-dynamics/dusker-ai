"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  CheckIcon,
} from "@hugeicons/core-free-icons";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { BenchmarkVisual } from "./visuals/benchmark-visual";
import { EvalReportVisual } from "./visuals/eval-report-visual";
import { AgentRunVisual } from "./visuals/agent-run-visual";
import { ReadinessVisual } from "./visuals/readiness-visual";
import { RegressionBoardVisual } from "./visuals/regression-board-visual";
import { TrainingCurveVisual } from "./visuals/training-curve-visual";
import { BarWaveVisual } from "./visuals/bar-wave-visual";
import styles from "./solutions.module.css";
import catalogStyles from "@/components/datasets/datasets.module.css";

const services = [
  {
    id: "benchmarking",
    number: "01",
    title: "AI Agent Benchmarking",
    stage: "Measure",
    bestFor: "You need a trustworthy baseline.",
    outputs: ["Task suite", "Evaluation harness", "Baseline scores"],
    line: "Real-world tasks. Reproducible scores.",
    deliverable:
      "A task suite, a repeatable harness, and a baseline you can compare against.",
    Visual: BenchmarkVisual,
  },
  {
    id: "evaluation",
    number: "02",
    title: "AI Agent Evaluation",
    stage: "Measure",
    bestFor: "You know the score, but not why it fails.",
    outputs: ["Scoring rubrics", "Trace reviews", "Failure analysis"],
    line: "Clear rubrics. Evidence behind every verdict.",
    deliverable:
      "Evaluation rubrics and trace-level reports that explain where an agent fails.",
    Visual: EvalReportVisual,
  },
  {
    id: "enterprise-agents",
    number: "03",
    title: "Enterprise AI Agents",
    stage: "Build",
    bestFor: "You have a workflow ready to automate.",
    outputs: ["Tool integrations", "Review gates", "Workflow agents"],
    line: "Your workflows, with the right tools and oversight.",
    deliverable:
      "Workflow-specific agents with tool integrations and human review points.",
    Visual: AgentRunVisual,
  },
  {
    id: "readiness",
    number: "04",
    title: "Readiness & Risk Assessment",
    stage: "Measure",
    bestFor: "You need to decide whether to deploy.",
    outputs: ["Risk assessment", "Failure modes", "Release criteria"],
    line: "Find failure modes before you ship.",
    deliverable:
      "A risk assessment with failure modes and criteria for deployment readiness.",
    Visual: ReadinessVisual,
  },
  {
    id: "monitoring",
    number: "05",
    title: "Monitoring & Regression Testing",
    stage: "Operate",
    bestFor: "You need confidence in every release.",
    outputs: ["Regression suite", "Release comparisons", "Workflow checks"],
    line: "Catch regressions with every release.",
    deliverable:
      "Regression suites and release comparisons built around your production workflows.",
    Visual: RegressionBoardVisual,
  },
  {
    id: "fine-tuning",
    number: "06",
    title: "Fine-tuning & Reinforcement Learning",
    stage: "Improve",
    bestFor: "Your model needs task-specific improvement.",
    outputs: ["Training runs", "Checkpoint selection", "Held-out evaluation"],
    line: "Better behavior, measured on unseen tasks.",
    deliverable:
      "Training and checkpoint selection validated against held-out tasks.",
    Visual: TrainingCurveVisual,
  },
  {
    id: "physical-ai",
    number: "07",
    title: "Physical AI",
    stage: "Build",
    bestFor: "You’re building for the physical world.",
    outputs: ["Demonstration data", "Embodied tasks", "Evaluation workflows"],
    line: "From human demonstrations to robot policies.",
    deliverable:
      "Demonstration data and evaluation workflows for embodied systems.",
    Visual: BarWaveVisual,
  },
] as const;

function ServicePreview({
  service,
  reduced,
}: {
  service: (typeof services)[number];
  reduced: boolean | null;
}) {
  const Visual = service.Visual;
  return (
    <div
      className={`${styles.visual} overflow-hidden rounded-panel border border-border-strong bg-background`}
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 font-mono text-xs sm:px-8">
        <p className="text-muted-foreground">
          Service {service.number} / {service.stage}
        </p>
        <p className="text-primary-ink">Inside the work</p>
      </div>
      <div className={styles.visualCanvas}>
        <Visual reduced={reduced} />
      </div>
      <div
        className={`${styles.previewFooter} border-t border-border px-5 py-5 sm:px-8`}
      >
        <h3 className="text-xl font-medium leading-snug tracking-[-0.02em]">
          {service.title}
        </h3>
        <p className="mt-2 text-sm leading-6">{service.deliverable}</p>
        <ul
          aria-label="Deliverables"
          className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground"
        >
          {service.outputs.map((output) => (
            <li key={output} className="inline-flex items-center gap-1.5">
              <HugeiconsIcon
                icon={CheckIcon}
                size={14}
                aria-hidden="true"
                className="text-primary-ink"
              />
              {output}
            </li>
          ))}
        </ul>
        <Link
          href={`/company/contact?service=${service.id}`}
          className="mt-3 inline-flex min-h-8 items-center gap-2 rounded-control bg-primary px-3 py-1.5 font-mono text-xs text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none [@media(pointer:coarse)]:min-h-11"
        >
          Discuss this service<span className="sr-only">: {service.title}</span>
          <HugeiconsIcon
            icon={ArrowUpRight01Icon}
            size={16}
            aria-hidden="true"
          />
        </Link>
      </div>
    </div>
  );
}

function scrollToServiceRow(
  row: HTMLLIElement | null | undefined,
  container: HTMLDivElement | null,
  behavior: ScrollBehavior,
) {
  if (!row || !container) return;
  const panelHeight = Math.min(window.innerHeight - 120, 800);
  const bottomPadding = Number.parseFloat(
    getComputedStyle(container).paddingBottom,
  );
  const stickyLimit =
    container.getBoundingClientRect().bottom +
    window.scrollY -
    bottomPadding -
    panelHeight -
    96;
  window.scrollTo({
    top: Math.min(
      row.getBoundingClientRect().top + window.scrollY - 112,
      stickyLimit,
    ),
    behavior,
  });
}

export function ServiceScroller() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const explicitSelection = useRef(false);
  const current = services[active]!;

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const selectHash = () => {
      const index = services.findIndex(
        (service) => `#${service.id}` === window.location.hash,
      );
      if (index < 0) return;
      explicitSelection.current = true;
      setActive(index);
      if (desktop.matches) {
        scrollToServiceRow(
          rowRefs.current[index],
          scrollerRef.current,
          "instant",
        );
      }
    };
    selectHash();

    let scrollFrame = 0;
    const updateFromScroll = () => {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = requestAnimationFrame(() => {
        if (!desktop.matches || explicitSelection.current) return;
        let index = 0;
        rowRefs.current.forEach((row, rowIndex) => {
          if (row && row.getBoundingClientRect().top <= 160) index = rowIndex;
        });
        setActive(index);
      });
    };
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll);

    // A click must not be replaced by scrollspy during its own auto-scroll.
    // Resume automatic selection when the visitor starts scrolling again.
    const resumeScrollSelection = () => {
      explicitSelection.current = false;
    };
    const resumeOnScrollKey = (event: KeyboardEvent) => {
      if (
        [
          "ArrowDown",
          "ArrowUp",
          "PageDown",
          "PageUp",
          "Home",
          "End",
          " ",
        ].includes(event.key)
      ) {
        resumeScrollSelection();
      }
    };
    window.addEventListener("wheel", resumeScrollSelection, { passive: true });
    window.addEventListener("touchstart", resumeScrollSelection, {
      passive: true,
    });
    window.addEventListener("pointerdown", resumeScrollSelection);
    window.addEventListener("keydown", resumeOnScrollKey);

    window.addEventListener("hashchange", selectHash);
    window.addEventListener("popstate", selectHash);
    return () => {
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
      window.removeEventListener("wheel", resumeScrollSelection);
      window.removeEventListener("touchstart", resumeScrollSelection);
      window.removeEventListener("pointerdown", resumeScrollSelection);
      window.removeEventListener("keydown", resumeOnScrollKey);
      window.removeEventListener("hashchange", selectHash);
      window.removeEventListener("popstate", selectHash);
    };
  }, []);

  const select = (index: number) => {
    explicitSelection.current = true;
    setActive(index);
    window.history.replaceState(null, "", `#${services[index]!.id}`);
    if (window.matchMedia("(min-width: 1024px)").matches) {
      scrollToServiceRow(
        rowRefs.current[index],
        scrollerRef.current,
        reduced ? "instant" : "smooth",
      );
    }
  };

  return (
    <div
      ref={scrollerRef}
      className="grid items-start gap-6 pb-16 sm:pb-24 lg:grid-cols-[1fr_1.08fr] lg:gap-8"
    >
      <p role="status" className="sr-only">
        Selected service: {current.title}
      </p>
      <ol
        aria-label="Choose a service to preview"
        className={`${styles.serviceList} grid min-w-0 gap-3`}
      >
        {services.map((service, index) => (
          <li
            key={service.id}
            id={service.id}
            ref={(element) => {
              rowRefs.current[index] = element;
            }}
            data-index={index}
            className="min-w-0 scroll-mt-28"
          >
            <button
              type="button"
              onClick={() => select(index)}
              aria-pressed={index === active}
              aria-label={`Preview ${service.title}`}
              className={`${styles.serviceRow} ${catalogStyles.libraryCard} group flex w-full cursor-pointer items-start gap-4 overflow-hidden rounded-panel border border-dashed border-border-strong bg-background p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:p-6`}
            >
              <span
                className={`${styles.serviceNumber} pt-1 font-mono text-xs text-muted-foreground`}
                aria-hidden="true"
              >
                {service.number}
              </span>
              <span className="min-w-0 flex-1">
                <span className="mb-2 block font-mono text-xs text-muted-foreground">
                  {service.stage}
                </span>
                <span className="block text-lg font-medium leading-snug tracking-[-0.02em] sm:text-xl">
                  {service.title}
                </span>
                <span className="mt-2 block text-sm leading-6 text-muted-foreground">
                  {service.bestFor}
                </span>
              </span>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={18}
                className={`${styles.serviceArrow} mt-1 shrink-0 text-muted-foreground`}
                aria-hidden="true"
              />
            </button>
            {index === active ? (
              <div
                role="region"
                aria-label={`Service preview: ${service.title}`}
                className="mt-3 lg:hidden"
              >
                <ServicePreview service={service} reduced={reduced} />
              </div>
            ) : null}
          </li>
        ))}
      </ol>
      <div className="hidden lg:sticky lg:top-24 lg:block">
        <div
          key={current.id}
          role="region"
          aria-label={`Service preview: ${current.title}`}
          data-service={current.id}
          className={styles.desktopPreview}
        >
          <ServicePreview service={current} reduced={reduced} />
        </div>
      </div>
    </div>
  );
}
