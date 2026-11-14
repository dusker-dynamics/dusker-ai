"use client";

import { motion } from "framer-motion";
import ProgressiveBlur from "@/components/pixel-perfect/progressive-blur";
import { softMask } from "./soft-mask";

export function TrainingCurveVisual({ reduced }: { reduced: boolean | null }) {
  const id = "rl-area";
  return (
    <div className="relative flex min-h-[240px] flex-1 items-center justify-center overflow-hidden bg-[linear-gradient(to_bottom,#eaf4fd_0%,#f5faff_58%,#ffffff_100%)] px-5 py-8">
      <div className="relative w-full max-w-[320px]" style={softMask}>
        <div className="overflow-hidden rounded-lg border border-[#e2e2dc] bg-white p-4 shadow-[0_20px_50px_rgb(36_33_36/0.08)]">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#8a8587]">
              Reward curve
            </p>
            <span className="font-mono text-[7px] uppercase tracking-[0.08em] text-[#476127]">
              +28.4% held-out
            </span>
          </div>

          <div className="relative mt-3 h-24">
            <svg
              viewBox="0 0 220 90"
              preserveAspectRatio="none"
              className="h-full w-full"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a9d2ff" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#a9d2ff" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[22, 46, 70].map((y) => (
                <path
                  key={y}
                  d={`M4 ${y}H216`}
                  stroke="#e8e8e3"
                  strokeDasharray="3 6"
                />
              ))}
              <path d="M112 10V82" stroke="#d9d9d3" strokeDasharray="3 5" />
              <path
                d="M8 74C50 72 80 66 112 58C150 48 176 30 210 16V82H8Z"
                fill={`url(#${id})`}
              />
              <motion.path
                d="M8 74C50 72 80 66 112 58C150 48 176 30 210 16"
                stroke="#123c67"
                strokeWidth="2"
                strokeLinecap="round"
                initial={reduced ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.circle
                cx="210"
                cy="16"
                r="4"
                fill="#a9d2ff"
                stroke="#123c67"
                strokeWidth="2"
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
                initial={reduced ? false : { scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 1, type: "spring", stiffness: 220 }}
              />
            </svg>

            <span className="absolute bottom-0 left-0 font-mono text-[7px] uppercase tracking-[0.1em] text-[#8a8587]">
              SFT
            </span>
            <span className="absolute bottom-0 right-0 font-mono text-[7px] uppercase tracking-[0.1em] text-[#123c67]">
              RL
            </span>
          </div>
        </div>
      </div>
      <ProgressiveBlur />
    </div>
  );
}
