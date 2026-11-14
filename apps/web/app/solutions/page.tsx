import type { Metadata } from "next";
import DitherWaveBackground from "@/components/pixel-perfect/dither-wave-background";
import BookDemoButton from "@/components/pixel-perfect/book-demo-button";
import { ServiceScroller } from "@/components/solutions/service-scroller";
import { EngagementSteps } from "@/components/solutions/engagement-steps";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Benchmarking, evaluation, fine-tuning, and monitoring for AI agents, delivered as one continuous engagement.",
};

const proofs = [
  { label: "AutomationBench", from: "30.5%", to: "41.6%", delta: "+11.1pp" },
  { label: "τ³ Retail", from: "77.6%", to: "86.8%", delta: "+9.2pp" },
  { label: "Toolathlon", from: "41.7%", to: "46.0%", delta: "+4.3pp" },
] as const;

const containerClass = "mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-10";

export default function SolutionsPage() {
  return (
    <div className="bg-white text-[#242124]">
      <div className={`${containerClass} pb-24 pt-20 sm:pb-32 sm:pt-28`}>
        {/* Header: consistent with the other pages */}
        <header className="border-b border-[#dedede] pb-16 sm:pb-24">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#686466]">
            Solutions
          </p>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.72fr] lg:items-end lg:gap-20">
            <h1 className="max-w-4xl text-balance text-5xl font-medium leading-[1.04] tracking-[-0.055em] sm:text-7xl lg:text-[5.35rem]">
              Agents that survive production.
            </h1>
            <p className="max-w-xl text-lg leading-8 text-[#686466]">
              Benchmarking, evaluation, fine-tuning, and monitoring in one
              engagement.
            </p>
          </div>
        </header>

        <div className="pt-14 sm:pt-20">
          <ServiceScroller />
        </div>

        <EngagementSteps />

        {/* Proof numbers */}
        <section className="border-t border-[#dedede] pb-14 pt-14 sm:pb-20 sm:pt-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#686466]">
            Measured, not promised
          </p>

          <div className="mt-10 grid overflow-hidden rounded-2xl border border-[#e3e3df] sm:grid-cols-3 sm:divide-x sm:divide-[#e3e3df]">
            {proofs.map((proof) => (
              <div
                key={proof.label}
                className="border-b border-[#e3e3df] p-6 last:border-b-0 sm:border-b-0 sm:p-8"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#817b7e]">
                  {proof.label}
                </p>
                <p className="mt-3 flex flex-wrap items-baseline gap-x-2 text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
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

          <p className="mt-12 max-w-2xl font-mono text-[10px] uppercase leading-5 tracking-[0.08em] text-[#817b7e]">
            Qwen3.5-27B, one epoch of RL on Dusker enterprise data. Evals Sep 25
            to Oct 5, 2026.
          </p>
        </section>

        {/* Final CTA: dark dither band, white text, sky button */}
        <section>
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
