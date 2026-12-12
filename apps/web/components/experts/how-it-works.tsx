const steps = [
  ["Apply", "Choose a project that fits your skills and submit your application in the expert portal."],
  ["Review", "The team reviews your experience against the project requirements."],
  ["Onboard", "If selected, complete verification and review the project guidelines."],
  ["Earn", "Complete the work and receive payment under the agreed project terms."],
] as const;

export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="flex flex-col gap-8">
      <h2 id="how-heading" className="text-3xl font-medium tracking-tight sm:text-4xl">
        From application to payment
      </h2>
      <ol className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(([title, description], index) => (
          <li key={title} className="flex flex-col gap-2 border-t border-border pt-4">
            <h3 className="flex items-baseline gap-3 text-xl font-medium tracking-tight">
              <span aria-hidden="true" className="font-mono text-xs text-primary-ink tabular-nums">0{index + 1}</span>
              {title}
            </h3>
            <p className="max-w-prose text-base leading-7 text-muted-foreground">{description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
