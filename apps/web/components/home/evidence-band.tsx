import Link from "next/link";
import { ResultCards } from "@/components/benchmarks/result-cards";
import styles from "./home.module.css";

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
            Evaluation you can inspect.
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-7 text-background/70">
          Real task packages, recorded model attempts, and verifiable outcomes.
          These are public sample results, not training uplift.
        </p>
      </div>
      <ResultCards dark />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <p className="max-w-2xl text-xs leading-6 text-background/65">
          Small, selected samples with different models and run settings. Rates
          are not a like-for-like model ranking or a held-out training
          evaluation.
        </p>
        <Link
          href="/benchmarks"
          className="inline-flex min-h-11 items-center rounded-control font-mono text-xs underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
        >
          Explore benchmarks →
        </Link>
      </div>
    </section>
  );
}
