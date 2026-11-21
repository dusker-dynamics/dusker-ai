import Link from "next/link";
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ResultCards } from "@/components/benchmarks/result-cards";
import { TaskPerformance } from "@/components/benchmarks/task-performance";
import { benchmarkSource } from "@/lib/benchmark-results";
import { createPageMetadata } from "@/lib/seo";
import styles from "@/components/datasets/datasets.module.css";

export const metadata = createPageMetadata({
  path: "/benchmarks",
  title: "Benchmarks",
  description:
    "Explore Dusker AI's SWE-Bench, Terminal Bench v2, and Terminal Bench v4 sample evaluations through model pass-rate charts, task-level results, and source evidence.",
});

const containerClass = "mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10";
const labelClass = "font-mono text-xs leading-5 text-muted-foreground";
const headingClass =
  "text-balance text-[30px] font-medium leading-[1.15] tracking-[-0.035em] sm:text-[36px]";
const linkClass =
  "inline-flex min-h-11 items-center gap-2 rounded-control font-mono text-xs text-primary-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export default function BenchmarksPage() {
  return (
    <div
      className={`${styles.page} overflow-x-clip bg-background text-foreground`}
    >
      <div className={containerClass}>
        <header className="pb-12 pt-16 sm:pb-16 sm:pt-20 lg:pt-24">
          <p className={labelClass}>Benchmarks / Grounded in real work</p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-20">
            <h1 className="max-w-2xl text-balance text-[42px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">
              Real tasks.
              <br />
              Measurable results.
            </h1>
            <div className="max-w-lg">
              <p className="text-base leading-7 text-muted-foreground">
                From repository repairs to distributed systems. Explore how
                models perform on our task samples—with the evidence behind
                every result.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
                <a
                  href="#results"
                  className="action-button inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-5 font-mono text-xs text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  Explore results{" "}
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    size={16}
                    aria-hidden="true"
                  />
                </a>
                <Link href="/research/methodology" className={linkClass}>
                  Read the methodology{" "}
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    size={16}
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </div>
        </header>

        <section
          id="results"
          aria-labelledby="results-heading"
          className="scroll-mt-28 border-t border-border pb-12 pt-10 sm:pb-16 sm:pt-12"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className={labelClass}>Performance snapshot</p>
              <h2 id="results-heading" className={`${headingClass} mt-4`}>
                Three benchmarks. Real outcomes.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
              Observed pass rates across scored attempts.
              <br className="hidden sm:block" /> Each benchmark is evaluated
              separately.
            </p>
          </div>
          <ResultCards />
          <div className="mt-5 flex flex-col justify-between gap-3 text-xs leading-6 text-muted-foreground sm:flex-row sm:gap-8">
            <p className="max-w-3xl">
              Dusker-authored benchmark-style samples, not official leaderboard
              scores. Small, selected task sets; model harnesses, effort
              settings, and timeouts differ. These charts are not a controlled
              model ranking.
            </p>
            <Link
              href="/research/methodology#results-heading"
              className={`${linkClass} shrink-0 self-start`}
            >
              How rates are calculated <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>

        <section
          aria-labelledby="tasks-heading"
          className="border-t border-border py-12 sm:py-16"
        >
          <div className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-20">
            <div>
              <p className={labelClass}>Beyond the aggregate</p>
              <h2 id="tasks-heading" className={`${headingClass} mt-4`}>
                See where models succeed.
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-7 text-muted-foreground lg:justify-self-end">
              Switch benchmarks to explore task-level performance. Every
              percentage reflects the full task’s acceptance criteria—not
              partial test completion.
            </p>
          </div>
          <TaskPerformance />
        </section>

        <section
          aria-labelledby="evidence-heading"
          className="border-t border-border py-12 sm:py-16"
        >
          <div
            className={`${styles.sampleCard} grid gap-8 rounded-panel border border-border p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20`}
          >
            <div>
              <p className={labelClass}>Built to be inspected</p>
              <h2 id="evidence-heading" className={`${headingClass} mt-4`}>
                A chart is only as good
                <br className="hidden sm:block" /> as its evidence.
              </h2>
              <Link
                href="/research/methodology"
                className={`${linkClass} mt-6`}
              >
                Full methodology &amp; limitations{" "}
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={16}
                  aria-hidden="true"
                />
              </Link>
            </div>
            <dl className="divide-y divide-border">
              {[
                {
                  title: "One clear metric",
                  body: "Observed pass rate is the percentage of scored attempts that pass the complete task. It is not pass@4 or a training improvement.",
                },
                {
                  title: "Transparent evaluation",
                  body: "Task counts, attempt counts, quota exclusions, and model settings are available in the methodology. No held-out training split or suite-level variance is claimed.",
                },
                {
                  title: "Source-backed results",
                  body: "Inspect pinned task packages, recorded outcomes, and verifier evidence in the public repository. The terminal-bench-v2 collection is excluded.",
                },
              ].map((item) => (
                <div key={item.title} className="py-5 first:pt-0 last:pb-0">
                  <dt className="text-sm font-medium">{item.title}</dt>
                  <dd className="mt-2 text-sm leading-7 text-muted-foreground">
                    {item.body}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <a href={benchmarkSource} className={`${linkClass} mt-5`}>
            Browse the source repository{" "}
            <HugeiconsIcon
              icon={ArrowUpRight01Icon}
              size={16}
              aria-hidden="true"
            />
          </a>
        </section>
      </div>
    </div>
  );
}
