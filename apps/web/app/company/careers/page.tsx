import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import styles from "../company.module.css";
import {
  careerCategories,
  careerPositions,
  getPositionsByCategory,
} from "@/lib/careers";

export const metadata = createPageMetadata({
  path: "/company/careers",
  title: "Careers",
  description:
    "Explore engineering, product, sales, and people opportunities at Dusker AI.",
});

export default function CareersPage() {
  return (
    <div className={styles.frame}>
      <header className={styles.masthead}>
        <p className={`${styles.label} mb-5`}>COMPANY / CAREERS</p>
        <h1 className="text-[40px] font-medium leading-[1.1] tracking-[-0.04em] sm:text-[56px]">
          Work at Dusker.
        </h1>
        <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground">
          Help build the datasets, evaluations, and tools that put AI agents to
          the test.
        </p>
        <p className="mt-6 inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-primary"
          />
          {careerPositions.length} open positions
        </p>
      </header>
      <div className={styles.content}>
        <div className="grid gap-10 lg:grid-cols-[0.55fr_1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-3xl tracking-tight">Browse by team</h2>
            <nav
              aria-label="Browse roles by team"
              className="mt-8 flex flex-wrap gap-2 lg:flex-col lg:items-start"
            >
              {careerCategories.map((category) => (
                <a
                  key={category.id}
                  href={`#${category.id}`}
                  className="inline-flex min-h-11 items-center rounded-control px-3 text-sm text-muted-foreground transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                >
                  {category.label}{" "}
                  <span className="ml-3 font-mono text-xs">
                    {getPositionsByCategory(category.id).length}
                  </span>
                </a>
              ))}
            </nav>
          </div>

          <div>
            {careerCategories.map((category) => {
              const positions = getPositionsByCategory(category.id);

              return (
                <section
                  key={category.id}
                  id={category.id}
                  className="scroll-mt-28 pb-10 last:pb-0 sm:pb-12"
                >
                  <h2 className={`${styles.teamTitle} flex items-center justify-between gap-4 text-xl font-medium tracking-[-0.02em]`}>
                    {category.label}
                    <span className="font-mono text-xs font-normal tracking-normal text-muted-foreground">
                      {positions.length}{" "}
                      {positions.length === 1 ? "role" : "roles"}
                    </span>
                  </h2>

                  <div className="grid">
                    {positions.map((position) => (
                      <article key={position.id}>
                        <Link
                          href={`/company/careers/${position.slug}`}
                          className={`${styles.role} group flex min-h-20 items-center justify-between gap-4 p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:p-6`}
                        >
                          <span className="flex min-w-0 flex-col gap-2">
                            <h3 className="text-lg font-medium leading-snug tracking-[-0.02em] sm:text-xl">
                              {position.title}
                            </h3>
                            <span className="text-sm leading-6 text-muted-foreground">
                              {position.location}
                            </span>
                          </span>
                          <HugeiconsIcon
                            icon={ArrowRight01Icon}
                            size={20}
                            strokeWidth={1.8}
                            className="shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1 group-hover:text-primary-ink motion-reduce:transition-none"
                            aria-hidden="true"
                          />
                        </Link>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
