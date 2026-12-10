import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { SolutionGallery } from "@/components/solutions/solution-gallery";
import { RunLedger } from "@/components/solutions/run-ledger";
import styles from "@/components/solutions/solutions.module.css";
import company from "../company/company.module.css";

export const metadata = createPageMetadata({
  path: "/solutions",
  title: "Solutions",
  description:
    "Benchmarking, evaluation, fine-tuning, and monitoring for AI agents, delivered as one continuous engagement.",
});

const containerClass = company.section;
const headingClass = styles.sectionTitle;
const actionClass =
  "action-button inline-flex min-h-11 items-center justify-center gap-3 rounded-control bg-primary px-5 font-mono text-xs font-medium text-primary-foreground transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none";
const textLinkClass =
  "inline-flex min-h-11 items-center gap-2 rounded-control font-mono text-xs text-foreground underline-offset-4 transition-colors hover:text-primary-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export default function SolutionsPage() {
  return (
    <div className={`${styles.page} ${company.frame} overflow-x-clip`}>
      <header className={styles.hero}>
        <div>
          <p className={company.label}>AGENT ENGINEERING / SOLUTIONS</p>
          <h1>Build an agent you can put to work.</h1>
          <p className={styles.intro}>
            Start with a workflow your team knows. We build the agent, test it
            against real tasks, and trace failures back to the step that needs
            work.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/company/contact" className={actionClass}>
              Discuss your workflow{" "}
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                size={17}
                aria-hidden="true"
              />
            </Link>
            <a href="#services-heading" className={textLinkClass}>
              Explore services ↓
            </a>
          </div>
        </div>
        <nav aria-label="Find a service" className={styles.directory}>
          <p className={company.label}>WHERE ARE YOU STARTING?</p>
          {[
            ["benchmarking", "Measure", "What can my agent do today?"],
            ["enterprise-agents", "Build", "Which steps can it take over?"],
            ["fine-tuning", "Improve", "How do we fix repeated mistakes?"],
            ["monitoring", "Operate", "Did this release change behavior?"],
          ].map(([id, label, detail]) => (
            <a key={id} href={`#${id}`}>
              <strong>{label}</strong>
              <span>{detail}</span>
              <span aria-hidden="true">↓</span>
            </a>
          ))}
        </nav>
      </header>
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
      </div>

      <section
        aria-labelledby="proof-heading"
        className="border-y border-border bg-white py-16 sm:py-24"
      >
        <div className={containerClass}>
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-24">
            <div>
              <p className={company.label}>02 / PUBLIC RESULTS</p>
              <h2 id="proof-heading" className={`${headingClass} mt-5`}>
                See what passed. Inspect what didn’t.
              </h2>
            </div>
            <p className="max-w-md text-base leading-7 text-muted-foreground lg:justify-self-end">
              Open a run to see its settings and source records. Each square
              represents one scored attempt.
            </p>
          </div>
          <RunLedger />
          <p className="mt-5 max-w-3xl text-sm leading-6 text-muted-foreground">
            These are small, selected samples with different settings and
            timeouts, not a model ranking or a measure of training gains. No
            held-out split or repeated-suite variance is reported.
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
