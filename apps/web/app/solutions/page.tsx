import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { SolutionGallery } from "@/components/solutions/solution-gallery";
import { EngagementSteps } from "@/components/solutions/engagement-steps";
import { ResultCards } from "@/components/benchmarks/result-cards";
import styles from "@/components/solutions/solutions.module.css";
import company from "../company/company.module.css";

export const metadata = createPageMetadata({
  path: "/solutions",
  title: "Solutions",
  description:
    "Benchmarking, evaluation, fine-tuning, and monitoring for AI agents, delivered as one continuous engagement.",
});

const containerClass = company.section;
const headingClass =
  "text-balance text-[30px] font-medium leading-[1.15] tracking-[-0.035em] sm:text-[32px]";
const actionClass =
  "action-button inline-flex min-h-11 items-center justify-center gap-3 rounded-control bg-primary px-5 font-mono text-xs font-medium text-primary-foreground transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none";
const textLinkClass =
  "inline-flex min-h-11 items-center gap-2 rounded-control font-mono text-xs text-foreground underline-offset-4 transition-colors hover:text-primary-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export default function SolutionsPage() {
  return (
    <div className={`${styles.page} ${company.frame} overflow-x-clip`}>
      <header className={company.masthead}>
        <p className={company.label}>SOLUTIONS / THE AGENT LIFECYCLE</p>
        <div className="mt-5 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-16">
          <h1 className="max-w-xl text-balance text-[42px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">
            Agents that survive production.
          </h1>
          <div className="max-w-lg lg:pb-1">
            <p className="text-base leading-7 text-muted-foreground">
              Know where your agent fails. Build what it needs. Keep it reliable
              as your workflows change.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link href="/company/contact" className={actionClass}>
                Discuss your workflow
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
      </header>
      <nav
        aria-label="Find a service"
        className="grid grid-cols-2 gap-px border-b border-border bg-border lg:grid-cols-4"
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
            className="group block bg-[#fdfdfb] p-5 hover:bg-[#e8e8e4] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:p-7"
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
      <div className={containerClass}>
        <section aria-labelledby="services-heading" className="pt-12 sm:pt-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5 sm:mb-10">
            <div>
              <p className={company.label}>01 / SERVICE DIRECTORY</p>
              <h2
                id="services-heading"
                className={`${headingClass} mt-4 max-w-lg scroll-mt-28`}
              >
                Seven services. One team.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
              From the first baseline to production. Explore the work and what
              you take away.
            </p>
          </div>
          <SolutionGallery />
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
              <p className={company.label}>03 / PUBLIC RESULTS</p>
              <h2 id="proof-heading" className={`${headingClass} mt-5`}>
                Evaluation you can inspect.
              </h2>
            </div>
            <p className="max-w-md text-base leading-7 text-muted-foreground lg:justify-self-end">
              Recorded outcomes from our public task samples, with the run
              settings and verifier evidence available to inspect.
            </p>
          </div>
          <ResultCards />
          <p className="mt-6 text-xs leading-6 text-muted-foreground">
            Small, selected samples; different models, effort settings, and
            timeouts. These are observed pass rates, not training improvements
            or a model ranking.
          </p>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            No train/held-out task split or repeated-suite variance is reported
            for these samples.
          </p>
          <Link href="/benchmarks" className={`${textLinkClass} mt-4`}>
            Explore benchmarks{" "}
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={16}
              aria-hidden="true"
            />
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="dataset-heading"
        className={`${containerClass} flex flex-wrap items-center justify-between gap-x-8 gap-y-2 bg-[#e8e8e4] py-6`}
      >
        <h2 id="dataset-heading" className="text-xl font-medium tracking-tight">
          Need verified tasks for your evaluation?
        </h2>
        <Link href="/datasets" className={textLinkClass}>
          Browse datasets
          <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
