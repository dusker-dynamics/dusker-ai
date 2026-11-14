"use client";

import { useRef } from "react";
import {
  AiBrain01Icon,
  ArrowUpRight01Icon,
  CheckIcon,
  CheckmarkCircle02Icon,
  DollarSignIcon,
  File02Icon,
  FileEditIcon,
  FileSearchIcon,
  Folder01Icon,
  HourglassIcon,
  Invoice01Icon,
  Loading03Icon,
  MinusSignIcon,
  Search01Icon,
  Settings02Icon,
  ShieldCheckIcon,
  SparklesIcon,
  TaskDone01Icon,
  UserCheck01Icon,
  UserIdVerificationIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import ProgressiveBlur from "@/components/pixel-perfect/progressive-blur";

const steps = [
  {
    title: "Apply for an opportunity",
    description: "Choose a project that matches your experience.",
    icon: FileEditIcon,
    visual: "apply",
    meta: "5–10 min",
    tint: "border-[#d7e6f4] bg-[#eef6fd]",
    background:
      "radial-gradient(110% 130% at 100% 50%, #dceffd 0%, #f2f9ff 40%, #ffffff 74%)",
  },
  {
    title: "Wait for approval",
    description: "We review your profile against the project requirements.",
    icon: HourglassIcon,
    visual: "review",
    meta: "Profile review",
    tint: "border-[#eadfc9] bg-[#fbf4e6]",
    background:
      "radial-gradient(110% 130% at 100% 50%, #fbeecf 0%, #fdf7e9 40%, #ffffff 74%)",
  },
  {
    title: "Get onboarded",
    description: "Complete verification and project-specific guidance.",
    icon: UserCheck01Icon,
    visual: "onboard",
    meta: "Secure setup",
    tint: "border-[#dfe7d8] bg-[#f0f5eb]",
    background:
      "radial-gradient(110% 130% at 100% 50%, #e6f0d8 0%, #f5f9ee 40%, #ffffff 74%)",
  },
  {
    title: "Start earning",
    description: "Complete approved work and get paid for your expertise.",
    icon: DollarSignIcon,
    visual: "earn",
    meta: "Paid projects",
    tint: "border-[#dfe8d0] bg-[#f3f8e8]",
    background:
      "radial-gradient(110% 130% at 100% 50%, #dceffd 0%, #f2f9ff 40%, #ffffff 74%)",
  },
] as const;

const softMask = {
  maskImage: "linear-gradient(to bottom, #000 88%, transparent 100%)",
  WebkitMaskImage: "linear-gradient(to bottom, #000 88%, transparent 100%)",
};

function ApplyVisual({ reduced }: { reduced: boolean | null }) {
  return (
    <div className="relative flex h-full min-h-[240px] items-center justify-center px-4">
      <div className="relative w-full max-w-[232px]">
        <div
          className="overflow-hidden rounded-lg border border-[#dbe6ef] bg-white shadow-[0_18px_44px_rgb(70_110_140/0.13)]"
          style={softMask}
        >
          <div className="flex items-center justify-between border-b border-[#edf1f4] px-3 py-2.5">
            <span className="flex items-center gap-1.5 font-mono text-[7px] uppercase tracking-[0.12em] text-[#8b9aa5]">
              <HugeiconsIcon icon={Folder01Icon} size={8} aria-hidden="true" />
              Project
            </span>
            <span className="flex items-center gap-1 rounded-full bg-[#eef6fd] px-1.5 py-0.5 font-mono text-[6px] uppercase tracking-[0.08em] text-[#5680a1]">
              <HugeiconsIcon icon={SparklesIcon} size={7} aria-hidden="true" />
              AI Evaluation
            </span>
          </div>

          <div className="p-3">
            <div className="flex items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-md bg-[#b8dcff]/65 text-[#242124]">
                <HugeiconsIcon
                  icon={AiBrain01Icon}
                  size={16}
                  strokeWidth={1.4}
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium leading-tight">
                  AI Response Evaluator
                </p>
                <p className="mt-0.5 font-mono text-[6px] uppercase tracking-[0.1em] text-[#9aa5ad]">
                  Remote · Flexible
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1">
              {["LLM evaluation", "Reasoning", "English"].map(
                (skill, index) => (
                  <motion.span
                    key={skill}
                    className="rounded-full bg-[#f2f6f9] px-1.5 py-0.5 text-[6px] text-[#60717c]"
                    initial={reduced ? false : { opacity: 0, y: 4 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.15 + index * 0.1, duration: 0.35 }}
                  >
                    {skill}
                  </motion.span>
                ),
              )}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#edf1f4] pt-2.5">
              <span className="font-mono text-[7px] tracking-[0.04em] text-[#8b9aa5]">
                $18–25/hr
              </span>
              <span className="flex items-center gap-1 rounded bg-[#242124] px-2.5 py-1.5 font-mono text-[6px] uppercase tracking-[0.08em] text-white">
                Apply
                <HugeiconsIcon
                  icon={ArrowUpRight01Icon}
                  size={8}
                  aria-hidden="true"
                />
              </span>
            </div>
          </div>
        </div>

        <motion.div
          className="absolute -right-3 bottom-9 z-30 flex items-center gap-1.5 rounded-full border border-[#dbe6ef] bg-white px-2 py-1 shadow-[0_8px_22px_rgb(70_110_140/0.15)]"
          initial={reduced ? false : { opacity: 0, y: 6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.7, duration: 0.45 }}
        >
          <HugeiconsIcon
            icon={CheckIcon}
            size={8}
            className="text-[#4c6a37]"
            aria-hidden="true"
          />
          <span className="font-mono text-[6px] uppercase tracking-[0.08em] text-[#7d8a93]">
            Application saved
          </span>
        </motion.div>
      </div>
    </div>
  );
}

function ReviewVisual({ reduced }: { reduced: boolean | null }) {
  const rows = [
    { label: "Application received", status: "Complete", state: "done" },
    { label: "Profile review", status: "In progress", state: "active" },
    { label: "Project match", status: "Next", state: "next" },
  ];

  return (
    <div className="relative flex h-full min-h-[240px] items-center justify-center px-4">
      <div className="relative w-full max-w-[232px]">
        <div
          className="relative overflow-hidden rounded-lg border border-[#eadfc9] bg-white shadow-[0_18px_44px_rgb(120_90_40/0.11)]"
          style={softMask}
        >
          <div className="flex items-center justify-between border-b border-[#f1e9da] px-3 py-2.5">
            <span className="flex items-center gap-1.5 font-mono text-[7px] uppercase tracking-[0.12em] text-[#9a8a6e]">
              <HugeiconsIcon
                icon={FileSearchIcon}
                size={9}
                aria-hidden="true"
              />
              Application review
            </span>
            <span className="flex items-center gap-1 rounded-full bg-[#fbf4e6] px-1.5 py-0.5 font-mono text-[6px] uppercase tracking-[0.06em] text-[#8a6a2f]">
              <motion.span
                className="inline-flex"
                animate={reduced ? undefined : { opacity: [0.35, 1, 0.35] }}
                transition={{ duration: 1.8, repeat: Infinity }}
              >
                <HugeiconsIcon
                  icon={Loading03Icon}
                  size={7}
                  aria-hidden="true"
                />
              </motion.span>
              In review
            </span>
          </div>

          <div className="p-3">
            <div className="relative space-y-3">
              <span className="absolute bottom-2 left-[7px] top-2 w-px bg-[#f1e9da]" />
              {rows.map((row, index) => (
                <motion.div
                  key={row.label}
                  className="relative flex items-center gap-2"
                  initial={reduced ? false : { opacity: 0, x: -4 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 + index * 0.1, duration: 0.4 }}
                >
                  <span
                    className={`relative z-10 grid size-4 shrink-0 place-items-center rounded-full border ${
                      row.state === "done"
                        ? "border-[#d8e8c4] bg-[#eef6e2] text-[#4c6a37]"
                        : row.state === "active"
                          ? "border-[#eadfc9] bg-white"
                          : "border-[#ecece6] bg-white"
                    }`}
                  >
                    {row.state === "done" ? (
                      <HugeiconsIcon
                        icon={CheckIcon}
                        size={8}
                        aria-hidden="true"
                      />
                    ) : row.state === "active" ? (
                      <motion.span
                        className="inline-flex text-[#b07d22]"
                        animate={
                          reduced ? undefined : { opacity: [0.45, 1, 0.45] }
                        }
                        transition={{ duration: 1.6, repeat: Infinity }}
                      >
                        <HugeiconsIcon
                          icon={Search01Icon}
                          size={8}
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </motion.span>
                    ) : (
                      <HugeiconsIcon
                        icon={MinusSignIcon}
                        size={8}
                        strokeWidth={1.6}
                        className="text-[#b7b2a8]"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 text-[9px] text-[#5f5a5c]">
                    {row.label}
                  </span>
                  <span className="font-mono text-[6px] uppercase tracking-[0.06em] text-[#a09a90]">
                    {row.status}
                  </span>
                </motion.div>
              ))}
            </div>

            <div className="mt-4 h-1 overflow-hidden rounded-full bg-[#f3ead9]">
              <motion.span
                className="block h-full rounded-full bg-[#d8a342]"
                initial={reduced ? false : { width: 0 }}
                whileInView={{ width: "62%" }}
                viewport={{ once: true }}
                transition={{ delay: 0.4, duration: 0.8 }}
              />
            </div>
          </div>

          {!reduced ? (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-10 h-px bg-[linear-gradient(to_right,transparent,#d8a342,transparent)]"
              initial={{ y: 0, opacity: 0 }}
              animate={{ y: [0, 100, 0], opacity: [0, 0.55, 0] }}
              transition={{
                duration: 4.2,
                repeat: Infinity,
                ease: "easeInOut",
                repeatDelay: 0.8,
              }}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function OnboardVisual({ reduced }: { reduced: boolean | null }) {
  const rows = [
    {
      label: "Identity verified",
      done: true,
      icon: UserIdVerificationIcon,
    },
    { label: "Project briefing", done: true, icon: File02Icon },
    { label: "Workspace setup", done: false, icon: Settings02Icon },
  ];

  return (
    <div className="relative flex h-full min-h-[240px] items-center justify-center px-4">
      <div className="relative w-full max-w-[232px]">
        <div
          className="overflow-hidden rounded-lg border border-[#dfe7d8] bg-white shadow-[0_18px_44px_rgb(60_80_50/0.1)]"
          style={softMask}
        >
          <div className="flex items-center justify-between border-b border-[#edf0e9] px-3 py-2.5">
            <span className="flex items-center gap-1.5 font-mono text-[7px] uppercase tracking-[0.12em] text-[#7d8775]">
              <HugeiconsIcon
                icon={UserCheck01Icon}
                size={9}
                aria-hidden="true"
              />
              Onboarding
            </span>
            <span className="flex items-center gap-1 rounded-full bg-[#eef6e2] px-1.5 py-0.5 font-mono text-[6px] uppercase tracking-[0.06em] text-[#4c6a37]">
              <HugeiconsIcon
                icon={ShieldCheckIcon}
                size={8}
                aria-hidden="true"
              />
              Secure
            </span>
          </div>

          <div className="p-3">
            <div className="space-y-2.5">
              {rows.map((row, index) => (
                <motion.div
                  key={row.label}
                  className="flex items-center justify-between gap-2"
                  initial={reduced ? false : { opacity: 0, y: 4 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 + index * 0.1, duration: 0.4 }}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <motion.span
                      className={`grid size-4 shrink-0 place-items-center rounded-full border ${
                        row.done
                          ? "border-[#d8e8c4] bg-[#eef6e2] text-[#4c6a37]"
                          : "border-[#dfe7d8] bg-white text-[#8a8f85]"
                      }`}
                      initial={reduced ? false : { scale: 0.6 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        delay: 0.25 + index * 0.12,
                        type: "spring",
                        stiffness: 240,
                      }}
                    >
                      <HugeiconsIcon
                        icon={row.icon}
                        size={9}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </motion.span>
                    <span className="truncate text-[9px] text-[#5f5a5c]">
                      {row.label}
                    </span>
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[6px] uppercase tracking-[0.06em] text-[#a09a90]">
                    {row.done ? (
                      <HugeiconsIcon
                        icon={CheckIcon}
                        size={7}
                        aria-hidden="true"
                      />
                    ) : null}
                    {row.done ? "Done" : "Next"}
                  </span>
                </motion.div>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-2">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#edf0e9]">
                <motion.span
                  className="block h-full rounded-full bg-[#78a855]"
                  initial={reduced ? false : { width: 0 }}
                  whileInView={{ width: "72%" }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4, duration: 0.8 }}
                />
              </div>
              <span className="font-mono text-[6px] uppercase tracking-[0.08em] text-[#8a8f85]">
                Setup
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function EarnVisual({ reduced }: { reduced: boolean | null }) {
  const bars = [32, 48, 42, 64, 56, 78, 70];

  return (
    <div className="relative flex h-full min-h-[240px] items-center justify-center px-4">
      <div className="relative w-full max-w-[232px]">
        <div
          className="overflow-hidden rounded-lg border border-[#dfe8d0] bg-white shadow-[0_18px_44px_rgb(70_95_40/0.1)]"
          style={softMask}
        >
          <div className="flex items-center justify-between border-b border-[#edf0e9] px-3 py-2.5">
            <span className="flex items-center gap-1.5 font-mono text-[7px] uppercase tracking-[0.12em] text-[#7d8775]">
              <HugeiconsIcon icon={Invoice01Icon} size={9} aria-hidden="true" />
              Project payout
            </span>
            <span className="flex items-center gap-1 rounded-full bg-[#eef6e2] px-1.5 py-0.5 font-mono text-[6px] uppercase tracking-[0.06em] text-[#4c6a37]">
              <HugeiconsIcon
                icon={CheckmarkCircle02Icon}
                size={8}
                aria-hidden="true"
              />
              Paid
            </span>
          </div>

          <div className="p-3">
            <div className="flex items-end gap-1.5 pt-1">
              {bars.map((height, index) => (
                <motion.span
                  key={height}
                  className={`flex-1 rounded-t-[2px] ${
                    index === bars.length - 1 ? "bg-[#242124]" : "bg-[#b8dcff]"
                  }`}
                  initial={reduced ? false : { height: 4 }}
                  whileInView={{ height }}
                  viewport={{ once: true }}
                  transition={{
                    delay: index * 0.06,
                    type: "spring",
                    stiffness: 130,
                    damping: 16,
                  }}
                />
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#edf0e9] pt-2.5">
              <span className="flex items-center gap-1 font-mono text-[6px] uppercase tracking-[0.08em] text-[#9aa594]">
                <HugeiconsIcon
                  icon={TaskDone01Icon}
                  size={7}
                  aria-hidden="true"
                />
                Approved work
              </span>
              <motion.span
                className="flex items-center gap-1 font-mono text-[6px] uppercase tracking-[0.06em] text-[#4c6a37]"
                initial={reduced ? false : { opacity: 0, x: 4 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.6, duration: 0.4 }}
              >
                <HugeiconsIcon
                  icon={CheckmarkCircle02Icon}
                  size={7}
                  aria-hidden="true"
                />
                Payment released
              </motion.span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StepVisual({
  variant,
  reduced,
}: {
  variant: (typeof steps)[number]["visual"];
  reduced: boolean | null;
}) {
  if (variant === "apply") return <ApplyVisual reduced={reduced} />;
  if (variant === "review") return <ReviewVisual reduced={reduced} />;
  if (variant === "onboard") return <OnboardVisual reduced={reduced} />;
  return <EarnVisual reduced={reduced} />;
}

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 70%", "end 72%"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.35,
  });

  return (
    <section
      ref={sectionRef}
      className="border-b border-[#dedede] py-16 sm:py-24"
    >
      <div className="grid gap-12 lg:grid-cols-[0.42fr_1fr] lg:gap-24">
        <div className="h-fit lg:sticky lg:top-28">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#686466]">
            How it works
          </p>
          <h2 className="mt-5 text-4xl font-medium tracking-[-0.045em] sm:text-6xl">
            Four simple steps.
          </h2>
          <p className="mt-6 max-w-sm leading-7 text-[#686466]">
            Follow the progress line from application to your first project.
          </p>
        </div>

        <div className="relative">
          <span className="absolute bottom-0 left-[10px] top-0 w-px bg-[#dedede]" />
          <motion.span
            className="absolute bottom-0 left-[10px] top-0 w-px origin-top bg-[#242124]"
            style={{ scaleY: shouldReduceMotion ? 1 : progress }}
          />

          <ol className="space-y-4">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <motion.li
                  key={step.title}
                  initial={
                    shouldReduceMotion ? false : { opacity: 0.35, y: 36 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ amount: 0.35, margin: "0px 0px -8% 0px" }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="relative grid grid-cols-[20px_1fr] gap-x-5 sm:gap-x-7"
                >
                  <span className="relative">
                    <span className="absolute left-1/2 top-11 grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#bcbcb5] bg-white sm:top-[52px]">
                      <span className="size-1.5 rounded-full bg-[#242124]" />
                    </span>
                  </span>

                  <div
                    className="grid overflow-hidden rounded-xl border border-[#dedede] bg-white sm:min-h-[280px] sm:grid-cols-[1fr_280px]"
                    style={{ background: step.background }}
                  >
                    <div className="flex flex-col justify-center p-6 sm:p-8">
                      <div className="flex items-center gap-3">
                        <span
                          className={`grid size-10 place-items-center rounded-full border ${step.tint}`}
                        >
                          <HugeiconsIcon
                            icon={Icon}
                            size={18}
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#817b7e]">
                          Step 0{index + 1} · {step.meta}
                        </span>
                      </div>
                      <h3 className="mt-7 text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
                        {step.title}
                      </h3>
                      <p className="mt-4 max-w-lg text-lg leading-8 text-[#686466]">
                        {step.description}
                      </p>
                    </div>

                    <div className="relative min-h-[240px]">
                      <StepVisual
                        variant={step.visual}
                        reduced={shouldReduceMotion}
                      />
                      <ProgressiveBlur height={96} fade={false} />
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
