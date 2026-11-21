"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import styles from "./datasets.module.css";

type LibraryDataset = {
  tag: string;
  tags: string[];
  name: string;
  description: string;
};

export function DatasetLibrary({ datasets }: { datasets: LibraryDataset[] }) {
  const [category, setCategory] = useState("All datasets");
  const categories = [
    "All datasets",
    ...new Set(datasets.map((item) => item.tag)),
  ];
  const visible =
    category === "All datasets"
      ? datasets
      : datasets.filter((item) => item.tag === category);

  return (
    <div className="mt-8 sm:mt-10">
      <div
        role="group"
        aria-label="Filter datasets by domain"
        className="flex flex-wrap gap-x-6 gap-y-1 border-b border-border"
      >
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={category === item}
            aria-controls="dataset-library-results"
            onClick={() => setCategory(item)}
            className={`-mb-px min-h-11 border-b-2 px-0.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${category === item ? "border-foreground font-medium text-foreground" : "border-transparent text-muted-foreground hover:border-border-strong hover:text-foreground"}`}
          >
            {item}
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">
        {visible.length} datasets in {category}
      </p>
      <div
        id="dataset-library-results"
        className="mt-6 grid gap-4 md:grid-cols-2"
      >
        {visible.map((dataset) => (
          <article
            key={dataset.name}
            className={`${styles.libraryCard} flex flex-col overflow-hidden rounded-panel border border-dashed border-border-strong bg-surface-raised p-5 sm:p-6`}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 font-mono text-xs text-muted-foreground">
              <p className="text-primary-ink">{dataset.tag}</p>
              <ul
                aria-label="Dataset tags"
                className="flex flex-wrap items-center gap-2"
              >
                {dataset.tags.map((tag, index) => (
                  <li key={tag} className="inline-flex items-center gap-2">
                    {index > 0 && (
                      <span aria-hidden="true" className="text-border-strong">
                        /
                      </span>
                    )}
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
            <h3 className="mt-5 text-[22px] font-medium leading-snug tracking-[-0.025em]">
              {dataset.name}
            </h3>
            <p className="mb-5 mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
              {dataset.description}
            </p>
            <Link
              href="/company/contact"
              className="group mt-auto inline-flex min-h-8 w-fit items-center gap-2 rounded-control border border-border-strong bg-background/80 px-3 font-mono text-xs font-medium text-primary-ink transition-colors duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:border-primary focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none"
            >
              <span>
                Request samples
                <span className="sr-only"> for {dataset.name}</span>
              </span>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
