import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { File01Icon } from "@hugeicons/core-free-icons";
import { sampleDatasets } from "@/lib/dataset-samples";
import s from "./collection-shelf.module.css";

const labels: Record<string, string> = {
  "swe-bench": "Repository engineering",
  "terminal-bench": "Terminal workflows",
  "terminal-bench-v2": "Systems & security",
  "tb-4": "Long-horizon agents",
};

export function CollectionShelf() {
  return (
    <>
      <div className={s.shelf}>
        {sampleDatasets.map((dataset) => (
          <Link
            key={dataset.id}
            className={s.folder}
            href={`/datasets/explore?dataset=${dataset.id}`}
          >
            <span className={s.tab}>
              {dataset.tasks.length}{" "}
              {dataset.tasks.length === 1 ? "sample" : "samples"}
            </span>
            <div className={s.body}>
              <small>{dataset.name}</small>
              <h3>
                {labels[dataset.id]} <span aria-hidden="true">↗</span>
              </h3>
              <p>{dataset.description}</p>
              <div className={s.example}>
                <HugeiconsIcon icon={File01Icon} size={19} aria-hidden="true" />
                <div>
                  <small>Sample task</small>
                  {dataset.tasks[0]?.name}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <p className={s.note}>
        Dusker-authored tasks. Not official benchmark suite members.
      </p>
    </>
  );
}
