import {
  benchmarkSuites,
  getSuiteResults,
  observedPassRate,
} from "@/lib/benchmark-results";
import styles from "./benchmarks.module.css";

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
                  <div className={styles.rowLabel}>
                    <span>{result.model}</span>
                    <strong>{rate}</strong>
                  </div>
                  <div className={styles.rail} aria-hidden="true">
                    <div
                      className={`${styles.fill} ${result.id.includes("gpt") ? styles.blue : styles.coral}`}
                      style={{ width: rate }}
                    />
                  </div>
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
