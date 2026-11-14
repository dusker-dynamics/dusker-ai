import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

const EXPERTS_PORTAL_URL = "https://experts.dusker.ai";

const opportunities = [
  {
    name: "AI Response Evaluator",
    category: "AI Evaluation",
    skills: ["LLM evaluation", "Reasoning", "English"],
    pay: "$18–25/hr",
  },
  {
    name: "Multilingual Data Specialist",
    category: "Language",
    skills: ["Localization", "Research", "Hindi + English"],
    pay: "$16–22/hr",
  },
  {
    name: "Senior Python Code Reviewer",
    category: "Engineering",
    skills: ["Python", "Code review", "Testing"],
    pay: "$30–45/hr",
  },
  {
    name: "STEM Reasoning Expert",
    category: "AI Evaluation",
    skills: ["Mathematics", "Physics", "Reasoning"],
    pay: "$25–40/hr",
  },
  {
    name: "Image & Video Quality Rater",
    category: "Multimodal",
    skills: ["Visual quality", "Annotation", "Media"],
    pay: "$15–20/hr",
  },
  {
    name: "AI Safety Red Team Specialist",
    category: "Safety",
    skills: ["Red teaming", "AI safety", "Risk analysis"],
    pay: "$35–50/hr",
  },
] as const;

export function OpportunitiesBoard() {
  return (
    <section
      id="opportunities"
      className="scroll-mt-24 border-b border-border py-12 sm:py-16"
    >
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Open opportunities
          </p>
          <h2 className="mt-3 text-[32px] font-medium leading-tight tracking-[-0.035em] sm:text-4xl">
            Find your next project.
          </h2>
        </div>
        <a
          href={EXPERTS_PORTAL_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 w-fit items-center gap-2 rounded-control border border-border-strong px-4 py-2.5 text-sm font-medium transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          View all
          <HugeiconsIcon
            icon={ArrowUpRight01Icon}
            size={16}
            aria-hidden="true"
          />
        </a>
      </div>

      <p className="sr-only" aria-live="polite">
        Showing all {opportunities.length} opportunities
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {opportunities.map((opportunity) => (
          <article
            key={opportunity.name}
            className="flex flex-col rounded-panel border border-border bg-surface-raised p-6 lg:p-7"
          >
            <span className="text-xs font-medium text-muted-foreground">
              {opportunity.category}
            </span>

            <h3 className="mt-3 text-xl font-medium leading-7 tracking-[-0.02em]">
              {opportunity.name}
            </h3>

            <ul
              className="mt-4 flex flex-wrap gap-2 pb-5"
              aria-label="Required skills"
            >
              {opportunity.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-control bg-surface px-2.5 py-1 text-xs leading-5 text-muted-foreground"
                >
                  {skill}
                </li>
              ))}
            </ul>

            <div className="mt-auto flex items-end justify-between gap-4 border-t border-border pt-4">
              <div>
                <p className="text-xs text-muted-foreground">
                  Estimated pay
                </p>
                <p className="mt-1 text-base font-medium">{opportunity.pay}</p>
              </div>
              <a
                href={EXPERTS_PORTAL_URL}
                target="_blank"
                rel="noreferrer"
                aria-label={`Apply for ${opportunity.name}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-control bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Apply
                <HugeiconsIcon
                  icon={ArrowUpRight01Icon}
                  size={16}
                  aria-hidden="true"
                />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
