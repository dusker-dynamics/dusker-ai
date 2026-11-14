import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";

const services = [
  {
    number: "01",
    slug: "benchmarking",
    title: "AI Agent Benchmarking",
    line: "Score agents on tasks they can't game.",
  },
  {
    number: "02",
    slug: "evaluation",
    title: "AI Agent Evaluation",
    line: "Rubric-graded evals with deterministic rewards.",
  },
  {
    number: "03",
    slug: "enterprise-agents",
    title: "Enterprise AI Agents",
    line: "Deployed agents for real operational workflows.",
  },
  {
    number: "04",
    slug: "readiness",
    title: "Agent Readiness & Risk Assessment",
    line: "Find failure modes before production does.",
  },
  {
    number: "05",
    slug: "monitoring",
    title: "Continuous Monitoring & Regression Testing",
    line: "Regression checks on every release.",
  },
  {
    number: "06",
    slug: "fine-tuning",
    title: "Supervised Fine-Tuning (SFT) & RL",
    line: "Post-training that moves held-out benchmarks.",
  },
  {
    number: "07",
    slug: "physical-ai",
    title: "Physical AI",
    line: "From teleop data to deployable robot policies.",
  },
] as const;

export function ServiceList() {
  return (
    <ol className="divide-y divide-border border-y border-border">
      {services.map((service) => (
        <li key={service.number}>
          <Link
            href={`/solutions#${service.slug}`}
            className="group flex min-h-[108px] items-center gap-5 py-6 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none sm:gap-7"
          >
            <span className="shrink-0 self-start pt-1 font-mono text-xs tabular-nums text-subtle-foreground">
              {service.number}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-medium leading-snug tracking-[-0.015em]">
                {service.title}
              </span>
              <span className="mt-2 block text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                {service.line}
              </span>
            </span>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={20}
              className="mr-1 shrink-0 text-subtle-foreground group-hover:text-foreground"
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ol>
  );
}
