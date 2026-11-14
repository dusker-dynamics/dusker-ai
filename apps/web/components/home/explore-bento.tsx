"use client";

import type { ReactNode } from "react";
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ResearchVisual } from "@/components/home/explore-research-visual";
import { NetworkVisual } from "@/components/home/explore-network-visual";
import { DatasetsVisual } from "@/components/home/explore-datasets-visual";

type ExploreAction = {
  label: string;
  href: string;
  external?: boolean;
};

// "Go deeper" section as a bento grid (mirrors the About page's
// EnterpriseCapabilities treatment): asymmetric 12-column grid with the
// research card tall on the left and expert network / datasets stacked on
// the right. Visual on top, text block below, one route per card.
export function ExploreBento() {
  const reduced = useReducedMotion();

  const reveal = (index: number) => ({
    initial: reduced ? false : ({ opacity: 0, y: 24 } as const),
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: {
      duration: 0.55,
      delay: index * 0.08,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  });

  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-[#e3e3df] bg-white lg:grid lg:grid-cols-12">
      <motion.article
        {...reveal(0)}
        className="flex flex-col border-b border-[#e3e3df] lg:col-span-7 lg:row-span-2 lg:border-b-0 lg:border-r"
      >
        <BentoCardBody
          href="/research"
          meta="Research"
          title="Research & benchmarks"
          line="Papers in review. Live leaderboards soon."
          actions={[{ label: "Read the research", href: "/research" }]}
        >
          <ResearchVisual />
        </BentoCardBody>
      </motion.article>

      <motion.article
        {...reveal(1)}
        className="flex flex-col border-b border-[#e3e3df] lg:col-span-5 lg:border-b-0"
      >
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
      </motion.article>

      <motion.article {...reveal(2)} className="flex flex-col lg:col-span-5">
        <BentoCardBody
          href="/datasets"
          meta="Data"
          title="Datasets"
          line="10,000+ verified tasks · Harbor-compatible · Ready to license."
          actions={[{ label: "Explore datasets", href: "/datasets" }]}
        >
          <DatasetsVisual reduced={reduced} />
        </BentoCardBody>
      </motion.article>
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
    <article className="group flex flex-1 flex-col">
      {/* Card link covers the visual and the text; action pills sit below
          as real anchors so we never nest links. */}
      <Link
        href={href}
        aria-label={title}
        className="flex flex-1 flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123c67]/40 focus-visible:ring-inset"
      >
        <div className="relative z-10 flex min-h-0 flex-1">
          {/* Gentle zoom on the visual when the card is hovered */}
          <div className="relative flex w-full min-w-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015] motion-reduce:transition-none">
            {children}
          </div>
        </div>
        <div className="relative z-30 bg-white px-6 pt-6 sm:px-8 sm:pt-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[#8a8587]">
              <span>{meta}</span>
              <span className="h-px w-5 bg-[#d9d9d3] transition-all duration-300 group-hover:w-8 group-hover:bg-[#123c67]/40 motion-reduce:transition-none" />
              <span>Dusker AI</span>
            </div>
            <HugeiconsIcon
              icon={ArrowUpRight01Icon}
              size={18}
              className="shrink-0 text-[#c5c5bf] transition-[color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#123c67] motion-reduce:transition-none"
              aria-hidden="true"
            />
          </div>
          <h3 className="mt-4 text-2xl font-medium leading-tight tracking-[-0.03em] sm:text-[1.75rem]">
            {title}
          </h3>
          <p className="mt-3 max-w-xl text-[15px] leading-7 text-[#686466]">
            {line}
          </p>
        </div>
      </Link>

      {actions?.length ? (
        <div className="flex flex-wrap items-center gap-3 bg-white px-6 pb-6 pt-5 sm:px-8 sm:pb-8">
          {actions.map((action) => (
            <ActionPill key={action.label} {...action} />
          ))}
        </div>
      ) : (
        // Keep the rhythm even for cards without actions.
        <div className="bg-white pb-6 sm:pb-8" />
      )}
    </article>
  );
}

// Secondary action button, built from the site's semantic tokens
// (soft primary fill, control radius, nav typography) so it reads as a
// lighter-weight companion to the main CTA button.
function ActionPill({ label, href, external }: ExploreAction) {
  const className =
    "rounded-control inline-flex h-9 items-center gap-1.5 bg-primary-soft px-4 font-mono text-nav font-medium uppercase tracking-nav text-primary-ink transition-colors duration-200 hover:bg-primary hover:text-primary-foreground motion-reduce:transition-none";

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
