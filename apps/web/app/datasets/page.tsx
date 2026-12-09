import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import frame from "../company/company.module.css";
import { sampleDatasets } from "@/lib/dataset-samples";
import { DatasetLibrary } from "@/components/datasets/dataset-library";

export const metadata = createPageMetadata({
  path: "/datasets",
  title: "Datasets",
  description:
    "Off-the-shelf, expert-verified datasets ready to license for eval, SFT, and RL: coding, STEM, agents, physical AI, and healthcare.",
});

type Dataset = {
  tag: string;
  tags: string[];
  name: string;
  description: string;
};

type CatalogItem = {
  name: string;
  meta: string;
  tags?: string[];
  description: string;
};

const catalogDatasets: Dataset[] = [
  {
    tag: "STEM",
    name: "Frontier STEM",
    tags: ["Text", "Math & science"],
    description:
      "PhD-authored math, physics, and science problems with code-verified answers.",
  },
  {
    tag: "Physical AI",
    name: "Egocentric Video Collection",
    tags: ["Video", "Robotics"],
    description:
      "First-person household footage for robotics pre-training and imitation learning.",
  },
  {
    tag: "Healthcare",
    name: "Clinical Dataset",
    tags: ["Text", "Clinical"],
    description:
      "De-identified clinical conversations and coding tasks reviewed by practicing clinicians.",
  },
  {
    tag: "Agents",
    name: "Game Development",
    tags: ["Interactive", "Code"],
    description:
      "Tasks for agents to build, debug, and extend small playable games.",
  },
  {
    tag: "Coding",
    name: "Coding Repos",
    tags: ["Code", "Repositories"],
    description:
      "Repository snapshots with issue and PR pairs for training software-engineering agents.",
  },
];

const alsoInCatalog: CatalogItem[] = [
  {
    name: "CharXiv CoT visual reasoning",
    tags: ["Charts", "Multimodal"],
    meta: "Reasoning",
    description:
      "Visual reasoning questions on real arXiv charts with reference answers and reasoning.",
  },
  {
    name: "UMI manipulation",
    tags: ["Video", "Pose data"],
    meta: "Physical AI",
    description:
      "Synchronized head and gripper-camera footage with motion and pose data for manipulation learning.",
  },
  {
    name: "Teleoperation",
    tags: ["RGB-D", "Robot actions"],
    meta: "Physical AI",
    description:
      "VR-driven robot demonstrations with synchronized actions, state, and RGB-D video.",
  },
  {
    name: "Exocentric video",
    tags: ["Video", "Third-person"],
    meta: "Physical AI",
    description:
      "Third-person capture in studios, homes, and commercial spaces.",
  },
];

const comingSoon: CatalogItem[] = [
  {
    name: "Terminal-Bench v3 Extension",
    meta: "Coding",
    description: "Multi-container terminal tasks with a held-out verifier.",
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
      "Expert-built Lean 4 theorem statements with reference proofs.",
  },
];

function SampleLink({
  href = "/company/contact",
  label = "Request samples",
}: {
  href?: string;
  label?: string;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-8 items-center gap-2 rounded-control border border-border-strong bg-background/80 px-3 font-mono text-xs font-medium text-primary-ink transition-colors duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:border-primary focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none"
    >
      {label}
      <HugeiconsIcon
        icon={ArrowRight01Icon}
        size={16}
        className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
        aria-hidden="true"
      />
    </Link>
  );
}

function CatalogRow({ item }: { item: CatalogItem }) {
  return (
    <article className="bg-[#e8e8e4] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-muted-foreground">
        <p>{item.meta}</p>
        <p className="inline-flex items-center gap-2">In development</p>
      </div>
      <h3 className="mt-2 text-lg font-medium leading-snug tracking-[-0.02em]">
        {item.name}
      </h3>
      <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
        {item.description}
      </p>
    </article>
  );
}

export default function DatasetsPage() {
  return (
    <div className={frame.frame}>
      <div>
        <header
          className={`${frame.section} grid gap-5 border-b border-border py-8 md:grid-cols-[1fr_1fr] md:items-end md:gap-10 md:py-10`}
        >
          <div>
            <p className={frame.label}>DUSKER / DATASETS</p>
            <h1 className="mt-3 text-balance text-[42px] font-medium leading-[1.05] tracking-[-0.05em] sm:text-[56px]">
              The dataset index.
            </h1>
          </div>
          <div className="max-w-lg lg:pb-1">
            <p className="text-base leading-7 text-muted-foreground">
              Explore curated datasets for evaluation, fine-tuning, and
              reinforcement learning. Start with public samples or request a
              custom collection.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
              <Link
                href="/datasets/explore"
                className="action-button inline-flex min-h-11 items-center rounded-control bg-primary px-5 font-mono text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Browse public tasks
              </Link>
              <Link
                href="/company/contact"
                className="group inline-flex min-h-11 items-center gap-2 rounded-control font-mono text-xs text-primary-ink hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Request custom data
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </header>
        <div className={frame.section}>
          <section
            id="public-samples"
            aria-labelledby="public-samples-heading"
            className="scroll-mt-24 py-7"
          >
            <h2
              id="public-samples-heading"
              className="text-[30px] font-medium tracking-[-0.035em] sm:text-[32px]"
            >
              Public collections
            </h2>
            <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
              Browse public sample tasks and view their source on GitHub.
            </p>
            <div className="mt-4 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              {sampleDatasets.map((dataset, index) => (
                <Link
                  href={`/datasets/explore?dataset=${dataset.id}`}
                  key={dataset.id}
                  className="group flex flex-col gap-2 bg-[#fdfdfb] p-4 hover:bg-[#e5eae7] focus-visible:z-10 focus-visible:outline-2"
                >
                  <span className={frame.label}>COLLECTION / 0{index + 1}</span>
                  <h3 className="text-xl font-medium leading-snug tracking-[-0.02em]">
                    {dataset.name}
                  </h3>
                  <p className="text-sm leading-5 text-muted-foreground">
                    {dataset.description}
                  </p>
                  <span className="mt-auto flex justify-between pt-2 font-mono text-xs">
                    <span>
                      {dataset.tasks.length}{" "}
                      {dataset.tasks.length === 1 ? "task" : "tasks"}
                    </span>
                    <span>View dataset ↗</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section
            id="catalog"
            aria-labelledby="library-heading"
            className="scroll-mt-24 border-t border-border py-7"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2
                  id="library-heading"
                  className="text-[30px] font-medium tracking-[-0.035em] sm:text-[32px]"
                >
                  Licensing catalog
                </h2>
                <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
                  Explore more collections across coding, STEM, agents, physical
                  AI, and healthcare.
                </p>
              </div>
              <nav
                aria-label="Catalog sections"
                className="flex flex-wrap gap-x-5"
              >
                <a
                  href="#coming-soon"
                  className="inline-flex min-h-11 items-center rounded-control font-mono text-xs text-primary-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Coming soon
                </a>
              </nav>
            </div>

            <DatasetLibrary
              datasets={[
                ...catalogDatasets,
                ...alsoInCatalog.map((item) => ({
                  tag: item.meta,
                  tags: item.tags ?? [],
                  name: item.name,
                  description: item.description,
                })),
              ]}
            />
          </section>

          <section
            id="coming-soon"
            className="scroll-mt-24 border-t border-border py-7"
          >
            <h2 className="text-[30px] font-medium tracking-[-0.035em]">
              Coming soon
            </h2>
            <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
              New collections in production.
            </p>
            <div className="mt-4 grid gap-px border border-border bg-border md:grid-cols-3">
              {comingSoon.map((item) => (
                <CatalogRow key={item.name} item={item} />
              ))}
            </div>
          </section>

          <section
            aria-labelledby="contact-heading"
            className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-5"
          >
            <h2 id="contact-heading" className="text-xl tracking-tight">
              Need samples for your workflow?
            </h2>
            <SampleLink />
          </section>
        </div>
      </div>
    </div>
  );
}
