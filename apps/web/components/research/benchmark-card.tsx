import {
  ArrowRight01Icon,
  SquareArrowOutUpRightIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export type BenchmarkEntry = {
  model: string;
  variant: string;
  /** 0–100 */
  score: number;
  iconColor: string;
};

export type Benchmark = {
  tag: string;
  title: string;
  /** Optional version chip, e.g. "v1.1" */
  version?: string;
  description: string;
  entries: BenchmarkEntry[];
  links: { label: string; href: string; primary?: boolean }[];
};

function RankBadge({ rank }: { rank: number }) {
  const style =
    rank === 1
      ? "bg-gradient-to-b from-[#fcd34d] to-[#b45309]"
      : rank === 2
        ? "bg-gradient-to-b from-[#e4e4e7] to-[#71717a]"
        : "bg-gradient-to-b from-[#fdba74] to-[#9a3412]";

  return (
    <span
      className={`grid size-6 shrink-0 place-items-center rounded-full font-mono text-[10px] font-semibold text-white ${style}`}
    >
      {rank}
    </span>
  );
}

export function BenchmarkCard({ benchmark }: { benchmark: Benchmark }) {
  return (
    <article className="flex flex-col rounded-md border border-[#dedede] bg-white p-6 sm:p-7">
      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#817b7e]">
        {benchmark.tag}
      </p>
      <h3 className="mt-3 text-xl font-medium leading-tight tracking-[-0.03em] sm:text-2xl">
        {benchmark.title}
        {benchmark.version ? (
          <span className="ml-2.5 inline-flex -translate-y-0.5 items-center rounded-full bg-[#f1f1ed] px-2.5 py-0.5 align-middle text-[11px] font-medium tracking-normal text-[#625d60]">
            {benchmark.version}
          </span>
        ) : null}
      </h3>
      <p className="mt-3 text-[15px] leading-6 text-[#686466]">
        {benchmark.description}
      </p>

      <div
        className="mt-6"
        role="table"
        aria-label={`${benchmark.title} leaderboard`}
      >
        <div
          role="row"
          className="flex items-center gap-3 border-b border-[#dedede] pb-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#817b7e]"
        >
          <span className="w-6 shrink-0 text-center">Rank</span>
          <span className="size-6 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">Model</span>
          <span className="w-12 shrink-0 text-right">Score</span>
        </div>

        {benchmark.entries.map((entry, index) => (
          <div
            key={entry.model}
            role="row"
            className="flex items-center gap-3 border-b border-[#dedede] py-3.5 last:border-b-0"
          >
            <RankBadge rank={index + 1} />
            <span
              aria-hidden="true"
              className="grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white"
              style={{ backgroundColor: entry.iconColor }}
            >
              {entry.model.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <p className="truncate text-sm font-medium">{entry.model}</p>
              </div>
              <p className="truncate text-xs text-[#817b7e]">{entry.variant}</p>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#f1f1ed]"
                role="meter"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={entry.score}
                aria-label={`${entry.model} score`}
              >
                <div
                  className="h-full rounded-full bg-[#123c67]"
                  style={{ width: `${entry.score}%` }}
                />
              </div>
            </div>
            <span className="w-12 shrink-0 text-right text-sm font-semibold tabular-nums">
              {entry.score.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-t border-[#dedede] pt-5">
        {benchmark.links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
              link.primary
                ? "bg-[#242124] text-white hover:bg-black"
                : "bg-[#f1f1ed] text-[#242124] hover:bg-[#eaeae4]"
            }`}
          >
            {link.label}
            <HugeiconsIcon
              icon={SquareArrowOutUpRightIcon}
              size={11}
              aria-hidden="true"
            />
          </a>
        ))}
      </div>
    </article>
  );
}
