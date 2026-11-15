import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";
import DitherWaveBackground from "@/components/pixel-perfect/dither-wave-background";
import LiquidPauseAnimation from "@/components/pixel-perfect/liquid-pause-animation";

export const metadata = createPageMetadata({
  path: "/research",
  title: "Research & Benchmarks",
  description:
    "Dusker AI research notes and benchmark studies on evaluating, training, and shipping dependable AI systems.",
});

function ResearchNotice() {
  return (
    <div className="h-[420px] sm:h-[490px]">
      <DitherWaveBackground
        color="#242124"
        paperColor="#ffffff"
        pixelSize={3}
        density={0.88}
        className="rounded-md border border-[#dedede]"
      >
        <div className="relative flex h-full flex-col items-center justify-center px-6 py-16 text-center">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side,rgba(36,33,36,0.82),transparent)]"
            aria-hidden="true"
          />
          <LiquidPauseAnimation className="h-44 w-48 drop-shadow-[0_0_48px_rgba(154,203,255,0.28)] sm:h-56 sm:w-60" />
          <p className="relative mt-8 font-mono text-sm font-semibold uppercase tracking-[0.14em] text-white sm:text-base">
            Paper under review
          </p>
          <h2 className="relative mt-3 text-balance text-4xl font-medium leading-[1.1] tracking-[-0.03em] text-white sm:text-5xl">
            Adding soon
          </h2>
        </div>
      </DitherWaveBackground>
    </div>
  );
}

function BenchmarksNotice() {
  return (
    <div className="h-64 sm:h-80">
      <DitherWaveBackground
        color="#242124"
        paperColor="#b8dcff"
        pixelSize={3}
        density={0.88}
        className="rounded-md border border-[#dedede]"
      >
        <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side,rgba(36,33,36,0.82),transparent)]"
            aria-hidden="true"
          />
          <p className="relative font-mono text-[11px] uppercase tracking-[0.14em] text-white/75">
            Benchmarks
          </p>
          <h2 className="relative mt-3 text-balance text-4xl font-medium leading-[1.1] tracking-[-0.03em] text-white sm:text-5xl">
            Coming soon
          </h2>
        </div>
      </DitherWaveBackground>
    </div>
  );
}

export default function ResearchPage() {
  return (
    <div className="bg-white text-[#242124]">
      <div className="mx-auto w-full max-w-[1480px] px-5 pb-24 pt-20 sm:px-8 sm:pb-32 sm:pt-28 lg:px-10">
        {/* Research — sticky intro column + under-review notice */}
        <section
          id="research"
          className="scroll-mt-28 grid gap-10 border-b border-[#dedede] pb-20 sm:pb-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20"
        >
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h1 className="text-5xl font-medium leading-[1.02] tracking-[-0.055em] sm:text-7xl">
              Research
            </h1>
            <p className="mt-7 max-w-md text-lg leading-8 text-[#686466]">
              The methodology behind our measurement work: how benchmarks are
              built and how results hold up in production.
            </p>
            <p className="mt-5 max-w-md text-lg leading-8 text-[#686466]">
              Papers, technical notes, and collaborations with teams who care
              about evidence.
            </p>
            <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.12em] text-[#817b7e]">
              First papers in review
            </p>
          </div>

          <ResearchNotice />
        </section>

        {/* Benchmarks — coming soon notice */}
        <section
          id="benchmarks"
          className="scroll-mt-28 border-b border-[#dedede] py-20 sm:py-24"
        >
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
                Benchmarks
              </h2>
              <p className="mt-3 max-w-xl text-base leading-7 text-[#686466]">
                Live leaderboards for our benchmark suites: scored, versioned,
                and reproducible.
              </p>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#817b7e]">
              Coming soon
            </p>
          </div>

          <div className="mt-10">
            <BenchmarksNotice />
          </div>
        </section>

        <div className="pt-14 sm:pt-20">
          <div className="rounded-md border border-[#dedede] bg-white px-6 py-20 text-center sm:py-28">
            <h2 className="mx-auto max-w-3xl text-balance text-4xl font-medium leading-[1.08] tracking-[-0.045em] sm:text-6xl">
              Explore more articles
            </h2>
            <Link
              href="/blogs"
              className="action-button mt-10 inline-flex min-h-12 items-center rounded-md bg-[#242124] px-7 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Browse the blog
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
