import Link from "next/link";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { sampleDatasets } from "@/lib/dataset-samples";
import catalogStyles from "@/components/datasets/datasets.module.css";

const summaries = [
  {
    label: "Repository engineering",
    description: "Real codebases. Meaningful fixes.",
  },
  {
    label: "Terminal workflows",
    description: "Practical tasks, beyond the prompt.",
  },
  {
    label: "Systems & security",
    description: "Complex systems. Expert-built tests.",
  },
  {
    label: "Long-horizon agents",
    description: "Multi-step work. Verifiable outcomes.",
  },
] as const;

export function DatasetShowcase() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {sampleDatasets.slice(0, 4).map((dataset, index) => {
        const summary = summaries[index]!;
        return (
          <Link
            key={dataset.id}
            href={`/datasets/explore?dataset=${dataset.id}`}
            className={`${catalogStyles.libraryCard} group flex min-w-0 flex-col overflow-hidden rounded-panel border border-dashed border-border-strong bg-background p-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:p-7`}
          >
            <p className="font-mono text-xs leading-5 text-muted-foreground">
              {summary.label}
            </p>
            <h3 className="mt-4 text-[22px] font-medium leading-snug tracking-[-0.025em]">
              {dataset.name}
            </h3>
            <p className="mb-6 mt-2 text-sm leading-6 text-muted-foreground">
              {summary.description}
            </p>
            <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4 font-mono text-xs text-muted-foreground">
              <span>
                {dataset.tasks.length} public{" "}
                {dataset.tasks.length === 1 ? "sample" : "samples"}
              </span>
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                size={16}
                aria-hidden="true"
                className="text-primary-ink transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
