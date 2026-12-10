import {
  benchmarkSource,
  benchmarkSuites,
  getSuiteResults,
  observedPassRate,
} from "@/lib/benchmark-results";
import s from "./run-ledger.module.css";

export function RunLedger() {
  return (
    <div className={s.ledger}>
      <div className={s.legend}>
        <strong>Recorded runs</strong>
        <span>Passed</span>
        <span>Did not pass</span>
      </div>
      {benchmarkSuites.flatMap((suite) =>
        getSuiteResults(suite.id).map((run) => (
          <details className={s.entry} key={run.id}>
            <summary>
              <div>
                <small>{suite.name}</small>
                <strong>{run.model}</strong>
              </div>
              <div className={s.measure}>
                <div className={s.squares} aria-hidden="true">
                  {Array.from({ length: run.attempts }, (_, i) => (
                    <i key={i} data-pass={i < run.passes} />
                  ))}
                </div>
                <small>
                  {run.passes} of {run.attempts} scored attempts passed
                </small>
              </div>
              <b>{observedPassRate(run.passes, run.attempts)}</b>
              <span className={s.toggle} aria-hidden="true" />
            </summary>
            <div className={s.protocol}>
              <strong>Run settings</strong>
              <p>{run.protocol}</p>
              {run.unscored > 0 && (
                <p>
                  Excluded from the pass rate: {run.unscored} unscored attempt.
                </p>
              )}
              <a
                href={`${benchmarkSource}/${run.sourcePath}`}
                target="_blank"
                rel="noreferrer"
              >
                Inspect source records ↗
              </a>
            </div>
          </details>
        )),
      )}
    </div>
  );
}
