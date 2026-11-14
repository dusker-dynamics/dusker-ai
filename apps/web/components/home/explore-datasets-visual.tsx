"use client";

import { motion } from "framer-motion";

const RECORDS = [
  [60, 80, 110, 65, 90],
  [95, 55, 130, 90, 60],
  [75, 110, 65, 120, 85],
] as const;

export function DatasetsVisual({ reduced }: { reduced: boolean | null }) {
  return (
    <div className="flex h-full items-center justify-center px-6">
      <motion.svg
        viewBox="0 0 420 280"
        className="h-full w-full max-w-[420px]"
        fill="none"
        role="img"
        aria-label="Structured dataset records arranged in three layers"
        initial={reduced ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
      >
        {RECORDS.map((widths, index) => (
          <g key={index} transform={`translate(${55 + index * 22} ${40 + index * 37})`}>
            <rect width={265} height={130} rx={3} className="fill-background stroke-border-strong" />
            <path d="M 0 31 H 265" className="stroke-border" />
            <rect x={17} y={13} width={47} height={5} className="fill-primary-ink" />
            {widths.map((width, row) => (
              <g key={row}>
                <rect x={17} y={45 + row * 15} width={5} height={5} className="fill-primary-ink" />
                <path d={`M 34 ${48 + row * 15} H ${34 + width}`} className="stroke-border-strong" strokeWidth={3} />
              </g>
            ))}
          </g>
        ))}
      </motion.svg>
    </div>
  );
}
