import { createPageMetadata } from "@/lib/seo";
import {
  ArrowDown01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { FaqAccordion, type FaqItem } from "@/components/experts/faq-accordion";
import { HowItWorks } from "@/components/experts/how-it-works";
import { OpportunitiesBoard } from "@/components/experts/opportunities-board";
import { ContactPanel } from "@/components/contact/contact-panel";
import catalogStyles from "@/components/datasets/datasets.module.css";

export const metadata = createPageMetadata({
  path: "/experts",
  title: "Experts",
  description:
    "Join paid AI data, evaluation, safety, language, and engineering opportunities with Dusker AI.",
});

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
    <div
      className={`${catalogStyles.page} overflow-x-clip bg-background text-foreground`}
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 pb-16 sm:px-8 lg:px-10">
        <header className="grid gap-8 py-16 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-16 lg:py-24">
          <div>
            <p className="font-mono text-xs text-muted-foreground">
              Dusker expert network
            </p>
            <h1 className="mt-5 max-w-[680px] text-balance text-[42px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">
              Turn your expertise into better AI.
            </h1>
          </div>

          <div className="max-w-lg lg:pb-1">
            <p className="text-base leading-7 text-muted-foreground">
              Join flexible, paid projects across AI evaluation, engineering,
              language, multimodal data, and safety.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <a
                href="#opportunities"
                className="action-button inline-flex min-h-11 items-center gap-2 rounded-control bg-primary px-5 font-mono text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none"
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
                className="inline-flex min-h-11 items-center gap-2 rounded-control font-mono text-xs text-primary-ink hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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

        <section aria-labelledby="faq-heading" className="pb-16 sm:pb-24">
          <div className="grid gap-8 lg:grid-cols-[0.42fr_1fr] lg:gap-16">
            <div>
              <p className="font-mono text-xs text-muted-foreground">FAQ</p>
              <h2
                id="faq-heading"
                className="mt-3 text-[30px] font-medium leading-tight tracking-[-0.035em] sm:text-[32px]"
              >
                Before you apply.
              </h2>
            </div>

            <FaqAccordion items={faqs} />
          </div>
        </section>

        <section
          aria-labelledby="contact-heading"
          className="border-t border-border pt-12 sm:pt-16"
        >
          <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-24">
            <ContactPanel
              headingId="contact-heading"
              eyebrow="For businesses"
              title="Need experts at scale?"
              description="Build a specialist team or outsource a focused AI workflow."
            />
            <div className="max-w-sm lg:mx-auto">
              <div className="border-b border-border pb-6">
                <h3 className="text-xl font-medium tracking-[-0.02em]">
                  Managed teams
                </h3>
                <p className="mt-3 text-base leading-7 text-muted-foreground">
                  Specialists for your AI program.
                </p>
              </div>
              <div className="pt-6">
                <h3 className="text-xl font-medium tracking-[-0.02em]">
                  End-to-end delivery
                </h3>
                <p className="mt-3 text-base leading-7 text-muted-foreground">
                  From project design to quality control.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
