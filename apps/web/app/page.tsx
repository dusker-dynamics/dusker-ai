import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { HeroAscii } from "@/components/home/hero-ascii";
import { ServiceList } from "@/components/home/service-list";
import { ExploreBento } from "@/components/home/explore-bento";
import { ContactPanel } from "@/components/contact/contact-panel";

export const metadata: Metadata = {
  description:
    "Dusker AI benchmarks, evaluates, tunes, and monitors enterprise AI agents, and builds the verified datasets behind them.",
};

const containerClass = "mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-10";
const labelClass =
  "font-mono text-xs uppercase leading-5 tracking-[0.1em] text-muted-foreground";
const headingClass =
  "text-balance text-[1.875rem] font-normal leading-[1.15] tracking-[-0.035em] sm:text-4xl";
const actionClass =
  "inline-flex min-h-12 items-center justify-center gap-4 rounded-control bg-primary px-6 font-mono text-xs uppercase tracking-[0.06em] text-primary-foreground transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none";
const textLinkClass =
  "group inline-flex min-h-11 items-center gap-3 font-mono text-xs uppercase tracking-[0.06em] text-foreground underline-offset-4 transition-colors hover:text-primary-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

const partners = [
  { name: "Databricks", src: "/brand/databricks.png", width: 569, height: 88 },
  { name: "Shaip", src: "/brand/shaip.png", width: 329, height: 118 },
  { name: "SuperAnnotate", src: "/brand/superannotate.png", width: 393, height: 80 },
  { name: "Sureform", src: "/brand/sureform.png", width: 384, height: 49 },
] as const;

const proofs = [
  { label: "AutomationBench", from: "30.5%", to: "41.6%", delta: "+11.1pp" },
  { label: "τ³ Retail", from: "77.6%", to: "86.8%", delta: "+9.2pp" },
  { label: "Toolathlon", from: "41.7%", to: "46.0%", delta: "+4.3pp" },
] as const;

const datasetStats = [
  { value: "10,000+", label: "Verified tasks" },
  { value: "8", label: "Domains" },
  { value: "100%", label: "Verified" },
  { value: "24h", label: "Sample turnaround" },
] as const;

const catalogPreview = [
  { name: "SWE-Bench Extension", meta: "Coding", count: "1,200 tasks" },
  { name: "Terminal-Bench 2 Extension", meta: "Coding", count: "800 tasks" },
  { name: "Frontier STEM", meta: "STEM", count: "2,400 problems" },
  { name: "Egocentric Video Collection", meta: "Physical AI", count: "216,000+ clips" },
] as const;

export default function HomePage() {
  return (
    <div className="bg-background text-foreground">
      <div className={containerClass}>
        <header className="pb-16 pt-20 sm:pb-20 sm:pt-28 lg:pb-24 lg:pt-28">
          <p className={labelClass}>The evidence layer for enterprise AI</p>
          <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_0.72fr] lg:items-end lg:gap-20">
            <h1 className="max-w-2xl text-balance text-[2.5rem] font-medium leading-[1.06] tracking-[-0.045em] sm:text-5xl lg:text-[3.5rem]">
              Agents, measured.
              <br />
              Data, verified.
            </h1>
            <div>
              <p className="max-w-lg text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                Build confidence in your AI. Benchmark, evaluate, and improve
                enterprise agents with verified data and expert insight.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
                <Link href="/talk-to-us" className={actionClass}>
                  Talk to us
                  <HugeiconsIcon icon={ArrowUpRight01Icon} size={17} aria-hidden="true" />
                </Link>
                <Link href="/solutions" className={textLinkClass}>
                  Explore solutions
                  <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </header>

        <figure className="overflow-hidden rounded-control bg-foreground text-background">
          <div className="relative h-[240px] overflow-hidden sm:h-[340px] lg:h-[400px]">
            <HeroAscii />
          </div>
          <figcaption className="flex flex-col justify-between gap-3 border-t border-background/15 px-6 py-6 sm:flex-row sm:items-center sm:px-8">
            <p className="text-sm leading-6 text-background/85">
              From first benchmark to production confidence.
            </p>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-background/65">
              Benchmark / Evaluate / Improve / Monitor
            </p>
          </figcaption>
        </figure>

        <section aria-labelledby="partners-heading" className="pb-24 pt-16 sm:pb-32 sm:pt-20">
          <h2 id="partners-heading" className={`${labelClass} text-center`}>
            Working alongside teams shaping AI
          </h2>
          <ul className="mx-auto mt-8 grid max-w-5xl grid-cols-2 items-center gap-x-10 gap-y-12 sm:mt-10 sm:grid-cols-4 sm:gap-x-16">
            {partners.map((partner) => (
              <li key={partner.name} className="flex h-12 items-center justify-center">
                <Image
                  src={partner.src}
                  alt={partner.name}
                  width={partner.width}
                  height={partner.height}
                  className="max-h-8 w-auto max-w-full object-contain grayscale invert mix-blend-multiply"
                />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="services-heading" className="border-t border-border py-20 sm:py-28 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.35fr] lg:gap-24">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <p className={labelClass}>01 / What we do</p>
              <h2 id="services-heading" className={`${headingClass} mt-5 max-w-sm`}>
                Better at every stage.
              </h2>
              <p className="mt-5 max-w-sm text-base leading-7 text-muted-foreground">
                From the first benchmark to the production workload. One team
                to measure what matters, find the gaps, and close them.
              </p>
              <Link href="/solutions" className={`${textLinkClass} mt-7`}>
                All solutions
                <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
              </Link>
            </div>
            <ServiceList />
          </div>
        </section>

        <section aria-labelledby="proof-heading" className="border-t border-border py-20 sm:py-28 lg:py-32">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-24">
            <div>
              <p className={labelClass}>02 / Measured, not promised</p>
              <h2 id="proof-heading" className={`${headingClass} mt-5 max-w-lg`}>
                Better data. Measurable progress.
              </h2>
            </div>
            <p className="max-w-md text-base leading-7 text-muted-foreground lg:justify-self-end">
              One epoch of reinforcement learning on Dusker enterprise data.
              Evaluated on held-out suites with a reproducible harness.
            </p>
          </div>
          <dl className="mt-12 grid gap-10 sm:mt-16 sm:grid-cols-3 sm:gap-8">
            {proofs.map((proof) => (
              <div key={proof.label} className="border-t border-border pt-7">
                <dt className="font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground">
                  {proof.label}
                </dt>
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
            Qwen3.5-27B · Evaluated September 25–October 5, 2026.
          </p>
        </section>
      </div>

      <section aria-labelledby="datasets-heading" className="border-y border-border bg-surface py-20 sm:py-28 lg:py-32">
        <div className={containerClass}>
          <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-24">
            <div>
              <p className={labelClass}>03 / Verified datasets</p>
              <h2 id="datasets-heading" className={`${headingClass} mt-5 max-w-md`}>
                The foundation for your next breakthrough.
              </h2>
              <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
                Expert-built tasks for training and evaluation. Verified by code
                or domain specialists, Harbor-compatible, and ready to license.
              </p>
              <Link href="/datasets" className={`${textLinkClass} mt-7`}>
                Browse the catalog
                <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
              </Link>
              <dl className="mt-12 grid max-w-lg grid-cols-2 gap-x-8 gap-y-8">
                {datasetStats.map((stat) => (
                  <div key={stat.label} className="flex flex-col border-t border-border pt-5">
                    <dt className="mt-2 text-sm text-muted-foreground">{stat.label}</dt>
                    <dd className="order-first text-2xl font-normal tabular-nums tracking-[-0.03em]">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-control border border-border bg-surface-raised px-6 sm:px-8">
              <div className="flex items-center justify-between gap-4 border-b border-border py-6">
                <p className={labelClass}>From the catalog</p>
                <span className="font-mono text-xs text-muted-foreground">001 — 004</span>
              </div>
              <ul className="divide-y divide-border">
                {catalogPreview.map((item) => (
                  <li key={item.name}>
                    <Link href="/datasets" className="group flex min-h-28 items-center justify-between gap-5 py-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                      <div>
                        <p className="text-base font-medium leading-6 tracking-[-0.015em] transition-colors group-hover:text-primary-ink">
                          {item.name}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          {item.meta} <span aria-hidden="true">·</span> {item.count}
                        </p>
                      </div>
                      <HugeiconsIcon icon={ArrowUpRight01Icon} size={19} className="shrink-0 text-muted-foreground" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="border-t border-border py-5 text-sm leading-6 text-muted-foreground">
                Built for real-world training and evaluation.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className={containerClass}>
        <section aria-labelledby="explore-heading" className="py-20 sm:py-28 lg:py-32">
          <div className="mb-12 flex flex-col justify-between gap-6 sm:mb-16 lg:flex-row lg:items-end">
            <div>
              <p className={labelClass}>04 / The Dusker ecosystem</p>
              <h2 id="explore-heading" className={`${headingClass} mt-5`}>
                Built on research. Grounded in expertise.
              </h2>
            </div>
            <p className="max-w-sm text-base leading-7 text-muted-foreground">
              Explore the research, people, and data behind better AI.
            </p>
          </div>
          <ExploreBento />
        </section>

        <section aria-labelledby="contact-heading" className="border-t border-border pb-20 pt-16 sm:pb-28 sm:pt-20">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-24">
            <ContactPanel
              headingId="contact-heading"
              eyebrow="Start with your workload"
              title="Move from potential to proven."
              description="Bring us your agent, your data, or your hardest evaluation problem. Let's find the next step."
            />
            <p className="max-w-xs text-lg leading-8 text-muted-foreground lg:mx-auto">
              Better questions.
              <br />
              Better evidence.
              <br />
              Better AI.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
