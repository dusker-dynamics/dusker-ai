import { createPageMetadata } from "@/lib/seo";
import { Location01Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ContactForm } from "@/components/contact/contact-form";
import { siteConfig } from "@/config/site";

export const metadata = createPageMetadata({
  path: "/company/contact",
  title: "Contact",
  description:
    "Tell Dusker AI about your evaluation, data, research, or agent engineering project.",
});

export default function ContactPage() {
  return (
    <div className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-7xl px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:px-10">
        <header className="grid gap-6 border-b border-border pb-10 sm:pb-12 lg:grid-cols-[1fr_0.72fr] lg:items-end lg:gap-16">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Contact
            </p>
            <h1 className="mt-4 max-w-xl text-balance text-[40px] font-medium leading-[1.08] tracking-[-0.04em] sm:text-[56px]">
              Tell us what you&apos;re building.
            </h1>
          </div>
          <p className="max-w-md text-base leading-7 text-muted-foreground">
            Share your goals, constraints, and where your AI system needs to
            become more reliable.
          </p>
        </header>

        <div className="grid gap-8 pt-10 sm:pt-12 lg:grid-cols-[0.42fr_1fr] lg:gap-12">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-[22px] font-medium tracking-[-0.025em]">
              Contact details
            </h2>
            <p className="mt-3 max-w-sm text-base leading-7 text-muted-foreground">
              Prefer email? Send us a little context about your project.
            </p>
            <div className="mt-6 space-y-4 border-t border-border pt-6 text-base">
              <a
                href={siteConfig.contact.emailHref}
                className="group inline-flex min-h-12 max-w-full items-center gap-3 rounded-md text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-md bg-surface text-primary-ink">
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
                <span className="grid size-11 shrink-0 place-items-center rounded-md bg-surface text-primary-ink">
                  <HugeiconsIcon
                    icon={Location01Icon}
                    size={18}
                    aria-hidden="true"
                  />
                </span>
                <span>{siteConfig.contact.location}</span>
              </div>
            </div>
          </aside>

          <ContactForm />
        </div>
      </div>
    </div>
  );
}
