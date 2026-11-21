import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ServiceScroller } from "@/components/solutions/service-scroller";
import { EngagementSteps } from "@/components/solutions/engagement-steps";
import styles from "@/components/solutions/solutions.module.css";
import catalogStyles from "@/components/datasets/datasets.module.css";

export const metadata = createPageMetadata({
  path: "/solutions",
  title: "Solutions",
  description:
    "Benchmarking, evaluation, fine-tuning, and monitoring for AI agents, delivered as one continuous engagement.",
});

const containerClass = "mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10";
const labelClass = "font-mono text-xs leading-5 text-muted-foreground";
const headingClass =
  "text-balance text-[30px] font-medium leading-[1.15] tracking-[-0.035em] sm:text-[32px]";
const actionClass =
  "action-button inline-flex min-h-11 items-center justify-center gap-3 rounded-control bg-primary px-5 font-mono text-xs font-medium text-primary-foreground transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none";
const textLinkClass =
  "inline-flex min-h-11 items-center gap-2 rounded-control font-mono text-xs text-foreground underline-offset-4 transition-colors hover:text-primary-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

const proofs = [
  { label: "AutomationBench", from: "30.5%", to: "41.6%", delta: "+11.1pp" },
  { label: "τ³ Retail", from: "77.6%", to: "86.8%", delta: "+9.2pp" },
  { label: "Toolathlon", from: "41.7%", to: "46.0%", delta: "+4.3pp" },
] as const;

export default function SolutionsPage() {
  return (
    <div
      className={`${styles.page} ${catalogStyles.page} overflow-x-clip bg-background text-foreground`}
    >
      <div className={containerClass}>
        <header className="pb-16 pt-16 sm:pb-20 sm:pt-20 lg:pt-24">
          <p className={labelClass}>Solutions / The full agent lifecycle</p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-16">
            <h1 className="max-w-xl text-balance text-[42px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">
              Agents that survive production.
            </h1>
            <div className="max-w-lg lg:pb-1">
              <p className="text-base leading-7 text-muted-foreground">
                Know where your agent fails. Build what it needs. Keep it
                reliable as your workflows change.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
                <Link href="/company/contact" className={actionClass}>
                  Find your starting point
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    size={17}
                    aria-hidden="true"
                  />
                </Link>
                <a href="#services-heading" className={textLinkClass}>
                  Explore services
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    size={16}
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </div>
          <div className="mt-12 sm:mt-16">
            <p className={`${labelClass} mb-4`}>
              Where does your agent need help?
            </p>
            <nav
              aria-label="Find a service"
              className="grid grid-cols-2 gap-4 lg:grid-cols-4"
            >
              {[
                {
                  href: "#benchmarking",
                  label: "Measure",
                  detail: "Understand what works.",
                },
                {
                  href: "#enterprise-agents",
                  label: "Build",
                  detail: "Automate a real workflow.",
                },
                {
                  href: "#fine-tuning",
                  label: "Improve",
                  detail: "Close the performance gap.",
                },
                {
                  href: "#monitoring",
                  label: "Operate",
                  detail: "Keep releases reliable.",
                },
              ].map((item, index) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={`${catalogStyles.comingSoonCard} group block overflow-hidden rounded-panel border border-dashed border-border-strong bg-background p-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:p-6`}
                >
                  <span
                    aria-hidden="true"
                    className="mb-5 block font-mono text-xs text-muted-foreground"
                  >
                    0{index + 1}
                  </span>
                  <span className="flex items-center justify-between gap-2 text-lg font-medium tracking-[-0.02em]">
                    {item.label}
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      size={15}
                      aria-hidden="true"
                      className="text-muted-foreground transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                    />
                  </span>
                  <span className="mt-2 block text-sm leading-6 text-muted-foreground">
                    {item.detail}
                  </span>
                </a>
              ))}
            </nav>
          </div>
        </header>

        <section
          aria-labelledby="services-heading"
          className="border-t border-border pt-12 sm:pt-16"
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5 sm:mb-10">
            <div>
              <p className={labelClass}>What we deliver</p>
              <h2
                id="services-heading"
                className={`${headingClass} mt-4 max-w-lg scroll-mt-28`}
              >
                Seven services. One team.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
              Choose a service to explore the work and what you take away.
            </p>
          </div>
          <ServiceScroller />
        </section>

        <EngagementSteps />
      </div>

      <section
        aria-labelledby="proof-heading"
        className="border-y border-border py-16 sm:py-24"
      >
        <div className={containerClass}>
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-24">
            <div>
              <p className={labelClass}>Evidence over promises</p>
              <h2 id="proof-heading" className={`${headingClass} mt-5`}>
                Improvement you can measure.
              </h2>
            </div>
            <p className="max-w-md text-base leading-7 text-muted-foreground lg:justify-self-end">
              One epoch of reinforcement learning. Evaluated on held-out tasks.
            </p>
          </div>
          <div
            aria-hidden="true"
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground"
          >
            <span className="inline-flex items-center gap-2">
              <span className={`${styles.baselineBar} h-1.5 w-5`} />
              Before training
            </span>
            <span className="inline-flex items-center gap-2">
              <span className={`${styles.trainedBar} h-1.5 w-5`} />
              After training
            </span>
          </div>
          <dl className="mt-5 grid gap-4 sm:grid-cols-3">
            {proofs.map((proof) => (
              <div
                key={proof.label}
                className={`${catalogStyles.libraryCard} overflow-hidden rounded-panel border border-dashed border-border-strong bg-background p-5 sm:p-6`}
              >
                <dt className="font-mono text-xs text-muted-foreground">
                  {proof.label}
                </dt>
                <dd className="mt-6">
                  <p className="text-[42px] font-medium tabular-nums leading-none tracking-[-0.045em]">
                    <span className="sr-only">Pass at one improvement: </span>
                    {proof.delta}
                  </p>
                  <p className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
                    <span>
                      <span className="sr-only">Before training: </span>
                      {proof.from}
                    </span>
                    <span aria-label="to">→</span>
                    <span className="text-foreground">
                      <span className="sr-only">After training: </span>
                      {proof.to}
                    </span>
                  </p>
                  <div aria-hidden="true" className="mt-5 space-y-1.5">
                    <div className="h-1.5 bg-surface">
                      <div
                        className={`${styles.baselineBar} h-full`}
                        style={{ width: proof.from }}
                      />
                    </div>
                    <div className="h-1.5 bg-surface">
                      <div
                        className={`${styles.trainedBar} h-full`}
                        style={{ width: proof.to }}
                      />
                    </div>
                  </div>
                  <p className="mt-4 font-mono text-xs text-primary-ink">
                    pass@1 improvement
                  </p>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-xs leading-6 text-muted-foreground">
            Qwen3.5-27B · Evaluated September 25–October 5, 2026 · Reproducible
            harness.
          </p>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            Results are specific to this model and evaluation setup, not a
            guarantee for other workloads.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="contact-heading"
        className={`${containerClass} py-16 sm:py-20`}
      >
        <div
          className={`${catalogStyles.sampleCard} grid gap-10 overflow-hidden rounded-panel border border-border-strong p-6 sm:p-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-16`}
        >
          <div>
            <p className={labelClass}>Let’s find your starting point</p>
            <h2
              id="contact-heading"
              className={`${headingClass} mt-4 max-w-lg`}
            >
              Your workload.
              <br />A clear path forward.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
              Bring your workflow, current results, or a failure you can’t
              explain. We’ll help identify the next useful step.
            </p>
            <Link href="/company/contact" className={`${actionClass} mt-6`}>
              Talk to our team
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                size={16}
                aria-hidden="true"
              />
            </Link>
          </div>
          <div className="max-w-sm border-t border-border pt-7 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <p className={labelClass}>Need data first?</p>
            <p className="mt-4 text-lg leading-8 text-muted-foreground">
              Verified tasks, ready to license.
            </p>
            <Link href="/datasets" className={`${textLinkClass} mt-5`}>
              Browse datasets
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={16}
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
