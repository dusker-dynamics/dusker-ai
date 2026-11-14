import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  careerCategories,
  careerPositions,
  getPositionsByCategory,
} from "@/lib/careers";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Explore engineering, product, sales, and people opportunities at Dusker AI.",
};

export default function CareersPage() {
  return (
    <div className="bg-white text-[#242124]">
      <div className="mx-auto w-full max-w-[1480px] px-5 pb-24 pt-20 sm:px-8 sm:pb-32 sm:pt-28 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-[0.55fr_1fr] lg:gap-20 xl:gap-28">
          <header className="lg:sticky lg:top-28 lg:self-start">
            <h1 className="text-6xl font-medium leading-[1.02] tracking-[-0.05em] sm:text-7xl lg:text-[5.5rem]">
              Careers
            </h1>
            <p className="mt-8 max-w-md text-lg leading-8 text-[#686466]">
              Join a small team working across research, engineering, product,
              go-to-market, and people operations.
            </p>
            <p className="mt-6 font-mono text-xs uppercase tracking-[0.1em] text-[#746f71]">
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
                  className="scroll-mt-28 py-12 first:pt-2 sm:py-16"
                >
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#817b7e]">
                    {category.label}
                  </p>

                  <div className="mt-5">
                    {positions.map((position) => (
                      <article
                        key={position.id}
                        className="group/card relative after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-[#dedede] after:transition-opacity after:duration-300 after:content-[''] first:before:absolute first:before:inset-x-0 first:before:top-0 first:before:h-px first:before:bg-[#dedede] first:before:transition-opacity first:before:duration-300 first:before:content-[''] hover:after:opacity-0 hover:first:before:opacity-0 [&:has(+article:hover)]:after:opacity-0 motion-reduce:after:transition-none motion-reduce:first:before:transition-none"
                      >
                        <Link
                          href={`/company/careers/${position.slug}`}
                          className="relative flex flex-col gap-2 py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:py-6"
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-x-4 -inset-y-2 z-10 rounded-xl border border-[#e7e7e3] bg-white opacity-0 shadow-[0_18px_36px_-22px_rgba(36,33,36,0.3)] transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:opacity-100 motion-reduce:transition-none"
                          />
                          <span className="relative z-20 flex items-center">
                            <HugeiconsIcon
                              icon={ArrowRight01Icon}
                              size={20}
                              strokeWidth={2}
                              className="absolute left-0 -translate-x-2 text-[#123c67] opacity-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:translate-x-0 group-hover/card:opacity-100 motion-reduce:transition-none"
                              aria-hidden="true"
                            />
                            <h3 className="text-lg font-medium tracking-[-0.02em] transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:pl-8 motion-reduce:transition-none sm:text-xl">
                              {position.title}
                            </h3>
                          </span>
                          <span className="relative z-20 font-mono text-xs uppercase tracking-[0.08em] text-[#686466]">
                            {position.location}
                          </span>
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
