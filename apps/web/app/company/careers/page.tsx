import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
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
    <div className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1240px] px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.55fr_1fr] lg:gap-16 xl:gap-24">
          <header className="lg:sticky lg:top-28 lg:self-start">
            <h1 className="text-[40px] font-medium leading-[1.1] tracking-[-0.04em] sm:text-[56px]">
              Careers
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground">
              Join a small team working across research, engineering, product,
              go-to-market, and people operations.
            </p>
            <p className="mt-6 font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground">
              {careerPositions.length} open positions
            </p>
          </header>

          <div>
            {careerCategories.map((category) => {
              const positions = getPositionsByCategory(category.id);

              return (
                <section
                  key={category.id}
                  id={category.id}
                  className="scroll-mt-28 pb-10 last:pb-0 sm:pb-12"
                >
                  <h2 className="flex items-center justify-between gap-4 text-xl font-medium tracking-[-0.02em]">
                    {category.label}
                    <span className="font-mono text-xs font-normal tracking-normal text-muted-foreground">
                      {positions.length} {positions.length === 1 ? "role" : "roles"}
                    </span>
                  </h2>

                  <div className="mt-5 divide-y divide-border border-y border-border">
                    {positions.map((position) => (
                      <article key={position.id}>
                        <Link
                          href={`/company/careers/${position.slug}`}
                          className="group flex min-h-20 items-center justify-between gap-5 px-3 py-5 transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-ink motion-reduce:transition-none sm:px-4 sm:py-6"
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
                            className="shrink-0 text-muted-foreground group-hover:text-primary-ink"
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
