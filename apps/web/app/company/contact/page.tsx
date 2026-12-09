import Link from "next/link";
import { ArrowRight01Icon, Location01Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import styles from "../company.module.css";
import { ContactForm } from "@/components/contact/contact-form";
import { getServiceContactInterest } from "@/config/contact";
import { siteConfig } from "@/config/site";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  path: "/company/contact",
  title: "Contact",
  description: "Tell Dusker AI about your evaluation, data, research, or agent engineering project.",
});

export default async function ContactPage({ searchParams }: {
  searchParams: Promise<{ service?: string | string[] }>;
}) {
  const { service } = await searchParams;
  const initialInterest = getServiceContactInterest(service);

  return (
    <div className={styles.frame}>
      <header className={`${styles.masthead} grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-16`}>
        <div>
          <p className={styles.label}>COMPANY / CONTACT</p>
          <h1 className="mt-5 max-w-xl text-balance text-[42px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">Tell us what you&apos;re building.</h1>
        </div>
        <p className="max-w-md text-base leading-7 text-muted-foreground">What should your agent be able to do? Share the workflow, the data you have, and where you need help.</p>
      </header>
      <div className={`${styles.content} ${styles.contactGrid}`}>
        <aside aria-label="Contact options" className="grid gap-5 lg:sticky lg:top-28">
          <div className={`${styles.direct} p-6 sm:p-8`}>
            <p className="font-mono text-xs text-muted-foreground">DIRECT CONTACT</p>
            <h2 className="mt-5 text-2xl font-medium tracking-[-0.025em]">Email the team.</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Email us directly with a brief of your project.</p>
            <div className="mt-6 space-y-4 border-t border-border pt-6 text-base">
              <a href={siteConfig.contact.emailHref} className="group inline-flex min-h-12 max-w-full items-center gap-3 rounded-md text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <span className="grid size-11 shrink-0 place-items-center text-primary-ink"><HugeiconsIcon icon={Mail01Icon} size={18} aria-hidden="true" /></span>
                <span className="break-all underline decoration-border underline-offset-4 transition-colors group-hover:decoration-current">{siteConfig.contact.email}</span>
              </a>
              <div className="flex min-h-12 items-center gap-3 text-foreground">
                <span className="grid size-11 shrink-0 place-items-center text-primary-ink"><HugeiconsIcon icon={Location01Icon} size={18} aria-hidden="true" /></span>
                <span>{siteConfig.contact.location}</span>
              </div>
            </div>
          </div>
          <div className={`${styles.opportunities} p-6 sm:p-8`}>
            <h2 className="text-xl font-medium tracking-[-0.02em]">Looking for opportunities?</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Find your next project or join our team.</p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              {[
                { href: "/experts", label: "Expert projects" },
                { href: "/company/careers", label: "Careers at Dusker" },
              ].map((link) => (
                <Link key={link.href} href={link.href} className="group inline-flex min-h-11 items-center gap-2 rounded-control font-mono text-xs text-primary-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  {link.label}
                  <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                </Link>
              ))}
            </div>
          </div>
        </aside>
        <ContactForm key={initialInterest ?? "general"} initialInterest={initialInterest} />
      </div>
    </div>
  );
}
