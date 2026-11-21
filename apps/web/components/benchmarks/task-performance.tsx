"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import {
  benchmarkSource,
  benchmarkSuites,
  getSuiteResults,
  observedPassRate,
} from "@/lib/benchmark-results";
import styles from "./benchmarks.module.css";

export function TaskPerformance() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const suite = benchmarkSuites[active]!;
  const results = getSuiteResults(suite.id);

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % benchmarkSuites.length;
    else if (event.key === "ArrowLeft")
      next = (index - 1 + benchmarkSuites.length) % benchmarkSuites.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = benchmarkSuites.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="mt-8">
      <div
        className={styles.tabs}
        role="tablist"
        aria-label="Benchmark task results"
      >
        {benchmarkSuites.map((item, index) => (
          <button
            key={item.id}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-controls="benchmark-task-panel"
            aria-selected={index === active}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={styles.tab}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div
        id="benchmark-task-panel"
        role="tabpanel"
        aria-labelledby={`tab-${suite.id}`}
        className={styles.detail}
        tabIndex={0}
      >
        <div className={styles.detailHeader}>
          <div>
            <p className={styles.eyebrow}>{suite.category}</p>
            <h3>{suite.name}</h3>
            <div className={styles.legend} aria-label="Model legend">
              {results.map((result) => (
                <span key={result.id}>
                  <i
                    aria-hidden="true"
                    className={`${styles.swatch} ${result.id.includes("gpt") ? styles.blue : styles.coral}`}
                  />
                  {result.model}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm leading-7 text-muted-foreground">
              {suite.description}
            </p>
            <p className="mt-3 font-mono text-xs leading-6 text-muted-foreground">
              Observed pass rate · higher means more passing attempts
            </p>
          </div>
        </div>
        <div className={styles.taskRows}>
          {results[0]!.tasks.map((task) => (
            <div key={task.name} className={styles.task}>
              <p className={styles.taskName}>{task.name}</p>
              <div className={styles.taskBars}>
                {results.map((result) => {
                  const outcome = result.tasks.find(
                    (item) => item.sourcePath === task.sourcePath,
                  )!;
                  const rate = observedPassRate(
                    outcome.passes,
                    outcome.attempts,
                  );
                  return (
                    <div key={result.id} data-task-rate={rate}>
                      <div className={styles.rowLabel}>
                        <span>{result.model}</span>
                        <strong>{rate}</strong>
                      </div>
                      <div
                        className={`${styles.rail} ${styles.gridScale}`}
                        aria-hidden="true"
                      >
                        <div
                          className={`${styles.fill} ${result.id.includes("gpt") ? styles.blue : styles.coral}`}
                          style={{ width: rate }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          <div className={styles.taskAxis} aria-hidden="true">
            <div className={styles.axis}>
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-border bg-surface-raised px-6 py-4 sm:px-8">
          <p className="max-w-2xl text-xs leading-6 text-muted-foreground">
            {suite.note}
          </p>
          <a
            href={`${benchmarkSource}/${suite.sourcePath}`}
            className="inline-flex min-h-11 items-center rounded-control font-mono text-xs text-primary-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Inspect source results ↗
          </a>
        </div>
      </div>
    </div>
  );
}
