import type { Metadata } from "next";
import {
  ArrowDown01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { FaqAccordion, type FaqItem } from "@/components/experts/faq-accordion";
import { HowItWorks } from "@/components/experts/how-it-works";
import { OpportunitiesBoard } from "@/components/experts/opportunities-board";
import DitherWaveBackground from "@/components/pixel-perfect/dither-wave-background";
import InertiaArrowCard from "@/components/pixel-perfect/inertia-arrow-card";

export const metadata: Metadata = {
  title: "Experts",
  description:
    "Join paid AI data, evaluation, safety, language, and engineering opportunities with Dusker AI.",
};

const faqs: FaqItem[] = [
  {
    question: "Who can join the expert network?",
    answer:
      "We welcome domain specialists, language professionals, engineers, researchers, and experienced AI evaluators. Each opportunity lists its own requirements.",
  },
  {
    question: "How long does approval take?",
    answer:
      "Review time depends on the opportunity and application volume. Your status and next steps will appear in the expert portal.",
  },
  {
    question: "Are the opportunities remote?",
    answer:
      "Most expert opportunities are remote and flexible unless the individual listing states otherwise.",
  },
  {
    question: "How does payment work?",
    answer:
      "Each opportunity shows an estimated pay range. Final rates, scope, and payment terms are confirmed before you begin.",
  },
  {
    question: "Can I apply for more than one opportunity?",
    answer:
      "Yes. Apply to any opportunity that fits your background, availability, and skills.",
  },
];

export default function ExpertsPage() {
  return (
    <div className="bg-white text-[#242124]">
      <div className="mx-auto w-full max-w-[1480px] px-5 pb-24 pt-20 sm:px-8 sm:pb-32 sm:pt-28 lg:px-10">
        <header className="grid gap-10 border-b border-[#dedede] pb-16 sm:pb-24 lg:grid-cols-[1fr_0.58fr] lg:items-end lg:gap-24">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#686466]">
              Dusker expert network
            </p>
            <h1 className="mt-7 max-w-5xl text-balance text-5xl font-medium leading-[1.02] tracking-[-0.055em] sm:text-7xl lg:text-[5.7rem]">
              Turn your expertise into better AI.
            </h1>
          </div>

          <div>
            <p className="max-w-xl text-lg leading-8 text-[#686466]">
              Join flexible, paid projects across AI evaluation, engineering,
              language, multimodal data, and safety.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#opportunities"
                className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[#242124] px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-white hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                View opportunities
                <HugeiconsIcon
                  icon={ArrowDown01Icon}
                  size={15}
                  aria-hidden="true"
                />
              </a>
              <a
                href="https://experts.dusker.ai"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded-md border border-[#d5d5d0] px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.08em] hover:border-[#242124] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Expert portal
                <HugeiconsIcon
                  icon={ArrowUpRight01Icon}
                  size={15}
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </header>

        <OpportunitiesBoard />

        <HowItWorks />

        <section className="border-b border-[#dedede] py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.42fr_1fr] lg:gap-24">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#686466]">
                FAQ
              </p>
              <h2 className="mt-5 text-4xl font-medium tracking-[-0.045em] sm:text-6xl">
                Before you apply.
              </h2>
            </div>

            <FaqAccordion items={faqs} />
          </div>
        </section>

        <section className="py-16 sm:py-24">
          <DitherWaveBackground
            color="#242124"
            paperColor="#151515"
            density={0.58}
            speed={0.28}
            pixelSize={3.5}
            className="rounded-xl border border-[#2c2c2c]"
          >
            <div className="p-6 text-white sm:p-10 lg:p-14">
              <div className="mb-10 grid gap-6 lg:grid-cols-[0.72fr_1fr] lg:items-end lg:gap-20 sm:mb-14">
                <div>
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-white/50">
                    For businesses
                  </p>
                  <h2 className="mt-5 text-balance text-4xl font-medium tracking-[-0.045em] sm:text-6xl">
                    Need experts at scale?
                  </h2>
                </div>
                <p className="max-w-xl text-lg leading-8 text-white/60">
                  Outsource a focused workflow or build a managed expert team
                  around your AI program.
                </p>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <InertiaArrowCard
                  eyebrow="Managed teams"
                  title="Build the expert team your project needs."
                  description="Scale specialist evaluation, review, and data work without building the operation yourself."
                  backgroundColor="#b8dcff"
                  pillColor="#b8dcff"
                  pillTextColor="#242124"
                  illustration="network"
                />
                <InertiaArrowCard
                  eyebrow="End-to-end delivery"
                  title="Outsource a complete AI data workflow."
                  description="From project design to quality control, run a clear program with one accountable partner."
                  backgroundColor="#e3e5dc"
                  pillColor="#e3e5dc"
                  pillTextColor="#242124"
                  illustration="workflow"
                />
              </div>
            </div>
          </DitherWaveBackground>
        </section>
      </div>
    </div>
  );
}
