import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { FaqAccordion, type FaqItem } from "@/components/experts/faq-accordion";
import { HowItWorks } from "@/components/experts/how-it-works";
import { ProjectDomains } from "@/components/experts/project-domains";
import { expertsPortalUrl } from "@/config/experts";
import { createPageMetadata } from "@/lib/seo";
import styles from "../company/company.module.css";

export const metadata = createPageMetadata({
  path: "/experts",
  title: "Experts",
  description:
    "Explore paid AI evaluation, safety, language, and engineering projects in the Dusker expert network.",
});

const faqs: FaqItem[] = [
  {
    question: "Who can apply?",
    answer:
      "The network welcomes domain specialists, language professionals, engineers, researchers, and experienced AI evaluators. Check the requirements for each project before applying.",
  },
  {
    question: "How long does review take?",
    answer:
      "Review time depends on the project and the number of applications. You can check your status and next steps in the expert portal.",
  },
  {
    question: "Can I work remotely?",
    answer:
      "Most expert projects are remote. Check the individual listing for location and availability requirements.",
  },
  {
    question: "How is pay determined?",
    answer:
      "Rates depend on the project. The scope, rate, and payment terms are confirmed before you begin.",
  },
  {
    question: "Can I apply for more than one project?",
    answer:
      "Yes. You can apply for multiple projects that match your background, availability, and skills.",
  },
];

export default function ExpertsPage() {
  return (
    <div className={styles.frame}>
      <header className={`${styles.masthead} grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16`}>
        <h1 className="max-w-[16ch]">Bring your expertise to AI evaluation.</h1>
        <div className="flex max-w-lg flex-col items-start gap-6">
          <p className="text-base leading-7 text-foreground sm:text-lg">
            Join the Dusker expert network for paid projects reviewing model answers, code, translations, and visual data.
          </p>
          <a
            href={`${expertsPortalUrl.replace(/\/$/, "")}/explore`}
            className="action-button inline-flex min-h-11 items-center gap-2 rounded-control bg-primary px-5 font-mono text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Browse expert opportunities
            <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
          </a>
        </div>
      </header>

      <div className={`${styles.content} flex flex-col gap-16 sm:gap-24`}>
        <ProjectDomains />
        <HowItWorks />
        <section aria-labelledby="faq-heading" className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <h2 id="faq-heading" className="text-3xl font-medium tracking-tight sm:text-4xl">Before you apply</h2>
          <FaqAccordion items={faqs} />
        </section>
        <section aria-labelledby="contact-heading" className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
          <div className="flex flex-col gap-2">
            <h2 id="contact-heading" className="text-2xl font-medium tracking-tight">Looking to hire experts?</h2>
            <p className="text-base leading-7 text-muted-foreground">Talk to Dusker about a managed team for your AI project.</p>
          </div>
          <Link href="/company/contact" className="inline-flex min-h-11 items-center gap-2 font-medium text-primary-ink underline underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            Contact our team
            <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
