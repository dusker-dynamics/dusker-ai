import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";
import {
  ArrowRight01Icon,
  Location01Icon,
  Mail01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ContactForm } from "@/components/contact/contact-form";
import { siteConfig } from "@/config/site";
import catalogStyles from "@/components/datasets/datasets.module.css";
import { getServiceContactInterest } from "@/config/contact";

export const metadata = createPageMetadata({
  path: "/company/contact",
  title: "Contact",
  description:
    "Tell Dusker AI about your evaluation, data, research, or agent engineering project.",
});

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string | string[] }>;
}) {
  const { service } = await searchParams;
  const initialInterest = getServiceContactInterest(service);

  return (
    <div
      className={`${catalogStyles.page} overflow-x-clip bg-background text-foreground`}
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 pb-16 sm:px-8 lg:px-10">
        <header className="grid gap-8 py-16 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-16 lg:py-24">
          <div>
            <p className="font-mono text-xs text-muted-foreground">Contact</p>
            <h1 className="mt-5 max-w-xl text-balance text-[42px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">
              Tell us what you&apos;re building.
            </h1>
          </div>
          <p className="max-w-md text-base leading-7 text-muted-foreground">
            From expert-built data to reliable AI systems, let’s find the right
            approach for your project.
          </p>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-8">
          <aside
            aria-label="Contact options"
            className="grid gap-5 lg:sticky lg:top-28"
          >
            <div
              className={`${catalogStyles.sampleCard} overflow-hidden rounded-panel border border-border p-6 sm:p-8`}
            >
              <p className="font-mono text-xs text-muted-foreground">
                Get in touch
              </p>
              <h2 className="mt-5 text-2xl font-medium tracking-[-0.025em]">
                Start a conversation.
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Email us directly with a brief of your project.
              </p>
              <div className="mt-6 space-y-4 border-t border-border pt-6 text-base">
                <a
                  href={siteConfig.contact.emailHref}
                  className="group inline-flex min-h-12 max-w-full items-center gap-3 rounded-md text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <span className="grid size-11 shrink-0 place-items-center text-primary-ink">
                    <HugeiconsIcon
                      icon={Mail01Icon}
                      size={18}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="break-all underline decoration-border underline-offset-4 transition-colors group-hover:decoration-current">
                    {siteConfig.contact.email}
                  </span>
                </a>
                <div className="flex min-h-12 items-center gap-3 text-foreground">
                  <span className="grid size-11 shrink-0 place-items-center text-primary-ink">
                    <HugeiconsIcon
                      icon={Location01Icon}
                      size={18}
                      aria-hidden="true"
                    />
                  </span>
                  <span>{siteConfig.contact.location}</span>
                </div>
              </div>
            </div>
            <div
              className={`${catalogStyles.libraryCard} overflow-hidden rounded-panel border border-dashed border-border-strong bg-background p-6 sm:p-8`}
            >
              <h2 className="text-xl font-medium tracking-[-0.02em]">
                Looking for opportunities?
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Find your next project or join our team.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                {[
                  { href: "/experts", label: "Expert projects" },
                  { href: "/company/careers", label: "Careers at Dusker" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group inline-flex min-h-11 items-center gap-2 rounded-control font-mono text-xs text-primary-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {link.label}
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      size={16}
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </aside>

          <ContactForm
            key={initialInterest ?? "general"}
            initialInterest={initialInterest}
          />
        </div>
      </div>
    </div>
  );
}
