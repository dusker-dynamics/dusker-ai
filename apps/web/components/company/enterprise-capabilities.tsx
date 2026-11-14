"use client";

import { useId } from "react";
import {
  CheckIcon,
  Globe02Icon,
  LockKeyIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion, useReducedMotion } from "framer-motion";
import ProgressiveBlur from "@/components/pixel-perfect/progressive-blur";

const softMask = {
  maskImage: "linear-gradient(to bottom, #000 86%, transparent 100%)",
  WebkitMaskImage: "linear-gradient(to bottom, #000 86%, transparent 100%)",
};

function PerformanceVisual({ reduced }: { reduced: boolean | null }) {
  const id = useId().replaceAll(":", "");
  const areaId = `performance-area-${id}`;

  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[linear-gradient(to_bottom,#f5f5f2_0%,#fafaf8_58%,#ffffff_100%)] px-4 py-8 sm:min-h-[330px] sm:px-7 sm:py-10">
      <div className="relative w-full max-w-[560px]" style={softMask}>
        <div className="overflow-hidden rounded-xl border border-[#e2e2dc] bg-white shadow-[0_24px_70px_rgb(36_33_36/0.1)]">
          <div className="flex h-9 items-center gap-2 border-b border-[#edede8] bg-[#fbfbf8] px-4">
            <span className="size-1.5 rounded-full bg-[#d8d8d1]" />
            <span className="size-1.5 rounded-full bg-[#d8d8d1]" />
            <span className="size-1.5 rounded-full bg-[#d8d8d1]" />
            <span className="mx-auto flex items-center gap-1.5 rounded-full border border-[#e8e8e2] bg-white px-3 py-1 font-mono text-[7px] uppercase tracking-[0.1em] text-[#8b8688]">
              <span className="size-1 rounded-full bg-[#7ba957]" />
              Live evaluation
            </span>
          </div>

          <div className="flex">
            <aside className="hidden w-12 shrink-0 flex-col items-center gap-3 border-r border-[#edede8] bg-[#fbfbf8] py-4 sm:flex">
              <span className="size-5 rounded bg-[#e6e6df]" />
              <span className="size-5 rounded bg-[#ecece6]" />
              <span className="size-5 rounded bg-[#ecece6]" />
              <span className="mt-auto size-5 rounded-full bg-[#dcdcd5]" />
            </aside>

            <div className="min-w-0 flex-1 p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#8a8587]">
                  Evaluations
                </p>
                <span className="flex items-center gap-1.5 rounded-full border border-[#e8e8e2] bg-[#fbfbf8] px-2 py-1 font-mono text-[7px] uppercase tracking-[0.08em] text-[#7d787a]">
                  Agent v4
                </span>
              </div>

              <div className="mt-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-[#969193]">
                    Task success
                  </p>
                  <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="text-3xl font-medium tracking-[-0.05em] sm:text-4xl">
                      +28.4%
                    </span>
                    <span className="hidden font-mono text-[8px] uppercase tracking-[0.08em] text-[#5c7a43] sm:inline">
                      vs baseline
                    </span>
                  </div>
                </div>
                <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#d8e8c4] bg-[#eef6e2] px-2.5 py-1 font-mono text-[8px] font-medium uppercase tracking-[0.06em] text-[#476127]">
                  <HugeiconsIcon icon={CheckIcon} size={9} aria-hidden="true" />
                  <span className="hidden sm:inline">Quality check</span>
                  <span className="sm:hidden">Quality</span>
                </span>
              </div>

              <div className="relative mt-4 h-32 sm:h-36">
                <svg
                  viewBox="0 0 520 180"
                  preserveAspectRatio="none"
                  className="h-full w-full"
                  fill="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={areaId} x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="#b8dcff"
                        stopOpacity="0.38"
                      />
                      <stop offset="100%" stopColor="#b8dcff" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {[32, 74, 116, 158].map((y) => (
                    <path
                      key={y}
                      d={`M0 ${y}H520`}
                      stroke="#e8e8e3"
                      strokeDasharray="3 6"
                    />
                  ))}
                  <path
                    d="M8 168C56 166 94 150 132 144C178 136 204 120 246 108C286 96 310 90 350 78C394 65 432 50 474 42C490 39 502 36 512 32V180H8Z"
                    fill={`url(#${areaId})`}
                  />
                  <path
                    d="M8 168C58 162 96 150 140 138C190 124 220 118 262 100C306 81 332 70 372 52C414 33 454 18 512 6"
                    stroke="#c7d9e8"
                    strokeWidth="2"
                    strokeDasharray="6 7"
                  />
                  <motion.path
                    d="M8 172C56 170 94 154 132 148C178 140 204 128 246 116C286 104 310 98 350 86C394 73 432 58 474 50C490 47 502 44 512 40"
                    stroke="#242124"
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={reduced ? false : { pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.circle
                    cx="512"
                    cy="40"
                    r="5.5"
                    fill="#b8dcff"
                    stroke="#242124"
                    strokeWidth="2.5"
                    initial={reduced ? false : { scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.8, type: "spring", stiffness: 220 }}
                  />
                </svg>

                {!reduced ? (
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 w-px bg-[linear-gradient(to_bottom,transparent,#b8dcff,transparent)]"
                    initial={{ left: "6%", opacity: 0 }}
                    animate={{ left: ["6%", "92%"], opacity: [0, 0.8, 0] }}
                    transition={{
                      duration: 5.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                      repeatDelay: 1.4,
                    }}
                  />
                ) : null}
              </div>

              <div className="mt-4 grid grid-cols-3 divide-x divide-[#efefea] rounded-md border border-[#efefea] bg-[#fbfbf8]">
                {[
                  { label: "Reasoning", value: "94.2" },
                  { label: "Tool use", value: "88.7" },
                  { label: "Quality", value: "96.1" },
                ].map((stat) => (
                  <div key={stat.label} className="px-3 py-2.5">
                    <p className="font-mono text-[7px] uppercase tracking-[0.1em] text-[#969193]">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-sm font-medium tracking-[-0.02em]">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 border-t border-[#efefea] pt-2">
                {[
                  { label: "Reasoning set A", score: "96.1" },
                  { label: "Tool-use traces", score: "91.4" },
                  { label: "Tone calibration", score: "88.7" },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between border-b border-[#f4f4ef] py-2 last:border-b-0"
                  >
                    <span className="text-[11px] text-[#625d5f]">
                      {row.label}
                    </span>
                    <span className="font-mono text-[9px] text-[#817b7e]">
                      {row.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ProgressiveBlur />
    </div>
  );
}

function LanguageVisual({ reduced }: { reduced: boolean | null }) {
  const labels = [
    {
      label: "EN",
      position: "left-6 top-7",
      dot: "bg-[#7ba957]",
      delay: 0,
    },
    {
      label: "HI",
      position: "right-7 top-10",
      dot: "bg-[#d8a342]",
      delay: 0.4,
    },
    {
      label: "JA",
      position: "bottom-14 left-10",
      dot: "bg-[#6e8fb3]",
      delay: 0.8,
    },
    {
      label: "FR",
      position: "bottom-12 right-7",
      dot: "bg-[#a78bca]",
      delay: 1.2,
    },
  ];

  return (
    <div className="relative flex h-[230px] items-center justify-center overflow-hidden bg-[linear-gradient(to_bottom,#eaf4fd_0%,#f5faff_58%,#ffffff_100%)]">
      <motion.div
        className="absolute size-[250px] rounded-full border border-dashed border-[#9fbdd4]"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={{ duration: 32, repeat: Infinity, ease: "linear" }}
      >
        <span className="absolute left-1/2 top-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7fa3bd] ring-4 ring-[#eaf4fd]" />
      </motion.div>
      <motion.div
        className="absolute size-[174px] rounded-full border border-[#c3d8e9]"
        animate={reduced ? undefined : { rotate: -360 }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
      >
        <span className="absolute bottom-0 left-1/2 size-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-[#b8dcff] ring-4 ring-[#eaf4fd]" />
      </motion.div>

      <div className="relative z-30 grid size-[92px] place-items-center rounded-full border border-white/70 bg-[#b8dcff] shadow-[0_18px_40px_rgb(95_140_180/0.28),inset_0_1px_0_rgb(255_255_255/0.7)]">
        <HugeiconsIcon
          icon={Globe02Icon}
          size={40}
          strokeWidth={1.2}
          aria-hidden="true"
        />
      </div>

      {labels.map((item) => (
        <motion.span
          key={item.label}
          className={`absolute z-30 flex items-center gap-2 rounded-full border border-[#d7e6f4] bg-white px-3 py-1.5 font-mono text-[9px] font-medium text-[#526b7e] shadow-[0_6px_18px_rgb(95_140_180/0.12)] ${item.position}`}
          animate={reduced ? undefined : { y: [0, -4, 0] }}
          transition={{
            duration: 3.2,
            delay: item.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <span className={`size-1.5 rounded-full ${item.dot}`} />
          {item.label}
        </motion.span>
      ))}

      <motion.span
        className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#d7e6f4] bg-white/90 px-3 py-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-[#60798c] shadow-[0_6px_18px_rgb(95_140_180/0.1)]"
        initial={reduced ? false : { opacity: 0, y: 6 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        <span className="size-1.5 rounded-full bg-[#7ba957]" />
        Language coverage
      </motion.span>

      <ProgressiveBlur />
    </div>
  );
}

function SecurityVisual({ reduced }: { reduced: boolean | null }) {
  const rows = [
    { label: "API access", status: "Encrypted" },
    { label: "Data handling", status: "Audited" },
    { label: "Model delivery", status: "Online" },
  ];

  return (
    <div className="relative flex h-[230px] items-center justify-center overflow-hidden bg-[linear-gradient(to_bottom,#eef4e8_0%,#f7faf3_58%,#ffffff_100%)] px-5">
      <motion.div
        className="absolute size-[260px] rounded-full border border-dashed border-[#b7c9a9]"
        animate={reduced ? undefined : { rotate: -360 }}
        transition={{ duration: 34, repeat: Infinity, ease: "linear" }}
      />

      <div className="relative z-30 w-full max-w-[340px]" style={softMask}>
        <div className="relative overflow-hidden rounded-lg border border-[#dfe7d8] bg-white shadow-[0_20px_50px_rgb(60_80_50/0.1)]">
          <div className="flex items-center justify-between border-b border-[#edf0e9] px-4 py-3">
            <span className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.12em] text-[#687064]">
              <HugeiconsIcon icon={LockKeyIcon} size={13} aria-hidden="true" />
              Secure workspace
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.08em] text-[#4c6a37]">
              <span className="size-1.5 rounded-full bg-[#78a855]" />
              Verified
            </span>
          </div>

          <div className="space-y-2 p-3.5">
            {rows.map((row, index) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 rounded border border-[#edf0e9] bg-[#fafbf8] px-2.5 py-2"
              >
                <span className="font-mono text-[8px] uppercase tracking-[0.08em] text-[#8a8f85]">
                  {row.label}
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.06em] text-[#5d6658]">
                  {row.status}
                  <motion.span
                    className="size-1.5 rounded-full bg-[#78a855]"
                    animate={reduced ? undefined : { opacity: [0.35, 1, 0.35] }}
                    transition={{
                      duration: 2.2,
                      delay: index * 0.35,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                </span>
              </div>
            ))}
          </div>

          {!reduced ? (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-1/3 bg-[linear-gradient(to_right,transparent,rgb(255_255_255/0.7),transparent)]"
              initial={{ x: "-120%" }}
              animate={{ x: "340%" }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                repeatDelay: 2.4,
                ease: "easeInOut",
              }}
            />
          ) : null}
        </div>
      </div>

      <ProgressiveBlur />
    </div>
  );
}

function CapabilityMeta({ number, label }: { number: string; label: string }) {
  return (
    <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[#8a8587]">
      <span>{number}</span>
      <span className="h-px w-5 bg-[#d9d9d3]" />
      <span>{label}</span>
    </div>
  );
}

export function EnterpriseCapabilities() {
  const reduced = useReducedMotion();
  const reveal = (index: number) => ({
    initial: reduced ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: {
      duration: 0.55,
      delay: index * 0.08,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  });

  return (
    <div className="mt-14 overflow-hidden rounded-2xl border border-[#e3e3df] bg-white lg:mt-20 lg:grid lg:grid-cols-12">
      <motion.article
        {...reveal(0)}
        className="flex flex-col border-b border-[#e3e3df] lg:col-span-7 lg:row-span-2 lg:border-b-0 lg:border-r"
      >
        <PerformanceVisual reduced={reduced} />
        <div className="relative z-30 bg-white p-6 sm:p-8">
          <CapabilityMeta number="01" label="Performance" />
          <h3 className="mt-4 text-2xl font-medium leading-tight tracking-[-0.03em] sm:text-[1.75rem]">
            Enhancing AI agent performance
          </h3>
          <p className="mt-3 max-w-xl text-[15px] leading-7 text-[#686466]">
            Expert evaluators sharpen reasoning, tool use, and response quality
            across real-world agent tasks.
          </p>
        </div>
      </motion.article>

      <motion.article
        {...reveal(1)}
        className="flex flex-col border-b border-[#e3e3df] lg:col-span-5"
      >
        <LanguageVisual reduced={reduced} />
        <div className="relative z-30 bg-white p-6 sm:p-8">
          <CapabilityMeta number="02" label="Scalability" />
          <h3 className="mt-4 text-2xl font-medium leading-tight tracking-[-0.03em] sm:text-[1.75rem]">
            Domain and language scalability
          </h3>
          <p className="mt-3 max-w-xl text-[15px] leading-7 text-[#686466]">
            Specialists across languages and industries adapt programs to your
            model&apos;s next market.
          </p>
        </div>
      </motion.article>

      <motion.article {...reveal(2)} className="flex flex-col lg:col-span-5">
        <SecurityVisual reduced={reduced} />
        <div className="relative z-30 bg-white p-6 sm:p-8">
          <CapabilityMeta number="03" label="Infrastructure" />
          <h3 className="mt-4 text-2xl font-medium leading-tight tracking-[-0.03em] sm:text-[1.75rem]">
            Robust and secure infrastructure
          </h3>
          <p className="mt-3 text-[15px] leading-7 text-[#686466]">
            Verified workflows, protected data, and auditable delivery for
            enterprise-scale AI programs.
          </p>
        </div>
      </motion.article>
    </div>
  );
}
