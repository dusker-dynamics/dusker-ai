"use client";

import { motion } from "framer-motion";
import { useId } from "react";

// Fresh expert-network visual: a calm constellation — three experts per
// side connected by straight lines to the dark Dusker logo tile, with a
// few soft packets riding the lines. Lines brighten when the card is
// hovered.
const NODES = [
  { x: 110, y: 60 },
  { x: 110, y: 150 },
  { x: 110, y: 240 },
  { x: 530, y: 60 },
  { x: 530, y: 150 },
  { x: 530, y: 240 },
] as const;

const HUB = { x: 320, y: 150 };

export function NetworkVisual({ reduced }: { reduced: boolean | null }) {
  const rawId = useId().replaceAll(":", "");

  return (
    <div className="flex h-full items-center justify-center overflow-hidden bg-[linear-gradient(to_bottom,#f2f6f9_0%,#fafcfd_100%)] px-6 py-4 sm:min-h-[280px]">
      <svg
        viewBox="0 0 640 300"
        className="h-full w-full"
        fill="none"
        role="img"
        aria-label="Experts exchanging verified data with Dusker"
      >
        <defs>
          <radialGradient id={`${rawId}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#b8dcff" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#b8dcff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${rawId}-tile`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#26262a" />
            <stop offset="100%" stopColor="#131316" />
          </linearGradient>
        </defs>

        <ellipse cx={HUB.x} cy={HUB.y} rx={210} ry={110} fill={`url(#${rawId}-glow)`} />

        {/* Connection lines, drawn in on reveal, brighten on card hover */}
        {NODES.map((node, i) => (
          <motion.path
            key={i}
            d={`M ${node.x} ${node.y} L ${HUB.x} ${HUB.y}`}
            id={`${rawId}-line-${i}`}
            className={`transition-colors duration-300 ${
              i % 2 === 0
                ? "stroke-[#d4d4cf] group-hover:stroke-[#123c67]/55"
                : "stroke-[#e3e3dd] group-hover:stroke-[#123c67]/35"
            }`}
            strokeWidth={1.25}
            initial={reduced ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.8, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}

        {/* Packets riding the middle lines */}
        {!reduced ? (
          <>
            <Packet lineId={`${rawId}-line-1`} dur={3.8} begin={0.4} />
            <Packet lineId={`${rawId}-line-1`} dur={3.8} begin={2.3} reverse />
            <Packet lineId={`${rawId}-line-4`} dur={3.8} begin={1.4} reverse />
            <Packet lineId={`${rawId}-line-4`} dur={3.8} begin={3.1} />
          </>
        ) : null}

        {/* Expert nodes */}
        {NODES.map((node, i) => (
          <motion.g
            key={`node-${i}`}
            initial={reduced ? false : { opacity: 0, scale: 0.6 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.45, delay: 0.25 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          >
            <circle
              cx={node.x}
              cy={node.y}
              r={18}
              className="fill-white stroke-[#dcdcd6] transition-colors duration-300 group-hover:stroke-[#123c67]/60"
              strokeWidth={1.25}
            />
            <g className="fill-[#9b9598] transition-colors duration-300 group-hover:fill-[#123c67]" transform={`translate(${node.x} ${node.y})`}>
              <circle cx={0} cy={-3.4} r={3.8} />
              <path d="M -7 7.6 C -7 0.6 7 0.6 7 7.6 Z" />
            </g>
          </motion.g>
        ))}

        {/* Dusker hub tile */}
        <motion.g
          initial={reduced ? false : { opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        >
          <rect
            x={HUB.x - 44}
            y={HUB.y - 44}
            width={88}
            height={88}
            rx={22}
            fill={`url(#${rawId}-tile)`}
            stroke="rgba(255,255,255,0.16)"
            strokeWidth={1.25}
          />
          <image
            href="/brand/dusker-logo.png"
            x={HUB.x - 22}
            y={HUB.y - 22}
            width={44}
            height={43}
          />
        </motion.g>
      </svg>
    </div>
  );
}

/** Soft packet travelling along a line via SMIL animateMotion. */
function Packet({
  lineId,
  dur,
  begin,
  reverse = false,
}: {
  lineId: string;
  dur: number;
  begin: number;
  reverse?: boolean;
}) {
  return (
    <g>
      <circle r={5} fill="#b8dcff" opacity={0.5} />
      <circle r={2} fill="#123c67" />
      <animateMotion
        dur={`${dur}s`}
        begin={`${begin}s`}
        repeatCount="indefinite"
        keyPoints={reverse ? "1;0" : "0;1"}
        keyTimes="0;1"
        calcMode="linear"
      >
        <mpath href={`#${lineId}`} />
      </animateMotion>
    </g>
  );
}
