import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ContactPanel } from "@/components/contact/contact-panel";

export const metadata = createPageMetadata({
  path: "/datasets",
  title: "Datasets",
  description:
    "Off-the-shelf, expert-verified datasets ready to license for eval, SFT, and RL: coding, STEM, agents, physical AI, and healthcare.",
});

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

function SampleLink() {
  return (
    <Link
      href="/talk-to-us"
      className="group inline-flex min-h-11 items-center gap-2 rounded-control font-mono text-xs font-medium text-primary-ink transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      Request samples
      <HugeiconsIcon
        icon={ArrowRight01Icon}
        size={16}
        className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
        aria-hidden="true"
      />
    </Link>
  );
}

function DatasetCard({ dataset }: { dataset: Dataset }) {
  return (
    <article className="flex flex-col rounded-panel border border-border bg-surface-raised p-6 xl:p-7">
      <p className="font-mono text-xs text-muted-foreground">{dataset.tag}</p>
      <h3 className="mt-3 text-[22px] font-medium leading-snug tracking-[-0.025em]">
        {dataset.name}
      </h3>
      {dataset.mapsTo ? (
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          <span className="font-mono">Maps to:</span> {dataset.mapsTo}
        </p>
      ) : null}
      <p className="mt-4 text-[15px] leading-6 text-muted-foreground">
        {dataset.description}
      </p>

      <dl className="mt-5 border-t border-border">
        {dataset.specs.map((spec) => (
          <div
            key={spec.label}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border py-3 last:border-b-0"
          >
            <dt className="font-mono text-xs text-muted-foreground">
              {spec.label}
            </dt>
            <dd className="text-[15px] font-medium">{spec.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto border-t border-border pt-3">
        <SampleLink />
      </div>
    </article>
  );
}

function CatalogRow({ item }: { item: CatalogItem }) {
  return (
    <article className="p-6">
      <p className="font-mono text-xs text-muted-foreground">{item.meta}</p>
      <h3 className="mt-2 text-xl font-medium leading-snug tracking-[-0.02em]">
        {item.name}
      </h3>
      <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
        {item.description}
      </p>
      <div className="mt-2">
        <SampleLink />
      </div>
    </article>
  );
}

export default function DatasetsPage() {
  return (
    <div className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1480px] px-5 pb-16 pt-12 sm:px-8 sm:pt-16 lg:px-10">
        <header className="grid gap-7 border-b border-border pb-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16">
          <div>
            <p className="font-mono text-xs text-muted-foreground">Datasets</p>
            <h1 className="mt-4 max-w-2xl text-balance text-[40px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">
              Off-the-shelf data, ready to license.
            </h1>
          </div>
          <div className="max-w-lg">
            <p className="text-base leading-7 text-muted-foreground">
              Verified datasets for eval, SFT, and RL. License as-is or extend a
              set to your harness.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link
                href="/talk-to-us"
                className="action-button inline-flex min-h-11 items-center rounded-control bg-primary px-5 font-mono text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Request samples
              </Link>
              <a
                href="#catalog"
                className="group inline-flex min-h-11 items-center gap-2 rounded-control font-mono text-xs text-primary-ink hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Browse catalog
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </header>

        <dl className="grid grid-cols-2 border-b border-border bg-surface sm:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col border-border px-4 py-5 max-sm:[&:nth-child(-n+2)]:border-b max-sm:[&:nth-child(odd)]:border-r sm:px-6 sm:[&:not(:last-child)]:border-r"
            >
              <dt className="mt-1 text-xs leading-5 text-muted-foreground">
                {stat.label}
              </dt>
              <dd className="order-first text-2xl font-medium tracking-[-0.025em]">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>

        <section id="catalog" className="scroll-mt-24 py-12 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[30px] font-medium tracking-[-0.035em] sm:text-[32px]">
                Dataset catalog
              </h2>
              <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
                Expert-built data across coding, STEM, agents, physical AI, and
                healthcare.
              </p>
            </div>
            <nav aria-label="Catalog sections" className="flex flex-wrap gap-x-5">
              <a
                href="#also"
                className="inline-flex min-h-11 items-center rounded-control font-mono text-xs text-primary-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Catalog extras
              </a>
              <a
                href="#coming-soon"
                className="inline-flex min-h-11 items-center rounded-control font-mono text-xs text-primary-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Coming soon
              </a>
            </nav>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {catalogDatasets.map((dataset) => (
              <DatasetCard key={dataset.name} dataset={dataset} />
            ))}
          </div>
        </section>

        <div className="grid gap-10 border-t border-border py-12 lg:grid-cols-2 lg:gap-6">
          <section id="also" className="scroll-mt-24">
            <h2 className="text-[30px] font-medium tracking-[-0.035em]">
              Also in the catalog
            </h2>
            <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
              Specialty datasets and captures, available on request.
            </p>
            <div className="mt-5 divide-y divide-border rounded-panel border border-border bg-surface-raised">
              {alsoInCatalog.map((item) => (
                <CatalogRow key={item.name} item={item} />
              ))}
            </div>
          </section>

          <section id="coming-soon" className="scroll-mt-24">
            <h2 className="text-[30px] font-medium tracking-[-0.035em]">
              Coming soon
            </h2>
            <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
              In production. Join the waitlist for first samples.
            </p>
            <div className="mt-5 divide-y divide-border rounded-panel border border-border bg-surface-raised">
              {comingSoon.map((item) => (
                <CatalogRow key={item.name} item={item} />
              ))}
            </div>
          </section>
        </div>

        <section aria-labelledby="contact-heading" className="border-t border-border pt-12 sm:pt-16">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-24">
            <ContactPanel
              headingId="contact-heading"
              eyebrow="Find the right dataset"
              title="Get samples in 24 hours."
              description="Verified data for your next evaluation or training run."
              actionLabel="Request samples"
            />
            <p className="max-w-xs text-lg leading-8 text-muted-foreground lg:mx-auto">
              Your tasks.
              <br />
              Your harness.
              <br />
              Verified from the start.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
