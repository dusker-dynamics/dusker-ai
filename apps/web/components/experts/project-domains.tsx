const domains = [
  ["AI evaluation", "Compare two model responses and explain which one answers the question more accurately."],
  ["Language", "Review a translation for meaning, tone, and the expressions a native speaker would use."],
  ["Engineering", "Read model-generated code, check its logic, and identify cases the tests miss."],
  ["Multimodal data", "Compare an image or video with its description and flag details the model overlooked."],
  ["AI safety", "Assess whether a model response handles sensitive requests appropriately."],
] as const;

export function ProjectDomains() {
  return (
    <section id="opportunities" aria-labelledby="domains-heading" className="grid scroll-mt-24 gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
      <div className="flex max-w-sm flex-col items-start gap-3">
        <h2 id="domains-heading" className="text-3xl font-medium tracking-tight sm:text-4xl">
          Where your skills fit
        </h2>
        <p className="text-base leading-7 text-muted-foreground">
          These examples show the kinds of decisions experts make. Available projects and their requirements are listed in the expert portal.
        </p>
      </div>
      <dl className="divide-y divide-border border-y border-border">
        {domains.map(([domain, example]) => (
          <div key={domain} className="grid gap-2 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
            <dt className="text-lg font-medium leading-7 tracking-tight">{domain}</dt>
            <dd className="max-w-prose text-base leading-7 text-muted-foreground">{example}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
