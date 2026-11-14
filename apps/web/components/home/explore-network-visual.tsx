"use client";

import { motion } from "framer-motion";

const NODES = [
  { x: 80, y: 70 },
  { x: 80, y: 210 },
  { x: 210, y: 40 },
  { x: 210, y: 240 },
  { x: 340, y: 70 },
  { x: 340, y: 210 },
] as const;

export function NetworkVisual({ reduced }: { reduced: boolean | null }) {
  return (
    <div className="flex h-full items-center justify-center px-6">
      <motion.svg
        viewBox="0 0 420 280"
        className="h-full w-full max-w-[420px]"
        fill="none"
        role="img"
        aria-label="A network of experts connected to Dusker"
        initial={reduced ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
      >
        {NODES.map((node) => (
          <g key={`${node.x}-${node.y}`}>
            <path d={`M ${node.x} ${node.y} L 210 140`} className="stroke-border-strong" />
            <circle cx={node.x} cy={node.y} r={21} className="fill-background stroke-border-strong" />
            <g transform={`translate(${node.x} ${node.y})`} className="stroke-primary-ink" strokeWidth={1.5}>
              <circle cy={-5} r={5} />
              <path d="M -9 10 C -9 -1 9 -1 9 10" />
            </g>
          </g>
        ))}
        <rect x={178} y={108} width={64} height={64} rx={4} className="fill-foreground" />
        <image href="/brand/dusker-logo.png" x={193} y={123} width={34} height={33} />
      </motion.svg>
    </div>
  );
}
