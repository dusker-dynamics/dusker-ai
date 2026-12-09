import type { ReactNode } from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import frame from "@/app/company/company.module.css";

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
  const contents = (
    <ol className="divide-y divide-border">
      {sections.map((section, index) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            className="flex min-h-9 items-center gap-3 px-3 py-2 text-sm hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2"
          >
            <span
              aria-hidden="true"
              className="font-mono text-xs text-muted-foreground"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  );
  return (
    <div className={frame.frame}>
      <div className={`${frame.section} pb-8`}>
        <header className="border-b border-border py-7 sm:py-9">
          <p className={frame.label}>DUSKER / LEGAL</p>
          <h1 className="mt-5 text-balance text-[42px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
            {description}
          </p>
          <p className="mt-3 font-mono text-xs leading-6 text-muted-foreground">
            Last updated <time dateTime="2026-11-21">November 21, 2026</time>
          </p>
        </header>

        <div className="grid items-start gap-5 pt-5 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10">
          <aside className="border border-border bg-[#fdfdfb] lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
            <nav
              aria-label="Legal documents"
              className="grid grid-cols-2 divide-x divide-border border-b border-border"
            >
              {legalLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={path === link.href ? "page" : undefined}
                  className="inline-flex min-h-11 items-center justify-center px-2 text-center text-sm hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <nav aria-label="On this page">
              <details className="lg:hidden">
                <summary className="cursor-pointer p-3 font-mono text-xs">
                  On this page · {sections.length} sections
                </summary>
                {contents}
              </details>
              <div className="hidden lg:block">
                <p className="bg-[#e8e8e4] px-3 py-2 font-mono text-xs">
                  ON THIS PAGE
                </p>
                {contents}
              </div>
            </nav>
          </aside>

          <article aria-label={title} className="min-w-0 max-w-[720px]">
            <div className="border border-border bg-[#e8e8e4] p-4 sm:p-5">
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
                className="scroll-mt-28 border-b border-border py-6 outline-offset-4"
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
