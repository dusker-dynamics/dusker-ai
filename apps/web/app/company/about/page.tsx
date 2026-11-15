import { createPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  CodeIcon,
  Database01Icon,
  Image01Icon,
  RefreshIcon,
  Robot01Icon,
  ShieldCheckIcon,
  TextFontIcon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { EnterpriseCapabilities } from "@/components/company/enterprise-capabilities";
import { PartnerBrands } from "@/components/company/partner-brands";
import { ContactPanel } from "@/components/contact/contact-panel";

export const metadata = createPageMetadata({
  path: "/company/about",
  title: "About",
  description:
    "Dusker AI provides expertly curated data for safe, responsible, and trustworthy AI development.",
});

const containerClass = "mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-10";
const labelClass =
  "font-mono text-xs uppercase leading-5 tracking-[0.1em] text-muted-foreground";
const headingClass =
  "text-balance text-[1.875rem] font-normal leading-[1.15] tracking-[-0.035em] sm:text-4xl";
const textLinkClass =
  "inline-flex min-h-11 items-center gap-3 rounded-control font-mono text-xs uppercase tracking-[0.06em] text-foreground underline-offset-4 transition-colors hover:text-primary-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

const expertise = [
  { title: "Agents & tool use", icon: Robot01Icon },
  { title: "AI safety", icon: ShieldCheckIcon },
  { title: "Coding", icon: CodeIcon },
  { title: "Language & reasoning", icon: TextFontIcon },
  { title: "Image, video & audio", icon: Image01Icon },
] as const;

const principles = [
  {
    title: "Data excellence",
    description: "Carefully curated, checked against meaningful standards.",
    icon: Database01Icon,
  },
  {
    title: "Human + machine expertise",
    description: "Specialist judgment, supported by reliable tooling.",
    icon: UserMultiple02Icon,
  },
  {
    title: "Agile delivery",
    description: "Close collaboration, from the first brief to delivery.",
    icon: RefreshIcon,
  },
] as const;

export default function AboutPage() {
  return (
    <div className="bg-background text-foreground">
      <div className={containerClass}>
        <header className="pb-12 pt-16 sm:pb-16 sm:pt-20 lg:pt-24">
          <p className={labelClass}>About Dusker AI</p>
          <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_0.72fr] lg:items-end lg:gap-20">
            <h1 className="max-w-2xl text-balance text-[2.5rem] font-medium leading-[1.06] tracking-[-0.045em] sm:text-5xl lg:text-[3.5rem]">
              Better AI starts
              <br />
              with better data.
            </h1>
            <div>
              <p className="max-w-lg text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                Expert-curated data, human judgment, and engineering for AI
                you can trust.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
                <Link
                  href="/talk-to-us"
                  className="action-button inline-flex min-h-12 items-center justify-center gap-4 rounded-control bg-primary px-6 font-mono text-xs uppercase tracking-[0.06em] text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  Work with us
                  <HugeiconsIcon icon={ArrowUpRight01Icon} size={17} aria-hidden="true" />
                </Link>
                <a href="#approach" className={textLinkClass}>
                  Our approach
                  <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </header>

        <section aria-labelledby="perspective-heading" className="grid gap-4 lg:grid-cols-[1.55fr_0.85fr]">
          <figure className="flex min-w-0 flex-col overflow-hidden rounded-menu border border-border bg-surface-raised">
            <div className="relative min-h-[280px] flex-1 sm:min-h-[360px]">
              <Image
                src="/about/company-moments-01.webp"
                alt="People collaborating around a table with laptops"
                fill
                priority
                sizes="(min-width: 1480px) 900px, (min-width: 1024px) 65vw, 100vw"
                className="object-cover saturate-75"
              />
            </div>
            <figcaption className="border-t border-border px-6 py-4 text-sm leading-6 text-muted-foreground">
              Collaboration is where the work starts.
            </figcaption>
          </figure>
          <div className="flex flex-col justify-between rounded-menu border border-border bg-primary-soft p-7 sm:p-9">
            <div>
              <p className={labelClass}>The human side of AI</p>
              <h2 id="perspective-heading" className="mt-6 max-w-sm text-balance text-[1.75rem] font-normal leading-[1.2] tracking-[-0.035em] sm:text-3xl">
                Expertise at the core.
                <br />
                Evidence at every step.
              </h2>
            </div>
            <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-primary-ink/20 pt-6">
              <div className="flex flex-col">
                <dt className="mt-2 text-sm leading-6 text-muted-foreground">Years of experience</dt>
                <dd className="order-first text-3xl font-normal tracking-[-0.035em] text-primary-ink">3+</dd>
              </div>
              <div className="flex flex-col">
                <dt className="mt-2 text-sm leading-6 text-muted-foreground">Expert network</dt>
                <dd className="order-first text-3xl font-normal tracking-[-0.035em] text-primary-ink">Global</dd>
              </div>
            </dl>
          </div>
        </section>

        <section aria-labelledby="partners-heading" className="py-12 sm:py-14">
          <h2 id="partners-heading" className={`${labelClass} mb-7 text-center`}>
            Partner brands
          </h2>
          <div className="mx-auto max-w-5xl">
            <PartnerBrands />
          </div>
        </section>

        <section id="approach" aria-labelledby="approach-heading" className="scroll-mt-24 border-t border-border py-16 sm:py-20 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
            <div>
              <p className={labelClass}>What we believe</p>
              <h2 id="approach-heading" className={`${headingClass} mt-5 max-w-md`}>
                Built on care.
                <br />
                Measured by quality.
              </h2>
              <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
                Safe, responsible AI starts with careful work: the right experts,
                clear standards, and continuous improvement.
              </p>
            </div>
            <ol className="divide-y divide-border rounded-menu border border-border bg-surface-raised px-6 sm:px-8">
              {principles.map((principle) => (
                <li key={principle.title} className="flex gap-5 py-6">
                  <span className="grid size-11 shrink-0 place-items-center rounded-control bg-primary-soft text-primary-ink">
                    <HugeiconsIcon icon={principle.icon} size={23} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-lg font-medium leading-7 tracking-[-0.015em]">
                      {principle.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
                      {principle.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      <section aria-labelledby="expertise-heading" className="border-y border-border bg-surface py-16 sm:py-20">
        <div className={containerClass}>
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-20">
            <div>
              <p className={labelClass}>Our expertise</p>
              <h2 id="expertise-heading" className={`${headingClass} mt-5`}>
                Many disciplines. One standard.
              </h2>
            </div>
            <p className="max-w-sm text-base leading-7 text-muted-foreground">
              Specialists across five core AI capabilities.
            </p>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-5 lg:gap-4">
            {expertise.map((item) => (
              <li key={item.title} className="min-w-0 rounded-menu border border-border bg-surface-raised p-5 last:col-span-2 sm:p-6 lg:last:col-span-1">
                <HugeiconsIcon icon={item.icon} size={25} strokeWidth={1.5} className="text-primary-ink" aria-hidden="true" />
                <h3 className="mt-6 text-base font-medium leading-6 tracking-[-0.015em] sm:text-lg">
                  {item.title}
                </h3>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className={containerClass}>
        <section aria-labelledby="reach-heading" className="py-16 sm:py-20 lg:py-24">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-12 lg:flex-row lg:items-end lg:gap-20">
            <div>
              <p className={labelClass}>Built for demanding AI programs</p>
              <h2 id="reach-heading" className={`${headingClass} mt-5`}>
                Expertise without boundaries.
              </h2>
            </div>
            <Link href="/solutions" className={`${textLinkClass} shrink-0 self-start lg:self-auto`}>
              Explore our work
              <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
            </Link>
          </div>
          <EnterpriseCapabilities />
        </section>

        <section aria-labelledby="contact-heading" className="border-t border-border py-16 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-24">
            <ContactPanel
              headingId="contact-heading"
              eyebrow="Work with Dusker"
              title="Let's build AI worth trusting."
              description="Bring your data, your model, or the next problem to solve."
            />
            <div className="max-w-sm rounded-menu border border-border bg-surface-raised p-7 lg:mx-auto">
              <p className={labelClass}>Careers at Dusker</p>
              <h3 className="mt-4 text-2xl font-normal leading-snug tracking-[-0.025em]">
                Help build what comes next.
              </h3>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                Shape the next generation of dependable AI.
              </p>
              <Link href="/company/careers" className={`${textLinkClass} mt-5`}>
                View opportunities
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
