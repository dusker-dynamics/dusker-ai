import { observedPassRate } from "@/lib/benchmark-results";
import styles from "./benchmarks.module.css";

export function PassRateBar({
  model,
  passes,
  attempts,
  blue,
}: {
  model: string;
  passes: number;
  attempts: number;
  blue: boolean;
}) {
  const rate = observedPassRate(passes, attempts);
  return (
    <div>
      <div className={styles.rowLabel}>
        <span>{model}</span>
        <strong>{rate}</strong>
      </div>
      <div aria-hidden="true" className={`${styles.rail} ${styles.gridScale}`}>
        <div
          className={`${styles.fill} ${blue ? styles.blue : styles.coral}`}
          style={{ width: rate }}
        />
      </div>
      <small className={styles.sampleCount}>
        {passes} of {attempts} scored attempts passed
      </small>
    </div>
  );
}
