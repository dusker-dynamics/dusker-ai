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
      className="scroll-mt-24 border-b border-[#dedede] py-16 sm:py-24"
    >
      <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#686466]">
            Open opportunities
          </p>
          <h2 className="mt-5 text-4xl font-medium tracking-[-0.045em] sm:text-6xl">
            Find your next project.
          </h2>
        </div>
        <a
          href={EXPERTS_PORTAL_URL}
          target="_blank"
          rel="noreferrer"
          className="group relative inline-flex min-h-12 w-fit items-center gap-3 rounded-full border border-[#242124] bg-[#b8dcff] p-1.5 pl-5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#242124] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.55),3px_3px_0_#242124] transition-[background-color,box-shadow] duration-300 hover:bg-[#c6e5ff] hover:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.55),4px_4px_0_#242124] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span className="relative z-10 flex items-center gap-2.5 py-2.5">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#242124]/35 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-[#242124]" />
            </span>
            View all
          </span>
          <span className="relative z-10 grid size-8 place-items-center rounded-full bg-[#242124] text-white">
            <HugeiconsIcon
              icon={ArrowUpRight01Icon}
              size={14}
              aria-hidden="true"
            />
          </span>
        </a>
      </div>

      <p className="sr-only" aria-live="polite">
        Showing all {opportunities.length} opportunities
      </p>

      <div className="mt-12 grid gap-3 sm:mt-14 md:grid-cols-2 xl:grid-cols-3">
        {opportunities.map((opportunity) => (
          <article
            key={opportunity.name}
            className="group flex flex-col rounded-lg border border-[#dedede] bg-white p-5"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#746f71]">
              {opportunity.category}
            </span>

            <h3 className="mt-3 text-xl font-medium leading-tight tracking-[-0.03em] sm:text-2xl">
              {opportunity.name}
            </h3>

            <ul
              className="mt-4 flex flex-wrap gap-1.5 pb-5"
              aria-label="Required skills"
            >
              {opportunity.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full bg-[#f1f1ed] px-2.5 py-1 text-xs text-[#625d60]"
                >
                  {skill}
                </li>
              ))}
            </ul>

            <div className="mt-auto flex items-end justify-between gap-4 border-t border-[#dedede] pt-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#817b7e]">
                  Estimated pay
                </p>
                <p className="mt-1 text-base font-medium">{opportunity.pay}</p>
              </div>
              <a
                href={EXPERTS_PORTAL_URL}
                target="_blank"
                rel="noreferrer"
                aria-label={`Apply for ${opportunity.name}`}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[#242124] px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-white hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Apply
                <HugeiconsIcon
                  icon={ArrowUpRight01Icon}
                  size={13}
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
