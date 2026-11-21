import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ContactPanel } from "@/components/contact/contact-panel";
import { sampleDatasets } from "@/lib/dataset-samples";
import { DatasetLibrary } from "@/components/datasets/dataset-library";
import styles from "@/components/datasets/datasets.module.css";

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
    <article
      className={`${styles.comingSoonCard} flex flex-col overflow-hidden rounded-panel border border-dashed border-border-strong bg-surface/40 p-6`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-muted-foreground">
        <p>{item.meta}</p>
        <p className="inline-flex items-center gap-2">
          <span aria-hidden="true" className={styles.developmentMark} />
          In development
        </p>
      </div>
      <h3 className="mt-6 text-xl font-medium leading-snug tracking-[-0.02em]">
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
    <div
      className={`${styles.page} overflow-x-clip bg-background text-foreground`}
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 pb-16 sm:px-8 lg:px-10">
        <header
          className={`${styles.hero} grid gap-8 py-16 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-16 lg:py-24`}
        >
          <div>
            <p className="font-mono text-xs text-muted-foreground">Datasets</p>
            <h1 className="mt-5 text-balance text-[42px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">
              Expert-built data.
              <br />
              Ready for your next model.
            </h1>
          </div>
          <div className="max-w-lg lg:pb-1">
            <p className="text-base leading-7 text-muted-foreground">
              Explore curated datasets for evaluation, fine-tuning, and
              reinforcement learning. Start with public samples or request a
              custom collection.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link
                href="#public-samples"
                className="action-button inline-flex min-h-11 items-center rounded-control bg-primary px-5 font-mono text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Explore datasets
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

        <section
          id="public-samples"
          aria-labelledby="public-samples-heading"
          className="scroll-mt-24 pb-16 pt-4 sm:pb-24"
        >
          <h2
            id="public-samples-heading"
            className="text-[30px] font-medium tracking-[-0.035em] sm:text-[32px]"
          >
            Available to explore
          </h2>
          <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
            Browse public sample tasks and view their source on GitHub.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {sampleDatasets.map((dataset) => (
              <article
                key={dataset.id}
                className={`${styles.sampleCard} group flex flex-col overflow-hidden rounded-panel border border-border p-6`}
              >
                <h3 className="text-xl font-medium leading-snug tracking-[-0.02em]">
                  {dataset.name}
                </h3>
                <p className="mb-6 mt-3 text-sm leading-6 text-muted-foreground">
                  {dataset.description}
                </p>
                <div className="mt-auto">
                  <SampleLink
                    href={`/datasets/explore?dataset=${dataset.id}`}
                    label="View dataset"
                  />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          id="catalog"
          aria-labelledby="library-heading"
          className="scroll-mt-24 pb-16 sm:pb-24"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2
                id="library-heading"
                className="text-[30px] font-medium tracking-[-0.035em] sm:text-[32px]"
              >
                Dataset library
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

        <section id="coming-soon" className="scroll-mt-24 pb-16 sm:pb-24">
          <h2 className="text-[30px] font-medium tracking-[-0.035em]">
            Coming soon
          </h2>
          <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
            New collections in production.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {comingSoon.map((item) => (
              <CatalogRow key={item.name} item={item} />
            ))}
          </div>
        </section>

        <section
          aria-labelledby="contact-heading"
          className="border-t border-border pt-12 sm:pt-16"
        >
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
