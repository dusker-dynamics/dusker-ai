"use client";

import {
  SvgScene,
  CheckMark,
  MotionPacket,
  SceneResult,
  type VisualProps,
} from "./svg-scene";
import s from "./svg-scenes.module.css";

const suites = ["Tool use", "Reasoning", "Retrieval", "Browser"];

export function RegressionBoardVisual({ reduced }: VisualProps) {
  return (
    <SvgScene
      title="Every release earns its way out"
      reduced={reduced}
      stages={["Build", "Run suites", "Gate rollout"]}
      description="Illustrative release matrix. Tool use, reasoning, retrieval, and browser suites are compared across four builds. A browser regression in the candidate blocks rollout rather than silently reaching production."
      caption="Compare releases. Catch regressions. Hold the rollout."
    >
      <text x="24" y="40" className={s.label}>
        REGRESSION SUITES
      </text>
      <rect
        x="367"
        y="52"
        width="65"
        height="219"
        rx="8"
        className={s.softBlue}
      />
      {["v1.0", "v1.1", "v1.2", "Next"].map((label, i) => (
        <text
          key={label}
          x={190 + i * 70}
          y="76"
          textAnchor="middle"
          className={s.meta}
        >
          {label}
        </text>
      ))}
      {suites.map((suite, row) => (
        <g key={suite}>
          <text x="24" y={115 + row * 44} className={s.nodeTitle}>
            {suite}
          </text>
          <path d={`M24 ${132 + row * 44}H444`} className={s.rule} />
          {[0, 1, 2, 3].map((col) => (
            <g key={col}>
              <rect
                x={165 + col * 70}
                y={92 + row * 44}
                width="50"
                height="30"
                rx="5"
                className={row === 3 && col === 3 ? s.softOrange : s.softBlue}
              />
              <CheckMark
                x={190 + col * 70}
                y={107 + row * 44}
                warning={row === 3 && col === 3}
              />
            </g>
          ))}
        </g>
      ))}
      <path d="M400 266V288H302" className={s.flow} />
      <MotionPacket
        points={[
          [400, 76],
          [400, 107],
          [400, 151],
          [400, 195],
          [400, 239],
          [400, 288],
          [302, 288],
        ]}
        warning
      />
      <SceneResult>
        <rect
          x="24"
          y="286"
          width="432"
          height="40"
          rx="8"
          className={s.softOrange}
        />
        <circle
          cx="44"
          cy="306"
          r="4"
          className={`${s.orangeFill} ${s.pulse}`}
        />
        <text x="58" y="311" className={s.nodeTitle}>
          Rollout held
        </text>
        <text x="442" y="310" textAnchor="end" className={s.meta}>
          Browser · repeated submit
        </text>
      </SceneResult>
    </SvgScene>
  );
}
