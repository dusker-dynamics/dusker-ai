import {
  DollarSignIcon,
  FileEditIcon,
  FileSearchIcon,
  UserCheck01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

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
    <section className="border-b border-border py-12 sm:py-16">
      <p className="text-sm font-medium text-muted-foreground">How it works</p>
      <h2 className="mt-3 text-[32px] font-medium leading-tight tracking-[-0.035em] sm:text-4xl">
        Four simple steps.
      </h2>

      <ol className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title} className="border-t border-border pt-5">
            <div className="flex items-center justify-between">
              <span className="grid size-12 place-items-center rounded-panel bg-primary-soft text-primary-ink">
                <HugeiconsIcon
                  icon={step.icon}
                  size={24}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </span>
              <span className="font-mono text-xs text-muted-foreground" aria-hidden="true">
                0{index + 1}
              </span>
            </div>
            <h3 className="mt-5 text-xl font-medium tracking-[-0.02em]">
              {step.title}
            </h3>
            <p className="mt-2 max-w-[30ch] text-base leading-6 text-muted-foreground">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
