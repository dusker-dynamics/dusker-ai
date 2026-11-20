import Link from "next/link";
import { TaskBrowser } from "@/components/datasets/task-browser";
import { createPageMetadata } from "@/lib/seo";
import styles from "@/components/datasets/datasets.module.css";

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
    <div
      className={`${styles.page} overflow-x-clip bg-background text-foreground`}
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-6 sm:px-8 sm:pt-8 lg:px-10">
        <Link
          href="/datasets"
          className="inline-flex min-h-11 items-center gap-2 rounded-control font-mono text-xs text-primary-ink hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span aria-hidden="true">←</span> All datasets
        </Link>
        <header
          className={`${styles.hero} mb-8 grid gap-6 pb-8 pt-8 sm:pb-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-16`}
        >
          <div>
            <p className="font-mono text-xs text-muted-foreground">
              Public samples
            </p>
            <h1 className="mt-4 text-balance text-[40px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[52px]">
              A closer look at the data.
            </h1>
          </div>
          <p className="max-w-lg text-base leading-7 text-muted-foreground">
            Explore real tasks from our public collections. Choose a dataset and
            open any task on GitHub to inspect its source.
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
