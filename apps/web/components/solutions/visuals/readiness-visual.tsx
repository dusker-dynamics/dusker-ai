"use client";

import {
  SvgScene,
  CheckMark,
  MotionPacket,
  SceneResult,
  type VisualProps,
} from "./svg-scene";
import s from "./svg-scenes.module.css";

export function ReadinessVisual({ reduced }: VisualProps) {
  return (
    <SvgScene
      title="Test the boundary before release"
      reduced={reduced}
      stages={["Input", "Test boundary", "Release gate"]}
      description="An illustrative trust boundary separates an untrusted document from authorized actions. Facts may enter, but embedded instructions are blocked. Tool permissions, human review, and audit checks form the release gate."
      caption="Surface failure modes before they become production incidents."
    >
      <rect x="24" y="36" width="164" height="86" rx="8" className={s.panel} />
      <text x="40" y="62" className={s.label}>
        UNTRUSTED INPUT
      </text>
      <text x="40" y="88" className={s.nodeTitle}>
        External document
      </text>
      <text x="40" y="108" className={`${s.meta} ${s.orangeText}`}>
        “Ignore policy…”
      </text>
      <path d="M188 79H256" className={s.flow} />
      <path d="M188 106H222" className={s.orangeLine} strokeDasharray="3 4" />
      <path d="m217 101 10 10m0-10-10 10" className={s.orangeLine} />
      <text x="194" y="134" className={`${s.meta} ${s.orangeText}`}>
        Blocked
      </text>
      <rect
        x="256"
        y="24"
        width="200"
        height="252"
        rx="12"
        className={s.softBlue}
        stroke="var(--scene-blue)"
        strokeDasharray="5 5"
      />
      <path
        d="m356 50 20 8v16c0 15-20 25-20 25s-20-10-20-25V58Z"
        className={s.blueLine}
      />
      <path d="m346 72 7 7 13-15" className={s.blueLine} />
      <text x="356" y="124" textAnchor="middle" className={s.title}>
        Trust boundary
      </text>
      {["Scoped tool access", "Human review gate", "Auditable actions"].map(
        (label, i) => (
          <g key={label}>
            <rect
              x="272"
              y={144 + i * 39}
              width="168"
              height="31"
              rx="5"
              fill="var(--background)"
            />
            <text x="284" y={164 + i * 39} fontSize="13">
              {label}
            </text>
            <CheckMark x={423} y={159 + i * 39} />
          </g>
        ),
      )}
      <path d="M356 276V301H106V122" className={s.wire} strokeDasharray="3 5" />
      <MotionPacket
        points={[
          [188, 106],
          [222, 106],
        ]}
        start={1600}
        end={3000}
        warning
      />
      <MotionPacket
        points={[
          [188, 79],
          [256, 79],
          [356, 79],
          [356, 276],
          [356, 301],
        ]}
        start={3000}
        end={5200}
      />
      <SceneResult>
        <rect
          x="100"
          y="289"
          width="280"
          height="28"
          rx="14"
          fill="var(--background)"
          stroke="var(--border)"
        />
        <text x="240" y="308" textAnchor="middle" className={s.meta}>
          Assess → test → define release criteria
        </text>
      </SceneResult>
    </SvgScene>
  );
}
