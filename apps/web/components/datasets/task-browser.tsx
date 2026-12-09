"use client";

import { useState } from "react";
import Link from "next/link";
import { sampleDatasets, sampleRepository } from "@/lib/dataset-samples";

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
  function selectCollection(id: string) {
    setDatasetId(id);
    setQuery("");
    setPage(0);
    const url = new URL(window.location.href);
    url.searchParams.set("dataset", id);
    window.history.replaceState(null, "", url);
  }

  return (
    <div>
      <div className="grid border border-border bg-[#fdfdfb] lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside
          aria-label="Public collections"
          className="border-b border-border bg-[#e8e8e4] lg:border-b-0 lg:border-r"
        >
          <div className="hidden lg:block">
            <p className="px-4 py-3 font-mono text-xs text-muted-foreground">
              COLLECTIONS / {sampleDatasets.length}
            </p>
            {sampleDatasets.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectCollection(item.id)}
                aria-pressed={item.id === datasetId}
                className="flex min-h-11 w-full items-center justify-between gap-2 border-t border-border px-4 py-3 text-left text-sm hover:bg-[#dededa] aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-2 focus-visible:-outline-offset-2"
              >
                {item.name}
                <span className="font-mono text-xs">{item.tasks.length}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-1 p-3 lg:hidden">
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
              onChange={(event) => selectCollection(event.target.value)}
            >
              {sampleDatasets.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </aside>
        <div className="min-w-0">
          <header className="border-b border-border px-4 py-4">
            <p className="font-mono text-xs text-muted-foreground">
              PUBLIC COLLECTION / {dataset.tasks.length}{" "}
              {dataset.tasks.length === 1 ? "TASK" : "TASKS"}
            </p>
            <h2
              id="selected-dataset-heading"
              className="mt-1 text-2xl tracking-tight"
            >
              {dataset.name}
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-5 text-muted-foreground">
              {dataset.description}
            </p>
          </header>
          <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2">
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
              className={`${controlClass} min-w-0 flex-1`}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(0);
              }}
            />
          </div>

          <section
            aria-labelledby="selected-dataset-heading"
            className="bg-surface-raised"
          >
            <table className="w-full table-fixed text-left text-sm">
              <caption className="sr-only">
                Public sample tasks in {dataset.name}
              </caption>
              <thead className="border-b border-border bg-surface font-mono text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-2 font-normal">
                    Task
                  </th>
                  <th
                    scope="col"
                    className="w-24 px-4 py-2 text-right font-normal sm:w-32"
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
                      className="break-words px-4 py-1 font-mono text-xs font-normal leading-5"
                    >
                      {task.name}
                    </th>
                    <td className="px-2 py-1 text-right sm:px-4">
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

          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border px-4 py-2">
            <p
              role="status"
              className="font-mono text-xs leading-6 text-muted-foreground"
            >
              {tasks.length === 0
                ? "0 tasks"
                : `${page * pageSize + 1}–${Math.min((page + 1) * pageSize, tasks.length)} of ${tasks.length} tasks`}
            </p>
            {pageCount > 1 && (
              <nav
                aria-label="Task pagination"
                className="flex items-center gap-3"
              >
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
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        Dusker-authored samples, not official benchmark suite members. Public
        samples remain subject to the repository’s license.
      </p>
      <Link href="/company/contact" className={linkClass}>
        Request this dataset <span aria-hidden="true">↗</span>
      </Link>
    </div>
  );
}
