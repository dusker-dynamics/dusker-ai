import Link from "next/link";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export function ContactPanel({
  headingId,
  eyebrow,
  title,
  description,
  actionLabel = "Talk to our team",
}: {
  headingId: string;
  eyebrow: string;
  title: string;
  description: string;
  actionLabel?: string;
}) {
  return (
    <div className="rounded-control bg-foreground px-8 py-12 text-background sm:px-12 sm:py-16">
      <p className="font-mono text-xs uppercase tracking-[0.1em] text-background/65">
        {eyebrow}
      </p>
      <h2 id={headingId} className="mt-5 max-w-md scroll-mt-24 text-balance text-3xl font-normal leading-[1.15] tracking-[-0.035em] sm:text-4xl">
        {title}
      </h2>
      <p className="mt-5 max-w-sm text-base leading-7 text-background/75">
        {description}
      </p>
      <Link
        href="/company/contact"
        className="action-button mt-8 inline-flex min-h-12 items-center justify-center gap-5 rounded-control bg-background px-6 font-mono text-xs uppercase tracking-[0.06em] text-foreground transition-colors hover:bg-border focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background"
      >
        {actionLabel}
        <HugeiconsIcon icon={ArrowUpRight01Icon} size={17} aria-hidden="true" />
      </Link>
    </div>
  );
}
