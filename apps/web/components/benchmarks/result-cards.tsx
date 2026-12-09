import {
  benchmarkSuites,
  getSuiteResults,
  observedPassRate,
} from "@/lib/benchmark-results";
import styles from "./benchmarks.module.css";
import { PassRateBar } from "./pass-rate-bar";

export function ResultCards({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`${styles.overview} ${dark ? styles.dark : ""}`}>
      {benchmarkSuites.map((suite) => (
        <article
          key={suite.id}
          className={styles.card}
          aria-label={`${suite.name} observed pass rates`}
        >
          <div className={styles.cardHeading}>
            <p className={styles.eyebrow}>{suite.category}</p>
            <h3>{suite.name}</h3>
          </div>
          <div className={styles.overallBars}>
            {getSuiteResults(suite.id).map((result) => {
              const rate = observedPassRate(result.passes, result.attempts);
              return (
                <div
                  key={result.id}
                  className={styles.overallRow}
                  data-benchmark-rate={rate}
                >
                  <PassRateBar {...result} blue={result.id.includes("gpt")} />
                </div>
              );
            })}
          </div>
          <div className={styles.axis} aria-hidden="true">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
          <p className={styles.cardFootnote}>
            Observed pass rate · selected samples
          </p>
        </article>
      ))}
    </div>
  );
}
