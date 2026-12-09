import { useState } from "react";
import s from "./evidence-review.module.css";

export function EvidenceReview({ source }: { source: string }) {
  const [trial, setTrial] = useState(4);
  const failed = trial === 4;
  return <div className={s.desk}>
    <div className={s.toolbar}><span>Run inspector <i>/</i> SWE sample</span><div role="group" aria-label="Recorded trial">{[1,2,3,4].map(n => <button key={n} onClick={() => setTrial(n)} aria-label={`Inspect trial ${n}`} aria-pressed={n===trial}>0{n}</button>)}</div></div>
    <div className={s.scene}>
      <article className={s.sheet}><header><span className={s.icon} aria-hidden="true">❯_</span><div><h3>Checking the patch</h3><p>Hidden verifier · trial 0{trial}</p></div></header>
        <dl><div><dt>Repository baseline</dt><dd>0ebcabfc</dd></div><div><dt>Runtime</dt><dd>Python 3.12.11</dd></div><div><dt>Window execution</dt><dd>{failed ? '103' : '104'} / 104</dd></div><div><dt>Row identity after join</dt><dd data-fail={failed}>{failed ? '× Failed' : '✓ Passed'}</dd></div></dl>
      </article>
      <span className={s.wire} aria-hidden="true"><i key={trial}/></span>
      <article className={s.verdict} key={trial}><header><span className={s.kicker}>VERIFIER OUTPUT</span><code>trial / 0{trial}</code></header><h3>{failed ? 'One row lost its identity.' : 'Every row accounted for.'}</h3><p>{failed ? 'One missed case changes the verdict, even when the other 103 checks pass.' : 'All 104 new checks passed, including row identity across joined inputs.'}</p><div className={s.reward}><span>Trial reward</span><strong>{failed ? '0.0' : '1.0'}</strong></div></article>
    </div>
    <div className={s.foot}><span>SQLGlot · 3 of 4 recorded attempts passed</span><a href={`${source}/jobs/trial-runs`} target="_blank" rel="noreferrer">Inspect run records ↗</a></div>
  </div>;
}
