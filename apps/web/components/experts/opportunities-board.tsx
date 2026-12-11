"use client";

import { useState } from "react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { expertsPortalUrl } from "@/config/experts";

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
  const [category, setCategory] = useState("All opportunities");
  const categories = [
    "All opportunities",
    ...new Set(opportunities.map((opportunity) => opportunity.category)),
  ];
  const visible =
    category === "All opportunities"
      ? opportunities
      : opportunities.filter(
          (opportunity) => opportunity.category === category,
        );

  return (
    <section
      id="opportunities"
      aria-labelledby="opportunities-heading"
      className="scroll-mt-24 pb-16 pt-4 sm:pb-24"
    >
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 font-mono text-xs text-muted-foreground">01 / PROJECT DIRECTORY</p>
          <h2
            id="opportunities-heading"
            className="text-[30px] font-medium tracking-[-0.035em] sm:text-[32px]"
          >
            Find your next project.
          </h2>
          <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
            Explore paid opportunities that match your skills and experience.
          </p>
        </div>
        <a
          href={expertsPortalUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 w-fit items-center gap-2 rounded-control font-mono text-xs text-primary-ink hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          View all
          <HugeiconsIcon
            icon={ArrowUpRight01Icon}
            size={16}
            aria-hidden="true"
          />
        </a>
      </div>

      <div
        role="group"
        aria-label="Filter opportunities by domain"
        className="mt-8 flex flex-wrap gap-x-6 gap-y-1 border-b border-border sm:mt-10"
      >
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={category === item}
            aria-controls="opportunity-results"
            onClick={() => setCategory(item)}
            className={`-mb-px min-h-11 cursor-pointer border-b-2 px-0.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none ${category === item ? "border-foreground font-medium text-foreground" : "border-transparent text-muted-foreground hover:border-border-strong hover:text-foreground"}`}
          >
            {item}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        {visible.length} opportunities in {category}
      </p>

      <ul id="opportunity-results" className="mt-4 divide-y divide-border border-y border-border sm:border-x sm:bg-[#fdfdfb]">
        {visible.map((opportunity) => (
          <li
            key={opportunity.name}
            className="grid items-center gap-1 py-3 sm:px-5 lg:grid-cols-[8rem_minmax(0,1fr)_13rem] lg:gap-x-6"
          >
            <span className="font-mono text-xs text-primary-ink">
              {opportunity.category}
            </span>

            <h3 className="text-lg font-medium leading-snug tracking-[-0.025em] sm:text-xl">
              {opportunity.name}
            </h3>

            <ul
              className="flex flex-wrap items-center gap-x-2 text-sm leading-5 text-muted-foreground lg:col-start-2 lg:row-start-2"
              aria-label="Required skills"
            >
              {opportunity.skills.map((skill, index) => (
                <li key={skill} className="inline-flex items-center gap-2">
                  {index > 0 && (
                    <span aria-hidden="true" className="text-border-strong">
                      ·
                    </span>
                  )}
                  {skill}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-4 lg:col-start-3 lg:row-span-2 lg:row-start-1">
              <div className="flex flex-wrap items-baseline gap-x-2 lg:block">
                <p className="font-mono text-xs text-muted-foreground">
                  Estimated pay
                </p>
                <p className="text-base font-medium">{opportunity.pay}</p>
              </div>
              <a
                href={expertsPortalUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`Apply for ${opportunity.name}`}
                className="group inline-flex min-h-11 items-center gap-2 rounded-control border border-border-strong bg-background/80 px-3 font-mono text-xs font-medium text-primary-ink transition-colors duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:border-primary focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none"
              >
                Apply
                <HugeiconsIcon
                  icon={ArrowUpRight01Icon}
                  size={16}
                  className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
