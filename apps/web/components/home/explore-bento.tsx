"use client";

import type { ReactNode } from "react";
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { ResearchVisual } from "@/components/home/explore-research-visual";
import { NetworkVisual } from "@/components/home/explore-network-visual";
import { DatasetsVisual } from "@/components/home/explore-datasets-visual";

type ExploreAction = {
  label: string;
  href: string;
  external?: boolean;
};

export function ExploreBento() {
  const reduced = useReducedMotion();

  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 xl:grid-cols-3">
        <BentoCardBody
          href="/research"
          meta="Research"
          title="Research & benchmarks"
          line="Papers in review. Live leaderboards soon."
          actions={[{ label: "Read the research", href: "/research" }]}
        >
          <ResearchVisual />
        </BentoCardBody>

        <BentoCardBody
          href="/experts"
          meta="Network"
          title="Expert network"
          line="Turn your expertise into better AI."
          actions={[
            {
              label: "Join as expert",
              href: "https://experts.dusker.ai",
              external: true,
            },
          ]}
        >
          <NetworkVisual reduced={reduced} />
        </BentoCardBody>

        <BentoCardBody
          href="/datasets"
          meta="Data"
          title="Datasets"
          line="10,000+ verified tasks · Harbor-compatible · Ready to license."
          actions={[{ label: "Explore datasets", href: "/datasets" }]}
        >
          <DatasetsVisual reduced={reduced} />
        </BentoCardBody>
    </div>
  );
}

function BentoCardBody({
  href,
  meta,
  title,
  line,
  actions,
  children,
}: {
  href: string;
  meta: string;
  title: string;
  line: string;
  actions?: ExploreAction[];
  children: ReactNode;
}) {
  return (
    <article className="group flex min-w-0 flex-col">
      <Link
        href={href}
        className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <div className="h-[280px] overflow-hidden bg-surface">
          {children}
        </div>
        <div className="pt-7">
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground">
            <span>{meta}</span>
            <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-[22px] font-medium leading-snug tracking-[-0.02em]">
            {title}
          </h3>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            {line}
          </p>
        </div>
      </Link>

      {actions?.length ? (
        <div className="flex flex-wrap items-center gap-3 pt-6">
          {actions.map((action) => (
            <ActionPill key={action.label} {...action} />
          ))}
        </div>
      ) : null}
    </article>
  );
}

function ActionPill({ label, href, external }: ExploreAction) {
  const className =
    "inline-flex min-h-11 items-center gap-3 rounded-control border border-border-strong px-4 font-mono text-xs uppercase tracking-[0.06em] transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none";

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {label}
        <HugeiconsIcon icon={ArrowUpRight01Icon} size={12} aria-hidden="true" />
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {label}
      <HugeiconsIcon icon={ArrowRight01Icon} size={12} aria-hidden="true" />
    </Link>
  );
}
