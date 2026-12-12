"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { DuskerBrand } from "@/components/ui/brand";
import { withReturnPath } from "@/lib/navigation";
import { ThemeSelect } from "@repo/ui/theme-select";

const steps = [
  { path: "/onboarding/profile", label: "Profile" },
  { path: "/onboarding/phone", label: "Phone" },
  { path: "/onboarding/work-authorization", label: "Work authorization" },
];

export function OnboardingNavigation({ completed, reached }: { completed: boolean; reached: number }) {
  const pathname = usePathname();
  const next = useSearchParams().get("next");
  const current = Math.max(0, steps.findIndex((step) => step.path === pathname));
  const back = completed ? "/home" : current > 0 ? withReturnPath(steps[current - 1]!.path, next) : "/";
  return <>
    <header className="grid h-(--platform-header-height) shrink-0 grid-cols-[auto_1fr_auto] items-center gap-2 border-b border-border px-4 sm:px-8">
      <Link href={back} aria-label={current ? "Previous step" : "Browse opportunities"} className="inline-flex size-11 items-center justify-center rounded-control text-muted-foreground hover:bg-surface-hover"><HugeiconsIcon icon={ArrowLeft01Icon} size={20} aria-hidden="true" /></Link>
      <Link href="/" aria-label="Dusker AI home" className="inline-flex justify-self-start"><DuskerBrand /></Link>
      <div className="flex items-center gap-4">
        <span className="hidden text-sm text-muted-foreground sm:inline">{completed ? "Account verification" : `Step ${current + 1} of 3`}</span>
        <ThemeSelect />
      </div>
    </header>
    {!completed ? <nav aria-label="Profile setup progress" className="mx-auto mt-8 w-full max-w-2xl px-4 sm:px-8">
      <ol className="grid grid-cols-3 gap-3">
        {steps.map((step, index) => <li key={step.path}>
          <div className={`mb-2 h-1.5 rounded-full ${index <= current ? "platform-step-complete" : "bg-muted"}`} aria-hidden="true" />
          {index + 1 <= reached ? <Link href={withReturnPath(step.path, next)} aria-current={index === current ? "step" : undefined} className="inline-flex min-h-11 items-center gap-1 text-xs font-medium leading-5 hover:underline sm:text-sm">{index < current ? <HugeiconsIcon icon={Tick02Icon} size={14} aria-hidden="true" /> : null}{step.label}</Link> : <span className="inline-flex min-h-11 items-center text-xs leading-5 text-muted-foreground sm:text-sm">{step.label}</span>}
        </li>)}
      </ol>
    </nav> : null}
  </>;
}
