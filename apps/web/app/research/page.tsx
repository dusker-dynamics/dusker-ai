import Link from "next/link";
import {
  ArrowRight01Icon,
  FileSearchIcon,
  ChartHistogramIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PostCard } from "@/components/blog/post-card";
import { getPublishedPosts } from "@/lib/blog";
import { createPageMetadata } from "@/lib/seo";
import frame from "../company/company.module.css";
import journal from "../blogs/journal.module.css";

export const metadata = createPageMetadata({
  path: "/research",
  title: "Research & Benchmarks",
  description:
    "Dusker AI research notes and benchmark studies on evaluating, training, and shipping dependable AI systems.",
});

const textLinkClass =
  "group inline-flex min-h-11 items-center gap-2 rounded-control font-mono text-xs text-primary-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

const updates = [
  {
    id: "papers",
    label: "Research papers",
    status: "Under review",
    title: "Evidence before conclusions.",
    description:
      "Our first papers are under review. Published work and technical notes will appear here.",
    icon: FileSearchIcon,
    topics: ["Methodology", "Evaluation"],
  },
  {
    id: "benchmarks",
    label: "Benchmarks",
    status: "Coming soon",
    title: "Measurement you can build on.",
    description:
      "Benchmark suites and live leaderboards are coming, with versioned scores and reproducible results.",
    icon: ChartHistogramIcon,
    topics: ["Leaderboards", "Reproducibility"],
  },
] as const;

export default function ResearchPage() {
  const latestPosts = getPublishedPosts().slice(0, 3);

  return (
    <div className={frame.frame}>
      <div className={`${frame.section} pb-8`}>
        <header
          id="research"
          className="grid scroll-mt-24 gap-4 border-b border-border py-8 md:grid-cols-2 md:items-end md:gap-10 sm:py-10"
        >
          <div>
            <p className="font-mono text-xs text-muted-foreground">
              DUSKER / RESEARCH
            </p>
            <h1 className="mt-5 max-w-2xl text-balance text-[42px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">
              Research notes.
            </h1>
          </div>
          <div className="max-w-lg lg:pb-1">
            <p className="text-base leading-7 text-muted-foreground">
              How we evaluate models, build benchmarks, and turn research into
              reliable systems. Grounded in evidence, built to be reproduced.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link
                href="/blogs"
                className="action-button inline-flex min-h-11 items-center rounded-control bg-primary px-5 font-mono text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none"
              >
                Read our insights
              </Link>
              <Link href="/benchmarks" className={textLinkClass}>
                Explore benchmarks
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={16}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                />
              </Link>
            </div>
          </div>
        </header>

        <section aria-labelledby="updates-heading" className="py-6 sm:py-8">
          <h2
            id="updates-heading"
            className="text-[30px] font-medium tracking-[-0.035em] sm:text-[32px]"
          >
            In the works
          </h2>
          <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
            A first look at what’s next. Publications and results will be shared
            here.
          </p>

          <div className="mt-4 grid gap-px border border-border bg-border md:grid-cols-2">
            {updates.map((item) => (
              <article
                key={item.id}
                id={item.id}
                aria-labelledby={`${item.id}-heading`}
                className="flex scroll-mt-24 flex-col bg-[#fdfdfb] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-muted-foreground">
                  <p>{item.label}</p>
                  <p className="inline-flex items-center gap-2">
                    {item.status}
                  </p>
                </div>
                <HugeiconsIcon
                  icon={item.icon}
                  size={32}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="mt-4 text-primary-ink"
                />
                <h3
                  id={`${item.id}-heading`}
                  className="mt-2 text-xl font-medium leading-snug tracking-[-0.025em]"
                >
                  {item.title}
                </h3>
                <p className="mb-3 mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
                <ul
                  aria-label={`${item.label} topics`}
                  className="mt-auto flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-3 font-mono text-xs text-muted-foreground"
                >
                  {item.topics.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="insights-heading"
          className="border-t border-border pt-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono text-xs text-muted-foreground">
                From the blog
              </p>
              <h2
                id="insights-heading"
                className="mt-4 text-balance text-[30px] font-medium leading-tight tracking-[-0.035em] sm:text-[32px]"
              >
                Published notes
              </h2>
              <p className="mt-3 text-[15px] leading-6 text-muted-foreground">
                Notes on AI evaluation, data, and engineering.
              </p>
            </div>
            <Link href="/blogs" className={`${textLinkClass} w-fit`}>
              Browse the blog
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={16}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
              />
            </Link>
          </div>
          <div className={`${journal.archive} mt-6`}>
            {latestPosts.map((post) => (
              <PostCard key={post.url} post={post} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
