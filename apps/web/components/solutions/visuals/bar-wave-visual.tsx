"use client";

import { SvgScene, type VisualProps } from "./svg-scene";
import s from "./svg-scenes.module.css";

export function BarWaveVisual({ reduced }: VisualProps) {
  return (
    <SvgScene
      title="Human demonstrations → robot policies"
      reduced={reduced}
      description="Illustrative robotic pick-and-place workspace. A robot arm follows a demonstrated trajectory between an object and a target. Aligned motion signals below represent an episode captured, curated, and evaluated for learning."
      caption="Capture the motion. Verify the episode. Train and evaluate."
    >
      <text x="24" y="34" className={s.label}>
        PICK & PLACE / DEMONSTRATION
      </text>
      <path d="m52 208 179-76 202 81-178 79Z" className={s.softBlue} />
      <path
        d="m52 208 179-76 202 81-178 79Zm60-25 203 81m-144-106 203 81M112 232l179-76m-119 101 179-76"
        className={s.rule}
      />
      <ellipse
        cx="184"
        cy="230"
        rx="40"
        ry="16"
        fill="var(--background)"
        stroke="var(--border-strong)"
      />
      <path
        d="M160 227v-14c0-12 48-12 48 0v14"
        fill="var(--background)"
        stroke="var(--border-strong)"
      />
      <g className={s.robot}>
        <path
          d="m184 218 35-94 91 20"
          stroke="var(--background)"
          strokeWidth="23"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="m184 218 35-94 91 20"
          stroke="var(--scene-blue)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="184"
          cy="218"
          r="11"
          fill="var(--background)"
          stroke="var(--scene-blue)"
          strokeWidth="3"
        />
        <circle
          cx="219"
          cy="124"
          r="12"
          fill="var(--background)"
          stroke="var(--scene-blue)"
          strokeWidth="3"
        />
        <circle
          cx="310"
          cy="144"
          r="9"
          fill="var(--background)"
          stroke="var(--scene-blue)"
          strokeWidth="3"
        />
        <path
          d="M310 154v15m-11 0v13h5m17-13v13h-5m-17-13h22"
          className={s.blueLine}
        />
      </g>
      <path
        d="M290 213Q338 125 391 203"
        className={s.orangeLine}
        strokeDasharray="4 5"
      />
      <path d="m384 201 8 4 2-9" className={s.orangeLine} />
      <path
        d="m276 208 15-7 15 7v19l-15 7-15-7Zm0 0 15 7 15-7m-15 7v19"
        fill="var(--scene-orange-soft)"
        stroke="var(--scene-orange)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <ellipse
        cx="391"
        cy="220"
        rx="22"
        ry="9"
        stroke="var(--scene-orange)"
        strokeDasharray="3 3"
      />
      <text x="332" y="102" className={s.meta}>
        Trajectory
      </text>
      <path d="M24 280H456" className={s.rule} />
      <text x="24" y="305" className={s.meta}>
        EPISODE
      </text>
      <path
        d="M108 300h24c16 0 16-12 32-12s16 24 32 24 16-24 32-24 16 12 32 12h24c16 0 16-12 32-12s16 24 32 24h24"
        className={`${s.blueLine} ${s.signal}`}
      />
      <text x="24" y="329" className={s.meta}>
        Reach
      </text>
      <text x="160" y="329" className={s.meta}>
        Grasp
      </text>
      <text x="282" y="329" className={s.meta}>
        Transfer
      </text>
      <text x="412" y="329" textAnchor="end" className={s.meta}>
        Release
      </text>
    </SvgScene>
  );
}
