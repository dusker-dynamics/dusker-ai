const steps = [
  {
    index: "01",
    name: "Assess",
    description:
      "Define success and identify risks.",
  },
  {
    index: "02",
    name: "Benchmark",
    description:
      "Establish a repeatable baseline.",
  },
  {
    index: "03",
    name: "Tune",
    description:
      "Improve the behaviors that matter.",
  },
  {
    index: "04",
    name: "Monitor",
    description:
      "Catch regressions after deployment.",
  },
] as const;

export function EngagementSteps() {
  return (
    <section
      aria-labelledby="engagement-heading"
      className="border-t border-border py-16 sm:py-20"
    >
      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase leading-5 tracking-[0.1em] text-muted-foreground">
          How an engagement runs
        </p>
        <h2
          id="engagement-heading"
          className="mt-5 text-balance text-[1.875rem] font-normal leading-[1.15] tracking-[-0.035em] text-foreground sm:text-4xl"
        >
          One continuous improvement loop.
        </h2>
      </div>

      <ol className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <li key={step.index} className="min-w-0 border-t border-border pt-6">
            <p className="font-mono text-xs tabular-nums text-primary-ink">
              {step.index}
            </p>
            <h3 className="mt-5 text-xl font-medium tracking-[-0.02em] text-foreground">
              {step.name}
            </h3>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
