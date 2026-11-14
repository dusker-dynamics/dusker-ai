import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export const metadata: Metadata = {
  title: "Datasets",
  description:
    "Off-the-shelf, expert-verified datasets ready to license for eval, SFT, and RL: coding, STEM, agents, physical AI, and healthcare.",
};

type Spec = { label: string; value: string };

type Dataset = {
  tag: string;
  name: string;
  mapsTo?: string;
  description: string;
  specs: Spec[];
};

type CatalogItem = {
  name: string;
  meta: string;
  description: string;
};

const stats = [
  { value: "10,000+", label: "Tasks in the catalog" },
  { value: "8", label: "Domains covered" },
  { value: "100%", label: "Verified by code or expert" },
  { value: "24h", label: "Sample turnaround" },
] as const;

const catalogDatasets: Dataset[] = [
  {
    tag: "Coding",
    name: "SWE-Bench Extension",
    mapsTo: "SWE-Bench · SWE-Bench Verified",
    description:
      "Fresh, decontaminated software-engineering tasks mined from real repositories, human-verified with deterministic unit tests.",
    specs: [
      { label: "Validation", value: "100% unit-tested" },
      { label: "Harness", value: "Harbor-compatible" },
    ],
  },
  {
    tag: "Coding",
    name: "Terminal-Bench 2 Extension",
    mapsTo: "Terminal-Bench 2.0",
    description:
      "Private terminal and CLI agent tasks for real command-line and system-level workflows, graded by deterministic end-state checks.",
    specs: [
      { label: "Grading", value: "End-state checks" },
      { label: "Harness", value: "Harbor" },
    ],
  },
  {
    tag: "Coding",
    name: "Terminal-Bench v2.1 Extension",
    mapsTo: "Terminal-Bench 2.1",
    description:
      "TerminalBench-compliant tasks validated to eliminate false positives and negatives, shipped with reproducible containers.",
    specs: [
      { label: "Validation", value: "100% reproduced" },
      { label: "Harness", value: "Harbor" },
    ],
  },
  {
    tag: "STEM",
    name: "Frontier STEM",
    mapsTo: "HLE · GPQA · AIME",
    description:
      "PhD-authored problems across seven domains, weighted toward math and physics. Every answer is recomputed by standalone verification code.",
    specs: [{ label: "Verified", value: "100% reproduced by code" }],
  },
  {
    tag: "Physical AI",
    name: "Egocentric Video Collection",
    description:
      "First-person household-activity footage for robotics pre-training and imitation learning, graded into capture-quality tiers.",
    specs: [
      { label: "Clips", value: "216,000+" },
      { label: "Annotation", value: "7 time-aligned layers" },
    ],
  },
  {
    tag: "Healthcare",
    name: "Clinical Dataset",
    description:
      "De-identified clinical conversations and coding tasks authored and reviewed by practicing clinicians, graded with expert rubrics.",
    specs: [
      { label: "Review", value: "100% clinician-reviewed" },
      { label: "Grading", value: "Expert rubric" },
    ],
  },
  {
    tag: "Agents",
    name: "Game Development",
    description:
      "Agent tasks that build, debug, and extend small playable games, graded by automated playtests and feature rubrics.",
    specs: [
      { label: "Grading", value: "Automated playtest" },
      { label: "Engines", value: "Engine-agnostic" },
    ],
  },
  {
    tag: "Coding",
    name: "Coding Repos",
    description:
      "Curated repository snapshots with issue and PR pairs for training repo-level agents, packaged as Docker environments.",
    specs: [
      { label: "Format", value: "Docker-packaged" },
      { label: "Decontamination", value: "Checked" },
    ],
  },
];

const alsoInCatalog: CatalogItem[] = [
  {
    name: "CharXiv CoT visual reasoning",
    meta: "Reasoning",
    description:
      "Hard, deterministic questions on real arXiv charts, each with a gold five-step chain of thought.",
  },
  {
    name: "UMI manipulation",
    meta: "Physical AI",
    description:
      "Head and two hand-held gripper cameras, 1080p30, 100 Hz IMU, 6-DoF pose, millimeter gripper aperture. 500+ hours.",
  },
  {
    name: "Teleoperation",
    meta: "Physical AI",
    description:
      "VR-driven bimanual and single-arm robots, 25 Hz state and actions, wrist and head RGB-D.",
  },
  {
    name: "Exocentric video",
    meta: "Physical AI",
    description:
      "Third-person capture in studios, homes, and commercial spaces.",
  },
];

const comingSoon: CatalogItem[] = [
  {
    name: "Terminal-Bench v3 Extension",
    meta: "Coding",
    description:
      "Terminal-Bench v3 compliant, multi-container setup with a held-out verifier.",
  },
  {
    name: "SWE-Bench Pro Extension",
    meta: "Coding",
    description:
      "Harder, decontaminated SWE environments with adversarial test suites.",
  },
  {
    name: "Lean Math",
    meta: "STEM",
    description:
      "Expert-built Lean 4 theorem statements with reference proofs and grading rubrics, Harbor-compatible.",
  },
];

function SampleLink({ dark = false }: { dark?: boolean }) {
  return (
    <Link
      href="/talk-to-us"
      className={`group inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] ${
        dark ? "text-white" : "text-[#242124]"
      }`}
    >
      Request samples
      <HugeiconsIcon
        icon={ArrowRight01Icon}
        size={14}
        className={
          dark
            ? "transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
            : "text-[#123c67] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
        }
        aria-hidden="true"
      />
    </Link>
  );
}

function DatasetCard({ dataset }: { dataset: Dataset }) {
  return (
    <article className="flex flex-col rounded-md border border-[#dedede] bg-white p-6 transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#e7e7e3] hover:shadow-[0_18px_36px_-22px_rgba(36,33,36,0.3)] motion-reduce:transition-none">
      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#817b7e]">
        {dataset.tag}
      </p>

      <h3 className="mt-3 text-xl font-medium leading-tight tracking-[-0.025em] sm:text-2xl">
        {dataset.name}
      </h3>
      {dataset.mapsTo ? (
        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#817b7e]">
          Maps to: {dataset.mapsTo}
        </p>
      ) : null}
      <p className="mt-3 text-[15px] leading-6 text-[#686466]">
        {dataset.description}
      </p>

      <dl className="mt-5 border-t border-[#dedede]">
        {dataset.specs.map((spec) => (
          <div
            key={spec.label}
            className="flex items-baseline justify-between gap-4 border-b border-[#dedede] py-2.5 last:border-b-0"
          >
            <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#817b7e]">
              {spec.label}
            </dt>
            <dd className="text-right text-sm font-medium">{spec.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto pt-5">
        <SampleLink />
      </div>
    </article>
  );
}

function CatalogRow({ item, index }: { item: CatalogItem; index: number }) {
  return (
    <article className="flex flex-col gap-3 p-6 transition-colors duration-200 hover:bg-[#fafaf8] motion-reduce:transition-none sm:flex-row sm:items-center sm:justify-between sm:gap-8">
      <div className="flex min-w-0 gap-5">
        <span className="pt-0.5 font-mono text-[11px] tabular-nums text-[#817b7e]">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="text-lg font-medium tracking-[-0.02em]">
              {item.name}
            </h3>
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#817b7e]">
              {item.meta}
            </span>
          </div>
          <p className="mt-1 max-w-xl text-[15px] leading-6 text-[#686466]">
            {item.description}
          </p>
        </div>
      </div>
      <div className="shrink-0 sm:pl-8">
        <SampleLink />
      </div>
    </article>
  );
}

export default function DatasetsPage() {
  return (
    <div className="bg-white text-[#242124]">
      <div className="mx-auto w-full max-w-[1480px] px-5 pb-24 pt-20 sm:px-8 sm:pb-32 sm:pt-28 lg:px-10">
        <header className="grid gap-8 border-b border-[#dedede] pb-14 sm:pb-20 lg:grid-cols-[1fr_0.72fr] lg:items-end lg:gap-20">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#686466]">
              Datasets
            </p>
            <h1 className="mt-6 max-w-5xl text-balance text-5xl font-medium leading-[1.02] tracking-[-0.055em] sm:text-7xl lg:text-[5.5rem]">
              Off-the-shelf data, ready to license.
            </h1>
          </div>
          <div>
            <p className="max-w-xl text-lg leading-8 text-[#686466]">
              Expert-built, verified datasets for eval, SFT, and RL. License the
              catalog as-is, or have us extend any set to your harness.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link
                href="/talk-to-us"
                className="inline-flex min-h-11 items-center rounded-md bg-[#242124] px-6 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Request samples
              </Link>
              <a
                href="#catalog"
                className="group inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-[#686466] hover:text-[#242124]"
              >
                Browse catalog
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={15}
                  className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </header>

        <dl className="grid grid-cols-2 border-b border-[#dedede] sm:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="border-b border-[#dedede] px-1 py-6 sm:border-b-0 sm:px-6 [&:nth-child(odd)]:border-r sm:[&:not(:last-child)]:border-r"
            >
              <dd className="text-2xl font-medium tracking-[-0.025em] sm:text-3xl">
                {stat.value}
              </dd>
              <dt className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#817b7e]">
                {stat.label}
              </dt>
            </div>
          ))}
        </dl>

        <section
          id="catalog"
          className="scroll-mt-24 border-b border-[#dedede] py-14 sm:py-20"
        >
          <div className="max-w-3xl">
            <h2 className="text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
              Off-the-shelf datasets, ready to license
            </h2>
            <p className="mt-3 text-base leading-7 text-[#686466]">
              Private, verified data with deterministic rewards, ready for eval,
              SFT, or RL.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {catalogDatasets.map((dataset) => (
              <DatasetCard key={dataset.name} dataset={dataset} />
            ))}
          </div>
        </section>

        <section
          id="also"
          className="scroll-mt-24 border-b border-[#dedede] py-14 sm:py-20"
        >
          <div className="grid gap-10 lg:grid-cols-[0.62fr_1.38fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#686466]">
                Catalog extras
              </p>
              <h2 className="mt-3 text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
                Also in the catalog
              </h2>
              <p className="mt-3 text-base leading-7 text-[#686466]">
                Smaller sets and specialty captures, available on request.
              </p>
            </div>

            <div className="divide-y divide-[#dedede] overflow-hidden rounded-md border border-[#dedede]">
              {alsoInCatalog.map((item, index) => (
                <CatalogRow key={item.name} item={item} index={index} />
              ))}
            </div>
          </div>
        </section>

        <section
          id="coming-soon"
          className="scroll-mt-24 border-b border-[#dedede] py-14 sm:py-20"
        >
          <div className="grid gap-10 lg:grid-cols-[0.62fr_1.38fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#686466]">
                Waitlist
              </p>
              <h2 className="mt-3 text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
                Coming soon
              </h2>
              <p className="mt-3 text-base leading-7 text-[#686466]">
                In production now. Join the waitlist to get samples first.
              </p>
            </div>

            <div className="divide-y divide-[#dedede] overflow-hidden rounded-md border border-[#dedede]">
              {comingSoon.map((item, index) => (
                <CatalogRow key={item.name} item={item} index={index} />
              ))}
            </div>
          </div>
        </section>

        <div className="pt-14 sm:pt-20">
          <div className="rounded-md border border-[#dedede] bg-white px-6 py-20 text-center sm:py-28">
            <h2 className="mx-auto max-w-3xl text-balance text-4xl font-medium leading-[1.08] tracking-[-0.045em] sm:text-6xl">
              Get samples in 24 hours.
            </h2>
            <Link
              href="/talk-to-us"
              className="mt-10 inline-flex min-h-12 items-center rounded-md bg-[#242124] px-7 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Talk to us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
