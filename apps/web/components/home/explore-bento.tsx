import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { ResearchVisual } from "./explore-research-visual";
import { NetworkVisual } from "./explore-network-visual";
import { DatasetsVisual } from "./explore-datasets-visual";
import catalogStyles from "@/components/datasets/datasets.module.css";
import s from "./home-visuals.module.css";

const destinations = [
  {
    label: "Research",
    title: "Good questions. Better evidence.",
    description:
      "Methods and ideas behind dependable AI. First papers under review.",
    href: "/research",
    action: "Explore research",
    Visual: ResearchVisual,
  },
  {
    label: "Expert network",
    title: "Built on human expertise.",
    description:
      "Specialist knowledge shaping better models and outcomes.",
    href: "/experts",
    action: "Meet the network",
    Visual: NetworkVisual,
  },
  {
    label: "Datasets",
    title: "Structure. Substance. Signal.",
    description: "Expert-built data for your next evaluation or training run.",
    href: "/datasets",
    action: "Browse datasets",
    Visual: DatasetsVisual,
  },
] as const;

export function ExploreBento() {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-[1fr_1.15fr]">
      {destinations.map(
        ({ label, title, description, href, action, Visual }, index) => (
          <article
            key={href}
            className={`min-w-0 ${index === 0 ? "md:col-span-2 lg:col-span-1 lg:row-span-2" : ""}`}
          >
            <Link
              href={href}
              className={`${catalogStyles.libraryCard} ${s.visualCard} group flex h-full flex-col overflow-hidden rounded-panel border border-dashed border-border-strong bg-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring ${index === 0 ? "" : "lg:flex-row"}`}
            >
              <div
                className={`${s.canvas} ${index === 0 ? s.featuredCanvas : s.compactCanvas}`}
              >
                <Visual />
              </div>
              <div
                className={`flex flex-1 flex-col p-6 ${index === 0 ? "sm:p-8" : ""}`}
              >
                <p className="font-mono text-xs text-muted-foreground">
                  {label}
                </p>
                <h3
                  className={`mt-4 font-medium leading-snug tracking-[-0.025em] ${index === 0 ? "text-[28px]" : "text-[22px]"}`}
                >
                  {title}
                </h3>
                <p className="mb-6 mt-3 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
                {href === "/experts" ? (
                  <dl className="mb-6 grid grid-cols-2 gap-4 border-y border-border py-5">
                    {[
                      { value: "100+", label: "Experts" },
                      { value: "7+", label: "Domains" },
                    ].map((stat) => (
                      <div key={stat.label} className="flex flex-col">
                        <dt className="mt-2 font-mono text-xs text-muted-foreground">
                          {stat.label}
                        </dt>
                        <dd className="order-first text-3xl font-medium tracking-[-0.035em] text-primary-ink tabular-nums">
                          {stat.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                <span className="mt-auto inline-flex min-h-8 w-fit items-center gap-2 rounded-control border border-border-strong bg-background px-3 py-1.5 font-mono text-xs text-primary-ink transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground group-focus-visible:border-primary group-focus-visible:bg-primary group-focus-visible:text-primary-foreground motion-reduce:transition-none">
                  {action}
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    size={15}
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          </article>
        ),
      )}
    </div>
  );
}
