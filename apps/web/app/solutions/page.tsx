import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ServiceScroller } from "@/components/solutions/service-scroller";
import { EngagementSteps } from "@/components/solutions/engagement-steps";
import { ContactPanel } from "@/components/contact/contact-panel";

export const metadata = createPageMetadata({
  path: "/solutions",
  title: "Solutions",
  description:
    "Benchmarking, evaluation, fine-tuning, and monitoring for AI agents, delivered as one continuous engagement.",
});

const containerClass = "mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-10";
const labelClass =
  "font-mono text-xs uppercase leading-5 tracking-[0.1em] text-muted-foreground";
const headingClass =
  "text-balance text-[1.875rem] font-normal leading-[1.15] tracking-[-0.035em] sm:text-4xl";
const actionClass =
  "action-button inline-flex min-h-12 items-center justify-center gap-4 rounded-control bg-primary px-6 font-mono text-xs uppercase tracking-[0.06em] text-primary-foreground transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none";
const textLinkClass =
  "inline-flex min-h-11 items-center gap-3 font-mono text-xs uppercase tracking-[0.06em] text-foreground underline-offset-4 transition-colors hover:text-primary-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

const proofs = [
  { label: "AutomationBench", from: "30.5%", to: "41.6%", delta: "+11.1pp" },
  { label: "τ³ Retail", from: "77.6%", to: "86.8%", delta: "+9.2pp" },
  { label: "Toolathlon", from: "41.7%", to: "46.0%", delta: "+4.3pp" },
] as const;

export default function SolutionsPage() {
  return (
    <div className="bg-background text-foreground">
      <div className={containerClass}>
        <header className="border-b border-border pb-16 pt-20 sm:pb-20 sm:pt-28">
          <p className={labelClass}>Solutions / From evaluation to production</p>
          <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_0.72fr] lg:items-end lg:gap-20">
            <h1 className="max-w-xl text-balance text-[2.5rem] font-medium leading-[1.06] tracking-[-0.045em] sm:text-5xl lg:text-[3.5rem]">
              Agents that survive production.
            </h1>
            <div>
              <p className="max-w-lg text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                Benchmark, evaluate, improve, and monitor enterprise agents.
                One continuous engagement.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
                <Link href="/talk-to-us" className={actionClass}>
                  Discuss your workload
                  <HugeiconsIcon icon={ArrowUpRight01Icon} size={17} aria-hidden="true" />
                </Link>
                <a href="#benchmarking" className={textLinkClass}>
                  Explore services
                  <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </header>


        <section aria-labelledby="services-heading" className="pt-14 sm:pt-20">
          <div className="mb-10 sm:mb-12">
            <div>
              <p className={labelClass}>What we deliver</p>
              <h2 id="services-heading" className={`${headingClass} mt-5 max-w-lg`}>
                Seven services. One team.
              </h2>
            </div>
          </div>
          <ServiceScroller />
        </section>

        <EngagementSteps />
      </div>

      <section aria-labelledby="proof-heading" className="border-y border-border bg-surface py-16 sm:py-20">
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
          <dl className="mt-12 grid gap-10 sm:mt-16 sm:grid-cols-3 sm:gap-8">
            {proofs.map((proof) => (
              <div key={proof.label} className="border-t border-border-strong pt-7">
                <dt className="font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground">{proof.label}</dt>
                <dd className="mt-6">
                  <p className="flex flex-wrap items-baseline gap-x-3 gap-y-2 text-3xl font-normal tabular-nums tracking-[-0.04em] lg:text-[2.25rem]">
                    <span className="text-muted-foreground">{proof.from}</span>
                    <span aria-label="to" className="text-xl text-muted-foreground">→</span>
                    <span>{proof.to}</span>
                  </p>
                  <p className="mt-4 font-mono text-xs text-primary-ink">
                    {proof.delta} <span className="text-muted-foreground">pass@1 improvement</span>
                  </p>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 text-sm leading-6 text-muted-foreground">
            Qwen3.5-27B · Evaluated September 25–October 5, 2026 · Reproducible harness.
          </p>
        </div>
      </section>

      <section aria-labelledby="contact-heading" className={`${containerClass} py-16 sm:py-20`}>
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-24">
          <ContactPanel
            headingId="contact-heading"
            eyebrow="Let's find your starting point"
            title="Your workload. A clear path forward."
            description="Bring your workload. We'll find the right starting point."
          />
          <div className="max-w-sm lg:mx-auto">
            <p className={labelClass}>Need data first?</p>
            <p className="mt-4 text-lg leading-8 text-muted-foreground">
              Verified tasks, ready to license.
            </p>
            <Link href="/datasets" className={`${textLinkClass} mt-5`}>
              Browse datasets
              <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
