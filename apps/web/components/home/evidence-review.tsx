import { HugeiconsIcon } from "@hugeicons/react";
import { CodeIcon, Shield01Icon } from "@hugeicons/core-free-icons";
import s from "./evidence-review.module.css";

export function EvidenceReview({ source }: { source: string }) {
  return (
    <div className={s.scene}>
      <div className={s.inputs}>
        <div className={s.node}>
          <HugeiconsIcon icon={CodeIcon} size={22} />
          <div>
            <small>Task · SQLGlot</small>
            <strong>Implement window functions</strong>
          </div>
        </div>
        <div className={s.node}>
          <HugeiconsIcon icon={Shield01Icon} size={22} />
          <div>
            <small>Hidden verifier</small>
            <strong>Check each row after a join</strong>
          </div>
        </div>
      </div>
      <div className={s.wire} aria-hidden="true" />
      <article className={s.report}>
        <small>Verifier report · Trial 04</small>
        <h3>One row lost its identity.</h3>
        <p>
          The patch passed 103 of 104 window tests. Losing a row’s identity
          after a join cost this attempt its reward.
        </p>
        <dl>
          <dt>Trial reward</dt>
          <dd>0.0</dd>
        </dl>
        <a href={`${source}/jobs/trial-runs`} target="_blank" rel="noreferrer">
          Inspect all four attempts ↗
        </a>
      </article>
    </div>
  );
}
