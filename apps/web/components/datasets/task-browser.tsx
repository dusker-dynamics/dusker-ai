"use client";

import { useState } from "react";
import Link from "next/link";
import { sampleDatasets, sampleRepository } from "@/lib/dataset-samples";
import styles from "./datasets.module.css";

const pageSize = 15;
const controlClass =
  "min-h-11 rounded-control border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
const linkClass =
  "inline-flex min-h-11 items-center rounded-control font-mono text-xs text-primary-ink transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
const sourceLinkClass =
  "inline-flex min-h-8 items-center gap-2 rounded-control border border-border-strong bg-background px-3 font-mono text-xs text-primary-ink transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none";

export function TaskBrowser({
  initialDatasetId,
}: {
  initialDatasetId?: string;
}) {
  const [datasetId, setDatasetId] = useState(
    sampleDatasets.find((item) => item.id === initialDatasetId)?.id ??
      sampleDatasets[0]!.id,
  );
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const dataset = sampleDatasets.find((item) => item.id === datasetId)!;
  const tasks = dataset.tasks.filter((task) =>
    task.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const pageCount = Math.max(1, Math.ceil(tasks.length / pageSize));
  const visibleTasks = tasks.slice(page * pageSize, (page + 1) * pageSize);

  return (
    <div className="mt-6">
      <div className="grid gap-4 rounded-panel border border-border bg-surface/60 p-4 sm:grid-cols-[minmax(0,320px)_minmax(0,1fr)] sm:p-5">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="sample-dataset"
            className="font-mono text-xs text-muted-foreground"
          >
            Dataset
          </label>
          <select
            id="sample-dataset"
            className={controlClass}
            value={datasetId}
            onChange={(event) => {
              setDatasetId(event.target.value);
              setQuery("");
              setPage(0);
              const url = new URL(window.location.href);
              url.searchParams.set("dataset", event.target.value);
              window.history.replaceState(null, "", url);
            }}
          >
            {sampleDatasets.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor="sample-search"
            className="font-mono text-xs text-muted-foreground"
          >
            Search tasks
          </label>
          <input
            id="sample-search"
            type="search"
            placeholder="Search by task name…"
            className={controlClass}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
          />
        </div>
      </div>

      <section
        aria-labelledby="selected-dataset-heading"
        className="mt-7 overflow-hidden rounded-panel border border-border bg-surface-raised"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-4 py-5 sm:px-6">
          <div className="max-w-2xl">
            <h2
              id="selected-dataset-heading"
              className="text-xl font-medium tracking-[-0.025em]"
            >
              {dataset.name}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {dataset.description}
            </p>
          </div>
          <span className="rounded-full border border-border px-2.5 py-1 font-mono text-xs text-muted-foreground">
            Public samples
          </span>
        </div>
        <table className="w-full table-fixed text-left text-sm">
          <caption className="sr-only">
            Public sample tasks in {dataset.name}
          </caption>
          <thead className="border-b border-border bg-surface font-mono text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-4 font-normal sm:px-6">
                Task
              </th>
              <th
                scope="col"
                className="w-32 px-4 py-4 text-right font-normal sm:w-44 sm:px-6"
              >
                Source
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {visibleTasks.map((task) => (
              <tr
                key={task.path}
                className="bg-surface-raised transition-colors hover:bg-surface/60 focus-within:bg-surface/60"
              >
                <th
                  scope="row"
                  className="break-words px-4 py-3 font-normal leading-6 sm:px-6"
                >
                  {task.name}
                </th>
                <td className="px-4 py-3 text-right sm:px-6">
                  <a
                    href={`${sampleRepository}/tree/main/${task.path}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${task.name} on GitHub (opens in a new tab)`}
                    className={sourceLinkClass}
                  >
                    GitHub
                    <span aria-hidden="true">↗</span>
                  </a>
                </td>
              </tr>
            ))}
            {tasks.length === 0 && (
              <tr>
                <td
                  colSpan={2}
                  className="px-6 py-12 text-center text-muted-foreground"
                >
                  No tasks match your search.
                  <button
                    type="button"
                    className={`${linkClass} ml-3`}
                    onClick={() => {
                      setQuery("");
                      setPage(0);
                    }}
                  >
                    Clear search
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p
          role="status"
          className="font-mono text-xs leading-6 text-muted-foreground"
        >
          {tasks.length === 0
            ? "0 tasks"
            : `${page * pageSize + 1}–${Math.min((page + 1) * pageSize, tasks.length)} of ${tasks.length} tasks`}
        </p>
        {pageCount > 1 && (
          <nav aria-label="Task pagination" className="flex items-center gap-3">
            <button
              type="button"
              className={`${controlClass} disabled:cursor-not-allowed disabled:opacity-40`}
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>
            <span className="font-mono text-xs text-muted-foreground">
              {page + 1} / {pageCount}
            </span>
            <button
              type="button"
              className={`${controlClass} disabled:cursor-not-allowed disabled:opacity-40`}
              disabled={page + 1 === pageCount}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </nav>
        )}
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        Dusker-authored samples, not official benchmark suite members. Public
        samples remain subject to the repository’s license.
      </p>
      <section
        aria-labelledby="dataset-cta-heading"
        className={`${styles.exploreCta} mt-12 grid gap-6 overflow-hidden rounded-panel border border-border-strong bg-surface-raised p-6 sm:mt-16 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center`}
      >
        <div className="max-w-xl">
          <p className="font-mono text-xs text-muted-foreground">
            Go beyond the samples
          </p>
          <h2
            id="dataset-cta-heading"
            className="mt-3 text-[28px] font-medium leading-tight tracking-[-0.035em] sm:text-[32px]"
          >
            The right data for your next model.
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Interested in {dataset.name}? Talk to us about licensing the full
            collection or building tasks for your workflow.
          </p>
        </div>
        <Link
          href="/company/contact"
          className="inline-flex min-h-11 w-fit items-center justify-center gap-3 rounded-control bg-primary px-5 font-mono text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Request this dataset <span aria-hidden="true">↗</span>
        </Link>
      </section>
    </div>
  );
}
