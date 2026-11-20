import {
  DollarSignIcon,
  FileEditIcon,
  FileSearchIcon,
  UserCheck01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import catalogStyles from "@/components/datasets/datasets.module.css";

const steps = [
  {
    title: "Apply",
    description: "Choose a project that matches your experience.",
    icon: FileEditIcon,
  },
  {
    title: "Review",
    description: "We review your profile against project requirements.",
    icon: FileSearchIcon,
  },
  {
    title: "Onboard",
    description: "Complete verification and project-specific guidance.",
    icon: UserCheck01Icon,
  },
  {
    title: "Earn",
    description: "Complete approved work and get paid for your expertise.",
    icon: DollarSignIcon,
  },
] as const;

export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-heading" className="pb-16 sm:pb-24">
      <p className="font-mono text-xs text-muted-foreground">How it works</p>
      <h2
        id="how-it-works-heading"
        className="mt-3 text-[30px] font-medium leading-tight tracking-[-0.035em] sm:text-[32px]"
      >
        Four simple steps.
      </h2>

      <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className={`${catalogStyles.comingSoonCard} flex flex-col overflow-hidden rounded-panel border border-dashed border-border-strong bg-surface/40 p-6`}
          >
            <div className="flex items-center justify-between">
              <span className="text-primary-ink">
                <HugeiconsIcon
                  icon={step.icon}
                  size={24}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </span>
              <span
                className="font-mono text-xs text-muted-foreground"
                aria-hidden="true"
              >
                0{index + 1}
              </span>
            </div>
            <h3 className="mt-6 text-xl font-medium leading-snug tracking-[-0.02em]">
              {step.title}
            </h3>
            <p className="mt-2 max-w-[30ch] text-[15px] leading-6 text-muted-foreground">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
