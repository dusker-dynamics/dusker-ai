import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import BookDemoButton from "@/components/pixel-perfect/book-demo-button";
import DitherWaveBackground from "@/components/pixel-perfect/dither-wave-background";
import { HeroAscii } from "@/components/home/hero-ascii";
import { Reveal } from "@/components/home/reveal";
import { ServiceList } from "@/components/home/service-list";
import { ExploreBento } from "@/components/home/explore-bento";
import { PartnerBrandsMarquee } from "@/components/company/partner-brands";

export const metadata: Metadata = {
  description:
    "Dusker AI benchmarks, evaluates, tunes, and monitors enterprise AI agents, and builds the verified datasets behind them.",
};

const containerClass = "mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-10";

const proofs = [
  { label: "AutomationBench", from: "30.5%", to: "41.6%", delta: "+11.1pp" },
  { label: "τ³ Retail", from: "77.6%", to: "86.8%", delta: "+9.2pp" },
  { label: "Toolathlon", from: "41.7%", to: "46.0%", delta: "+4.3pp" },
] as const;

const datasetStats = [
  { value: "10,000+", label: "Tasks in the catalog" },
  { value: "8", label: "Domains covered" },
  { value: "100%", label: "Verified" },
  { value: "24h", label: "Sample turnaround" },
] as const;

const catalogPreview = [
  { name: "SWE-Bench Extension", meta: "Coding", count: "1,200 tasks" },
  { name: "Terminal-Bench 2 Extension", meta: "Coding", count: "800 tasks" },
  { name: "Frontier STEM", meta: "STEM", count: "2,400 problems" },
  {
    name: "Egocentric Video Collection",
    meta: "Physical AI",
    count: "216,000+ clips",
  },
] as const;

export default function HomePage() {
  return (
    <div className="bg-white text-[#242124]">
      <div className={`${containerClass} pb-24 pt-20 sm:pb-32 sm:pt-28`}>
        {/* Hero header: consistent with the other pages */}
        <header className="border-b border-[#dedede] pb-16 sm:pb-24">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#686466]">
            Dusker AI
          </p>
          <Reveal>
            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.72fr] lg:items-end lg:gap-20">
              <h1 className="max-w-4xl text-balance text-5xl font-medium leading-[1.04] tracking-[-0.055em] sm:text-7xl lg:text-[5.35rem]">
                Agents, measured. Data, verified.
              </h1>
              <div>
                <p className="max-w-xl text-lg leading-8 text-[#686466]">
                  Benchmarking, evaluation, fine-tuning, and monitoring for
                  enterprise agents, plus the verified data behind them.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                  <BookDemoButton variant="sky" href="/talk-to-us" />
                  <Link
                    href="/solutions"
                    className="group inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-[#686466] hover:text-[#242124]"
                  >
                    Explore solutions
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      size={15}
                      className="text-[#123c67] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </header>

        {/* Signature band: the cloud-sea ascii sunset */}
        <section
          aria-label="Sunset over a sea of clouds"
          className="border-b border-[#dedede] py-14 sm:py-20"
        >
          <div className="relative h-[380px] overflow-hidden rounded-md border border-[#dedede] bg-[#0e0e0f] sm:h-[460px]">
            {/* Canvas aspect is fixed at 2:1, so it is centered and allowed to
                crop symmetrically inside the band's fixed height */}
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
              <HeroAscii />
            </div>
          </div>
        </section>

        {/* Trust band: partner brands, matching the About page treatment */}
        <section
          aria-label="Partner brands"
          className="border-b border-[#dedede] py-14 sm:py-16"
        >
          <Reveal>
            <div className="rounded-xl border border-[#2c2c2c] bg-[#151515] px-6 py-10 sm:px-10">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-white/50">
                Trusted by enterprise AI teams
              </p>
              <div className="mt-8 flex items-center">
                <PartnerBrandsMarquee />
              </div>
            </div>
          </Reveal>
        </section>

        {/* Services: sticky intro + linked rows into /solutions */}
        <section className="border-b border-[#dedede] py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.62fr_1.38fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#686466]">
                What we deliver
              </p>
              <h2 className="mt-3 max-w-md text-3xl font-medium leading-tight tracking-[-0.035em] sm:text-4xl">
                One engagement, end to end.
              </h2>
              <p className="mt-4 max-w-sm text-base leading-7 text-[#686466]">
                Seven services, one team, from the first benchmark to continuous
                monitoring.
              </p>
              <Link
                href="/solutions"
                className="group mt-7 inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-[#242124]"
              >
                All solutions
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={15}
                  className="text-[#123c67] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <ServiceList />
          </div>
        </section>

        {/* Proof numbers: full-width panel so the score pairs never wrap */}
        <section className="border-b border-[#dedede] py-14 sm:py-20">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#686466]">
                Measured, not promised
              </p>
              <h2 className="mt-3 text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
                One epoch of RL on our data.
              </h2>
            </div>
            <p className="max-w-sm text-base leading-7 text-[#686466]">
              Held-out suites, published deltas, reproducible harness.
            </p>
          </div>

          <Reveal>
            <div className="mt-10 grid overflow-hidden rounded-2xl border border-[#e3e3df] sm:grid-cols-3 sm:divide-x sm:divide-[#e3e3df]">
              {proofs.map((proof) => (
                <div
                  key={proof.label}
                  className="border-b border-[#e3e3df] p-6 last:border-b-0 sm:border-b-0 sm:p-8"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#817b7e]">
                    {proof.label}
                  </p>
                  <p className="mt-3 flex items-baseline gap-x-2 whitespace-nowrap text-2xl font-medium tracking-[-0.03em] sm:text-[1.75rem]">
                    <span className="text-[#817b7e]">{proof.from}</span>
                    <span className="text-[#123c67]">→</span>
                    <span>{proof.to}</span>
                  </p>
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#686466]">
                    {proof.delta} pass@1
                  </p>
                </div>
              ))}
            </div>
          </Reveal>

          <p className="mt-8 max-w-2xl font-mono text-[10px] uppercase leading-5 tracking-[0.08em] text-[#817b7e]">
            Qwen3.5-27B, one epoch of RL on Dusker enterprise data. Evals Sep 25
            to Oct 5, 2026.
          </p>
        </section>

        {/* Datasets promo */}
        <section className="py-14 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-20">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#686466]">
                Datasets
              </p>
              <h2 className="mt-3 max-w-xl text-3xl font-medium leading-tight tracking-[-0.035em] sm:text-4xl">
                Off-the-shelf data, ready to license.
              </h2>

              <dl className="mt-10 grid grid-cols-2 border-t border-[#dedede] sm:grid-cols-4">
                {datasetStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="border-b border-[#dedede] px-1 py-5 sm:border-b-0 sm:px-6 sm:py-6 [&:nth-child(odd)]:border-r sm:[&:not(:last-child)]:border-r"
                  >
                    <dd className="text-2xl font-medium tracking-[-0.025em]">
                      {stat.value}
                    </dd>
                    <dt className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#817b7e]">
                      {stat.label}
                    </dt>
                  </div>
                ))}
              </dl>

              <Link
                href="/datasets"
                className="group mt-10 inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-[#242124]"
              >
                Browse the catalog
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={15}
                  className="text-[#123c67] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="overflow-hidden rounded-md border border-[#dedede] bg-white">
              <p className="border-b border-[#edede8] bg-[#fbfbf8] px-5 py-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[#8a8587]">
                From the catalog
              </p>
              <ul className="divide-y divide-[#f4f4ef]">
                {catalogPreview.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-center justify-between gap-4 px-5 py-4"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-medium tracking-[-0.01em]">
                        {item.name}
                      </span>
                      <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.08em] text-[#969193]">
                        {item.count}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full border border-[#e8e8e2] bg-[#fbfbf8] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-[#7d787a]">
                      {item.meta}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-[#edede8] bg-[#fbfbf8] px-5 py-3 text-center font-mono text-[9px] uppercase tracking-[0.1em] text-[#969193]">
                Verified by code or expert · Harbor-compatible
              </p>
            </div>
          </div>
        </section>

        {/* Explore the rest of the site: bento grid, matching the About page */}
        <section className="border-t border-[#dedede] py-14 sm:py-20">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#686466]">
                Explore
              </p>
              <h2 className="mt-3 text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
                Go deeper.
              </h2>
            </div>
            <p className="max-w-sm text-base leading-7 text-[#686466]">
              Research, experts, and data — the three ways to work with Dusker.
            </p>
          </div>

          <ExploreBento />
        </section>

        {/* Final CTA: dark dither band, white text, sky button */}
        <section className="pt-6 sm:pt-10">
          <div className="h-[360px] sm:h-[420px]">
            <DitherWaveBackground
              color="#0a0a0a"
              paperColor="#817b7e"
              pixelSize={3}
              density={0.88}
              className="rounded-md border border-[#dedede]"
            >
              <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side,rgba(10,10,10,0.85),transparent)]"
                  aria-hidden="true"
                />
                <h2 className="relative max-w-3xl text-balance text-4xl font-medium leading-[1.08] tracking-[-0.045em] text-white sm:text-6xl">
                  See it on your workload.
                </h2>
                <div className="relative mt-10">
                  <BookDemoButton variant="sky" href="/talk-to-us">
                    Book a demo
                  </BookDemoButton>
                </div>
              </div>
            </DitherWaveBackground>
          </div>
        </section>
      </div>
    </div>
  );
}
