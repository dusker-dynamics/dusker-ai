import Link from "next/link";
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
            href={`/datasets/explore?dataset=${dataset.id}`}
            className={s.folder}
          >
            <span className={s.tab}>{dataset.name}</span>
            <div className={s.body}>
              <h3>
                {labels[dataset.id] ?? dataset.name}{" "}
                <span aria-hidden="true">↗</span>
              </h3>
              <p>{dataset.description}</p>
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
