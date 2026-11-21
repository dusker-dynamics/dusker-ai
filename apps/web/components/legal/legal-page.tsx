import type { ReactNode } from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export type LegalSection = {
  id: string;
  title: string;
  content: ReactNode;
};

const legalLinks = [
  { href: "/privacy-policy", label: "Privacy policy" },
  { href: "/terms-of-service", label: "Terms of service" },
];

export function LegalPage({
  path,
  title,
  description,
  summary,
  sections,
}: {
  path: string;
  title: string;
  description: string;
  summary: string;
  sections: LegalSection[];
}) {
  return (
    <div className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1320px] px-5 pb-16 sm:px-8 lg:px-10">
        <header className="border-b border-border py-16 sm:py-20 lg:py-24">
          <p className="font-mono text-xs text-muted-foreground">Legal</p>
          <h1 className="mt-5 text-balance text-[42px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground">
            {description}
          </p>
          <p className="mt-6 font-mono text-xs leading-6 text-muted-foreground">
            Last updated <time dateTime="2026-11-21">November 21, 2026</time>
          </p>
        </header>

        <div className="grid items-start gap-10 pt-8 sm:pt-12 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-20">
          <aside className="lg:sticky lg:top-28">
            <nav
              aria-label="Legal documents"
              className="flex flex-wrap gap-2 border-b border-border pb-6 lg:flex-col"
            >
              {legalLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={path === link.href ? "page" : undefined}
                  className="inline-flex min-h-11 items-center rounded-control px-3 text-sm text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-surface aria-[current=page]:font-medium aria-[current=page]:text-foreground motion-reduce:transition-none"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <nav aria-label="On this page" className="pt-6">
              <p className="mb-3 font-mono text-xs text-muted-foreground">
                On this page
              </p>
              <ol className="grid sm:grid-cols-2 lg:grid-cols-1">
                {sections.map((section, index) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="flex min-h-11 items-center gap-3 rounded-control py-2 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span className="font-mono text-xs" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <article aria-label={title} className="min-w-0 max-w-[720px]">
            <div className="rounded-panel border border-border bg-surface p-6 sm:p-8">
              <p className="font-mono text-xs text-muted-foreground">
                At a glance
              </p>
              <p className="mt-3 text-base leading-7">{summary}</p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                This summary is a guide. The full policy follows below.
              </p>
            </div>

            {sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-heading`}
                tabIndex={-1}
                className="scroll-mt-28 border-b border-border py-8 outline-offset-4 sm:py-10"
              >
                <h2
                  id={`${section.id}-heading`}
                  className="flex gap-4 text-xl font-medium tracking-[-0.025em] sm:text-2xl"
                >
                  <span
                    aria-hidden="true"
                    className="pt-1 font-mono text-xs leading-6 text-muted-foreground"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {section.title}
                </h2>
                <div className="mt-5 space-y-4 text-base leading-7 text-muted-foreground [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                  {section.content}
                </div>
              </section>
            ))}

            <div className="pt-8 sm:pt-10">
              <h2 className="text-xl font-medium tracking-[-0.025em]">
                Questions? Talk to us.
              </h2>
              <p className="mt-3 text-base leading-7 text-muted-foreground">
                For questions about this document or a request concerning your
                information, email{" "}
                <a
                  href={siteConfig.contact.emailHref}
                  className="rounded-control text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  {siteConfig.contact.email}
                </a>
                .
              </p>
              <a
                href="#"
                className="mt-5 inline-flex min-h-11 items-center rounded-control font-mono text-xs text-primary-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                Back to top ↑
              </a>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
