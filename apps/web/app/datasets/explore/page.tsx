import Link from "next/link";
import { TaskBrowser } from "@/components/datasets/task-browser";
import { createPageMetadata } from "@/lib/seo";
import frame from "../../company/company.module.css";

export const metadata = createPageMetadata({
  path: "/datasets/explore",
  title: "Explore Dataset Samples",
  description:
    "Select a Dusker AI dataset, browse public sample tasks, and view their source on GitHub.",
});

export default async function ExploreDatasetsPage({
  searchParams,
}: {
  searchParams: Promise<{ dataset?: string | string[] }>;
}) {
  const { dataset } = await searchParams;
  const initialDatasetId = typeof dataset === "string" ? dataset : undefined;

  return (
    <div className={frame.frame}>
      <div className={`${frame.section} pb-8 pt-3`}>
        <Link
          href="/datasets"
          className="inline-flex min-h-11 items-center gap-2 rounded-control font-mono text-xs text-primary-ink hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span aria-hidden="true">←</span> All datasets
        </Link>
        <header className="grid gap-3 pb-5 pt-2 sm:grid-cols-2 sm:items-end">
          <div>
            <p className={frame.label}>DATASETS / PUBLIC SAMPLES</p>
            <h1 className="mt-4 text-balance text-[40px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[52px]">
              Task explorer.
            </h1>
          </div>
          <p className="max-w-lg text-base leading-7 text-muted-foreground">
            Choose a collection, search its tasks, and inspect the source on
            GitHub.
          </p>
        </header>
        <TaskBrowser
          key={initialDatasetId}
          initialDatasetId={initialDatasetId}
        />
      </div>
    </div>
  );
}
