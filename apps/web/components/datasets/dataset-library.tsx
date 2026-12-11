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
      <label className="flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-border py-2 text-sm sm:hidden">
        Domain
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-controls="dataset-library-results"
          className="min-h-11 flex-1 rounded-control border border-border-strong bg-white px-3"
        >
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      <div
        role="group"
        aria-label="Filter datasets by domain"
        className="hidden flex-wrap gap-x-6 gap-y-1 border-b border-border sm:flex"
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
      <p role="status" className="py-3 font-mono text-xs text-muted-foreground">
        {visible.length} {visible.length === 1 ? "collection" : "collections"}
        {category !== "All datasets" && ` · ${category}`}
      </p>
      <div
        id="dataset-library-results"
        className="divide-y divide-border border-y border-border bg-white sm:border-x"
      >
        {visible.map((dataset) => (
          <article
            key={dataset.name}
            className="grid items-center gap-1 py-3 sm:px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] lg:gap-x-6"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground lg:col-span-2">
              <p className="rounded-sm bg-[#edf3f0] px-2 py-0.5 text-[#375446]">{dataset.tag}</p>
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
