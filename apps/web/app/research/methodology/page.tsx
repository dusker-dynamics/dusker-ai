import Link from "next/link";
import {
  benchmarkResults,
  benchmarkRevision,
  benchmarkSource,
  observedPassRate,
} from "@/lib/benchmark-results";
import { createPageMetadata } from "@/lib/seo";
import styles from "@/components/datasets/datasets.module.css";

export const metadata = createPageMetadata({
  path: "/research/methodology",
  title: "Evaluation methodology",
  description:
    "Task counts, model attempts, grading protocols, and limitations behind Dusker AI's public benchmark sample results.",
});

const headingClass =
  "text-[28px] font-medium leading-tight tracking-[-0.035em] sm:text-[32px]";
const sourceClass =
  "inline-flex min-h-11 items-center rounded-control text-sm text-primary-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export default function MethodologyPage() {
  return (
    <div className={`${styles.page} bg-background text-foreground`}>
      <div className="mx-auto w-full max-w-[1120px] px-5 pb-16 sm:px-8 sm:pb-24 lg:px-10">
        <header className="py-16 sm:py-20">
          <Link href="/benchmarks" className={sourceClass}>
            ← Benchmarks
          </Link>
          <p className="mt-8 font-mono text-xs text-muted-foreground">
            Public sample evaluation / Methodology
          </p>
          <h1 className="mt-5 max-w-3xl text-balance text-[42px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">
            The evidence behind the numbers.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground">
            The results on Benchmarks, Home, and Solutions come from recorded
            model attempts in the public sample repository. They describe those
            tasks and settings only—not a training improvement, an official
            benchmark leaderboard score, or a like-for-like model ranking.
          </p>
          <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-border py-6">
            {[
              { value: "9", label: "Distinct task samples" },
              { value: "4", label: "Model configurations" },
              { value: "56", label: "Scored attempts" },
            ].map((item) => (
              <div key={item.label} className="flex flex-col">
                <dt className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm">
                  {item.label}
                </dt>
                <dd className="-order-1 mt-2 text-3xl font-medium tabular-nums">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs leading-6 text-muted-foreground">
            57 attempts recorded; one API-quota-limited attempt is unscored.
            Controls and clean regrades are not counted as additional model
            attempts. The terminal-bench-v2 folder is excluded.
          </p>
        </header>

        <section
          aria-labelledby="scope-heading"
          className="border-t border-border py-10 sm:py-12"
        >
          <h2 id="scope-heading" className={headingClass}>
            What is—and isn’t—held out.
          </h2>
          <div className="mt-5 grid gap-5 text-sm leading-7 text-muted-foreground sm:grid-cols-2">
            <p>
              The SWE and Terminal samples each include four selected tasks from
              a larger ten-task collection. Terminal Bench v4 adds one Raft
              repair task. These are authored, selected samples, not a random
              draw from a benchmark population.
            </p>
            <p>
              SWE verification applies hidden tests in an isolated verifier, and
              Terminal tasks withhold tests and reference solutions from the
              agent during evaluation. Hidden verifier tests are not a
              documented train/test split. No training dataset, task-level
              held-out split, or contamination audit is reported in these sample
              results.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="results-heading"
          className="border-t border-border py-10 sm:py-12"
        >
          <h2 id="results-heading" className={headingClass}>
            Results, with their denominators.
          </h2>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-muted-foreground">
            A run or attempt below means one agent attempt on one task—not an
            independent rerun of the whole suite. A pass requires the task’s
            complete acceptance criteria. The observed pass rate is passes ÷
            scored attempts; it is not pass@4. We do not pool scores across
            models or task families.
          </p>
          <div className="mt-8 space-y-6">
            {benchmarkResults.map((result) => (
              <article
                key={result.id}
                id={result.id}
                className="scroll-mt-24 rounded-panel border border-border bg-background p-5 sm:p-7"
              >
                <p className="font-mono text-xs text-muted-foreground">
                  {result.suite}
                </p>
                <div className="mt-3 flex flex-wrap items-baseline justify-between gap-4">
                  <h3 className="text-xl font-medium tracking-tight">
                    {result.model}
                  </h3>
                  <p className="font-mono text-sm tabular-nums">
                    {result.passes}/{result.attempts} passed ·{" "}
                    {observedPassRate(result.passes, result.attempts)} observed
                  </p>
                </div>
                <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">
                  {result.protocol}
                </p>
                <div
                  className="mt-5 overflow-x-auto rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                  tabIndex={0}
                  role="region"
                  aria-label={`${result.model} per-task results`}
                >
                  <table className="w-full min-w-[420px] text-left text-sm">
                    <caption className="sr-only">
                      {result.suite}: {result.model} scored task attempts
                    </caption>
                    <thead className="border-y border-border font-mono text-xs text-muted-foreground">
                      <tr>
                        <th scope="col" className="py-3 pr-4 font-normal">
                          Task / evidence
                        </th>
                        <th scope="col" className="px-3 py-3 font-normal">
                          Passed / scored
                        </th>
                        <th scope="col" className="py-3 pl-3 font-normal">
                          Observed rate
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.tasks.map((task) => (
                        <tr key={task.name} className="border-b border-border">
                          <th scope="row" className="py-2 pr-4 font-normal">
                            <a
                              href={`${benchmarkSource}/${task.sourcePath}`}
                              className={sourceClass}
                            >
                              {task.name}
                            </a>
                          </th>
                          <td className="px-3 py-4 tabular-nums">
                            {task.passes}/{task.attempts}
                          </td>
                          <td className="py-4 pl-3 tabular-nums">
                            {observedPassRate(task.passes, task.attempts)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <a
                  href={`${benchmarkSource}/${result.sourcePath}/README.md`}
                  className={`${sourceClass} mt-3`}
                >
                  Source protocol &amp; recorded results ↗
                </a>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="grading-heading"
          className="border-t border-border py-10 sm:py-12"
        >
          <h2 id="grading-heading" className={headingClass}>
            How the tasks are graded.
          </h2>
          <ul className="mt-5 max-w-3xl list-disc space-y-4 pl-5 text-sm leading-7 text-muted-foreground">
            <li>
              <strong className="font-medium text-foreground">
                SWE-bench-style:
              </strong>{" "}
              fixed repository baselines, exported candidate source, trusted
              rebuilds, hidden fail-to-pass and pass-to-pass tests, and
              exact-inventory grading. Each trial was clean-regraded; the source
              reports matching outcomes for all 17 regrades and expected rewards
              for all 16 current-lineage controls.
            </li>
            <li>
              <strong className="font-medium text-foreground">
                Terminal Bench v2:
              </strong>{" "}
              task-specific Docker environments and binary verifier rewards. All
              tests must pass. The four sampled tasks contain 88, 92, 23, and 33
              tests respectively. The GPT-5.5 dashboard quota error is excluded
              even though a verifier reward file exists.
            </li>
            <li>
              <strong className="font-medium text-foreground">
                Terminal Bench v4:
              </strong>{" "}
              the recorded release 3.1.0 run has 109 verifier cases and five
              passing attempts out of eight. The source reports pass@2 ≈ 0.89
              and pass@4 = 1.00; neither means every attempt passed. The bundled
              task package is earlier than the evaluated release, so running
              that package alone is not an exact reproduction of the recorded
              run.
            </li>
          </ul>
        </section>

        <section
          aria-labelledby="limits-heading"
          className="border-t border-border py-10 sm:py-12"
        >
          <h2 id="limits-heading" className={headingClass}>
            Variance and limitations.
          </h2>
          <div className="mt-5 max-w-3xl space-y-5 text-sm leading-7 text-muted-foreground">
            <p>
              Per-task outcomes are shown above so variation is visible rather
              than hidden in an average. The sample records do not report
              repeated independent suite evaluations, a suite-level standard
              deviation, or confidence intervals. We do not invent those values
              or claim statistical significance from these small samples.
            </p>
            <p>
              SWE includes an extra one-trial pilot on Alien Signals. Terminal
              models use different agent harnesses, reasoning-effort settings,
              and timeouts; Opus records include top-up jobs. Full-ten-task
              Terminal summaries exist in the repository, but their counts are
              not mixed into the four-task sample figures shown here.
            </p>
            <p>
              All figures describe historical recorded evaluations. No new model
              evaluation was run for this website update. These records do not
              substantiate the previously displayed AutomationBench, τ³ Retail,
              or Toolathlon reinforcement-learning uplift claims; those claims
              have been removed from Home and Solutions.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="sources-heading"
          className="border-t border-border pt-10 sm:pt-12"
        >
          <h2 id="sources-heading" className={headingClass}>
            Inspect the source snapshot.
          </h2>
          <p className="mt-5 text-sm leading-7 text-muted-foreground">
            Links on this page are pinned to repository revision{" "}
            <code className="break-all font-mono text-xs">
              {benchmarkRevision}
            </code>
            , not a moving branch.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
            <a href={benchmarkSource} className={sourceClass}>
              Public sample repository ↗
            </a>
            <a
              href={`${benchmarkSource}/swe-bench/docs/evaluation.md`}
              className={sourceClass}
            >
              SWE evaluation guide ↗
            </a>
            <a
              href={`${benchmarkSource}/Terminal-Bench/evaluation-records`}
              className={sourceClass}
            >
              Terminal run-level records ↗
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
