"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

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
    <div className="mt-4">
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
        className="divide-y divide-border border-x border-b border-border bg-[#fdfdfb]"
      >
        {visible.map((dataset) => (
          <article
            key={dataset.name}
            className="grid items-center gap-2 px-4 py-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] lg:gap-x-6"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground lg:col-span-2">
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
            <h3 className="text-lg font-medium leading-snug tracking-[-0.025em] lg:col-start-1">
              {dataset.name}
            </h3>
            <p className="text-sm leading-5 text-muted-foreground">
              {dataset.description}
            </p>
            <Link
              href="/company/contact"
              className="group inline-flex min-h-9 w-fit items-center gap-2 font-mono text-xs hover:underline lg:col-start-3 lg:row-span-2 lg:row-start-1"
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
