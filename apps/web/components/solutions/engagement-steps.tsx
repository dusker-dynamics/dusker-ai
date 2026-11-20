import styles from "./solutions.module.css";
import catalogStyles from "@/components/datasets/datasets.module.css";

const steps = [
  {
    index: "01",
    name: "Assess",
    description: "Define success and identify risks.",
    output: "Success criteria",
  },
  {
    index: "02",
    name: "Benchmark",
    description: "Establish a repeatable baseline.",
    output: "Baseline report",
  },
  {
    index: "03",
    name: "Tune",
    description: "Improve the behaviors that matter.",
    output: "Validated changes",
  },
  {
    index: "04",
    name: "Monitor",
    description: "Catch regressions after deployment.",
    output: "Release checks",
  },
] as const;

export function EngagementSteps() {
  return (
    <section
      aria-labelledby="engagement-heading"
      className="border-t border-border py-16 sm:py-24"
    >
      <div className="max-w-2xl">
        <p className="font-mono text-xs leading-5 text-muted-foreground">
          How an engagement runs
        </p>
        <h2
          id="engagement-heading"
          className="mt-4 text-balance text-[30px] font-medium leading-[1.15] tracking-[-0.035em] text-foreground sm:text-[32px]"
        >
          One continuous improvement loop.
        </h2>
      </div>

      <ol className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <li
            key={step.index}
            className={`${catalogStyles.comingSoonCard} flex min-w-0 flex-col overflow-hidden rounded-panel border border-dashed border-border-strong bg-background p-6`}
          >
            <p
              className={`${styles.stepNumber} font-mono text-xs tabular-nums`}
            >
              {step.index}
            </p>
            <h3 className="mt-5 text-xl font-medium tracking-[-0.02em] text-foreground">
              {step.name}
            </h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {step.description}
            </p>
            <p className="mt-6 border-t border-border pt-4 font-mono text-xs text-primary-ink">
              {step.output}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
