"use client";

import {
  SvgScene,
  MotionPacket,
  SceneResult,
  type VisualProps,
} from "./svg-scene";
import s from "./svg-scenes.module.css";

export function TrainingCurveVisual({ reduced }: VisualProps) {
  return (
    <SvgScene
      title="Optimize for the tasks you haven’t seen"
      reduced={reduced}
      stages={["Baseline", "Train", "Select checkpoint"]}
      description="Illustrative, not measured, learning curves. Training reward keeps rising while held-out reward peaks at checkpoint six, then declines. Checkpoint six is selected for its generalization rather than its training score."
      caption="Choose the checkpoint that generalizes, not just the best training score."
    >
      <text x="24" y="35" className={s.label}>
        NORMALIZED REWARD
      </text>
      <SceneResult>
        <rect
          x="270"
          y="48"
          width="104"
          height="24"
          rx="12"
          className={s.softBlue}
        />
        <text
          x="322"
          y="64"
          textAnchor="middle"
          className={`${s.meta} ${s.blueText}`}
        >
          Selected · 6
        </text>
      </SceneResult>
      {[
        { y: 88, label: "1.0" },
        { y: 164, label: "0.5" },
        { y: 240, label: "0.0" },
      ].map((tick) => (
        <g key={tick.label}>
          <path
            d={`M52 ${tick.y}H444`}
            className={s.rule}
            strokeDasharray="3 5"
          />
          <text x="24" y={tick.y + 4} className={s.axis}>
            {tick.label}
          </text>
        </g>
      ))}
      <path
        d="M322 78V240"
        stroke="var(--scene-blue)"
        strokeDasharray="3 5"
        opacity="0.5"
      />
      <path
        d="M52 224C98 220 111 195 150 177S218 127 250 115 293 93 322 85 404 64 444 58"
        pathLength="1"
        className={`${s.orangeLine} ${s.draw}`}
      />
      <path
        d="M52 231C98 225 111 211 150 191S218 158 250 146 293 134 322 131 406 147 444 173"
        pathLength="1"
        className={`${s.blueLine} ${s.draw}`}
      />
      <MotionPacket
        points={[
          [52, 231],
          [98, 219],
          [150, 191],
          [218, 158],
          [250, 146],
          [293, 134],
          [322, 131],
        ]}
      />
      <SceneResult>
        <circle
          cx="322"
          cy="131"
          r="13"
          className={`${s.softBlue} ${s.pulse}`}
        />
        <circle
          cx="322"
          cy="131"
          r="5"
          fill="var(--background)"
          stroke="var(--scene-blue)"
          strokeWidth="2"
        />
      </SceneResult>
      {[
        { x: 52, label: "0" },
        { x: 142, label: "2" },
        { x: 232, label: "4" },
        { x: 322, label: "6" },
        { x: 432, label: "8" },
      ].map((tick) => (
        <text
          key={tick.label}
          x={tick.x}
          y="262"
          textAnchor="middle"
          className={s.axis}
        >
          {tick.label}
        </text>
      ))}
      <text x="248" y="284" textAnchor="middle" className={s.meta}>
        TRAINING CHECKPOINT
      </text>
      <path d="M52 313H76" className={s.orangeLine} />
      <text x="85" y="317" className={s.meta}>
        Training
      </text>
      <path d="M252 313H276" className={s.blueLine} />
      <text x="285" y="317" className={s.meta}>
        Held-out tasks
      </text>
    </SvgScene>
  );
}
