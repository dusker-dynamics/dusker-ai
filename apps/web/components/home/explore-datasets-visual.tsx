"use client";

import { motion, useReducedMotion } from "framer-motion";

// Datasets visual: a calm waveform of rounded bars rising out of the
// baseline, staggered on reveal, then at rest. Ink bars with sky accents
// tie into the research legend.
const BARS = 29;
const INK = "#242124";
const SKY = "#b8dcff";

export function DatasetsVisual({ reduced }: { reduced: boolean | null }) {
  const accent = (i: number) => i === 6 || i === 14 || i === 22;

  return (
    <div className="flex h-full items-end justify-center overflow-hidden bg-[linear-gradient(to_bottom,#fafaf8_0%,#f3f3ee_100%)] px-8 py-6 sm:min-h-[300px]">
      <svg viewBox="0 0 640 300" className="h-full w-full" fill="none" role="img" aria-label="Waveform of dataset records">
        {Array.from({ length: BARS }).map((_, i) => {
          // Bell-shaped waveform across the card. Rounded so SSR and
          // client output match exactly (avoids hydration mismatches).
          const h = Math.round(22 + 210 * Math.pow(Math.sin((Math.PI * i) / (BARS - 1)), 1.2));
          const x = Math.round(12 + i * 22.3);

          return (
            <motion.rect
              key={i}
              x={x}
              y={262 - h}
              width={9}
              height={h}
              rx={4.5}
              fill={accent(i) ? SKY : INK}
              initial={reduced ? false : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.6, delay: 0.1 + i * 0.02, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformBox: "fill-box", transformOrigin: "center bottom" }}
            />
          );
        })}

        {/* Baseline */}
        <motion.line
          x1={12}
          y1={262.5}
          x2={632}
          y2={262.5}
          className="stroke-[#dcdcd6]"
          strokeWidth={1}
          initial={reduced ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </div>
  );
}
