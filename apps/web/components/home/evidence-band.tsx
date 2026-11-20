import styles from "./home.module.css";

const proofs = [
  { label: "AutomationBench", from: "30.5%", to: "41.6%", delta: "+11.1" },
  { label: "τ³ Retail", from: "77.6%", to: "86.8%", delta: "+9.2" },
  { label: "Toolathlon", from: "41.7%", to: "46.0%", delta: "+4.3" },
] as const;

export function EvidenceBand() {
  return (
    <section
      aria-labelledby="proof-heading"
      className={`${styles.evidenceBand} my-4 overflow-hidden rounded-panel bg-foreground px-6 py-10 text-background sm:px-10 sm:py-12 lg:px-12`}
    >
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-16">
        <div>
          <p className="font-mono text-xs text-background/65">
            02 / Evidence over promises
          </p>
          <h2
            id="proof-heading"
            className="mt-4 max-w-lg text-balance text-[30px] font-medium leading-[1.15] tracking-[-0.035em] sm:text-[36px]"
          >
            Progress you can put a number on.
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-7 text-background/70">
          One epoch of reinforcement learning on Dusker enterprise data.
          Measured on held-out tasks.
        </p>
      </div>
      <dl className="mt-10 grid divide-y divide-background/20 border-y border-background/20 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {proofs.map((proof) => (
          <div
            key={proof.label}
            className="py-8 sm:px-6 sm:first:pl-0 sm:last:pr-0 lg:px-10"
          >
            <dt className="font-mono text-xs text-background/65">
              {proof.label}
            </dt>
            <dd className="mt-5">
              <p className="text-[56px] font-medium leading-none tracking-[-0.05em] tabular-nums lg:text-[68px]">
                {proof.delta}
                <span className="ml-1 font-mono text-sm font-normal tracking-normal text-background/60">
                  pp
                </span>
              </p>
              <p className="mt-3 text-sm text-background/65">
                pass@1 improvement
              </p>
              <div aria-hidden="true" className="mt-6 space-y-2">
                <div className="h-1 rounded-full bg-background/10">
                  <div
                    className={`${styles.baseline} h-full rounded-full`}
                    style={{ width: proof.from }}
                  />
                </div>
                <div className="h-1 rounded-full bg-background/10">
                  <div
                    className={`${styles.evidenceTrained} h-full rounded-full`}
                    style={{ width: proof.to }}
                  />
                </div>
              </div>
              <p className="mt-4 flex items-center gap-2 font-mono text-xs tabular-nums text-background/65">
                <span>
                  <span className="sr-only">Before training: </span>
                  {proof.from}
                </span>
                <span aria-label="to">→</span>
                <span className="text-background">
                  <span className="sr-only">After training: </span>
                  {proof.to}
                </span>
              </p>
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap justify-between gap-x-8 gap-y-3 text-xs leading-6 text-background/60">
        <p>
          Qwen3.5-27B · September 25–October 5, 2026 · Results depend on the
          workload.
        </p>
        <p className="flex items-center gap-4" aria-hidden="true">
          <span className="inline-flex items-center gap-2">
            <span className={`${styles.baseline} h-1 w-4 rounded-full`} />
            Before
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className={`${styles.evidenceTrained} h-1 w-4 rounded-full`}
            />
            After
          </span>
        </p>
      </div>
    </section>
  );
}
