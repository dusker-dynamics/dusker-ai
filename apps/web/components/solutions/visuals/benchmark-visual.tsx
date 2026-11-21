"use client";

import {
  SvgScene,
  MotionPacket,
  SceneResult,
  type VisualProps,
} from "./svg-scene";
import s from "./svg-scenes.module.css";

export function BenchmarkVisual({ reduced }: VisualProps) {
  return (
    <SvgScene
      title="A repeatable measurement system"
      reduced={reduced}
      stages={["Tasks", "Execute", "Compare"]}
      description="Illustrative diagram. Three real-world tasks feed a shared evaluation harness, producing comparable baseline and candidate scores. Animated connections show task execution."
      caption="Same tasks. Same harness. A meaningful comparison."
    >
      <text x="24" y="44" className={s.label}>
        TASK SUITE
      </text>
      <text x="174" y="44" className={s.label}>
        EXECUTION
      </text>
      <text x="338" y="44" className={s.label}>
        RESULTS
      </text>
      {["Tool use", "Reasoning", "Workflows"].map((task, i) => (
        <g key={task}>
          <rect
            x="24"
            y={70 + i * 68}
            width="120"
            height="48"
            rx="7"
            className={s.panel}
          />
          <text x="38" y={99 + i * 68} className={s.nodeTitle}>
            {task}
          </text>
          <path d={`M144 ${94 + i * 68}H157V162H174`} className={s.wire} />
        </g>
      ))}
      <path
        d="M144 94H157V162H174M144 230H157V162H174M290 162H320"
        className={s.flow}
      />
      <rect
        x="174"
        y="112"
        width="116"
        height="100"
        rx="10"
        className={s.softBlue}
        stroke="var(--scene-blue)"
        strokeWidth="1"
      />
      <path
        d="m214 138-8 8 8 8m36-16 8 8-8 8m-13-21-10 26"
        className={s.blueLine}
      />
      <text x="232" y="184" textAnchor="middle" className={s.nodeTitle}>
        Harness
      </text>
      <SceneResult>
        <rect
          x="320"
          y="70"
          width="136"
          height="184"
          rx="9"
          className={s.panel}
        />
        <text x="336" y="98" className={s.meta}>
          PASS@1
        </text>
        <text x="336" y="128" className={s.nodeTitle}>
          Baseline
        </text>
        <rect
          x="336"
          y="141"
          width="100"
          height="7"
          rx="3.5"
          className={s.softOrange}
        />
        <rect
          x="336"
          y="141"
          width="58"
          height="7"
          rx="3.5"
          className={s.orangeFill}
        />
        <text x="336" y="183" className={s.nodeTitle}>
          Candidate
        </text>
        <rect
          x="336"
          y="196"
          width="100"
          height="7"
          rx="3.5"
          className={s.softBlue}
        />
        <rect
          x="336"
          y="196"
          width="84"
          height="7"
          rx="3.5"
          className={`${s.blueFill} ${s.grow}`}
        />
        <text x="336" y="235" className={`${s.meta} ${s.blueText}`}>
          Comparable scores
        </text>
      </SceneResult>
      <MotionPacket
        points={[
          [144, 94],
          [157, 94],
          [157, 162],
          [232, 162],
          [320, 162],
        ]}
      />
      <path d="M24 286H456" className={s.rule} />
      <circle cx="32" cy="308" r="3" className={s.blueFill} />
      <text x="44" y="312" className={s.meta}>
        Versioned tasks
      </text>
      <text x="282" y="312" className={s.meta}>
        Reproducible runs
      </text>
    </SvgScene>
  );
}
