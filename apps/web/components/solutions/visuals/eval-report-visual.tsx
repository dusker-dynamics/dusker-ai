"use client";

import {
  SvgScene,
  CheckMark,
  MotionPacket,
  SceneResult,
  type VisualProps,
} from "./svg-scene";
import s from "./svg-scenes.module.css";

export function EvalReportVisual({ reduced }: VisualProps) {
  return (
    <SvgScene
      title="From trace to explanation"
      reduced={reduced}
      stages={["Trace", "Review", "Explain"]}
      description="An illustrative delivery-address task is reviewed against evidence-linked criteria. The tool call and saved address pass; an incomplete response is flagged for human review."
      caption="See what failed, the evidence, and where to intervene."
    >
      <rect x="24" y="28" width="432" height="58" rx="8" className={s.panel} />
      <text x="40" y="51" className={s.meta}>
        TASK / UPDATE DELIVERY ADDRESS
      </text>
      <text x="40" y="73" className={s.nodeTitle}>
        Order #1042 → 18 Cedar Lane
      </text>
      <path d="M240 86V108H124V128M240 108H350V128" className={s.flow} />
      <rect
        x="24"
        y="128"
        width="196"
        height="148"
        rx="8"
        className={s.panel}
      />
      <text x="40" y="154" className={s.label}>
        AGENT TRACE
      </text>
      <path d="M48 180V242" className={s.wire} />
      {[
        { y: 184, title: "order.get", sub: "E1 · not dispatched" },
        { y: 236, title: "order.update", sub: "E2 · address saved" },
      ].map((row) => (
        <g key={row.title}>
          <circle cx="48" cy={row.y} r="4" className={s.blueFill} />
          <text x="62" y={row.y + 4} className={s.nodeTitle}>
            {row.title}
          </text>
          <text x="62" y={row.y + 23} className={s.meta}>
            {row.sub}
          </text>
        </g>
      ))}
      <rect
        x="244"
        y="128"
        width="212"
        height="148"
        rx="8"
        className={s.panel}
      />
      <text x="260" y="154" className={s.label}>
        REVIEW RUBRIC
      </text>
      {["Eligible order", "Address saved", "Complete reply"].map((label, i) => (
        <g key={label}>
          {i === 2 && (
            <rect
              x="252"
              y="236"
              width="196"
              height="32"
              rx="5"
              className={s.softOrange}
            />
          )}
          <text x="260" y={187 + i * 34} fontSize="14">
            {label}
          </text>
          <CheckMark x={432} y={182 + i * 34} warning={i === 2} />
        </g>
      ))}
      <path
        d="M256 167H444"
        className={`${s.blueLine} ${s.scan}`}
        opacity="0.18"
      />
      <MotionPacket
        points={[
          [124, 86],
          [124, 108],
          [240, 108],
          [350, 108],
          [350, 128],
        ]}
      />
      <SceneResult>
        <rect
          x="100"
          y="296"
          width="280"
          height="30"
          rx="15"
          className={s.softOrange}
        />
        <text x="240" y="316" textAnchor="middle" className={s.meta}>
          Human review · missing order reference
        </text>
      </SceneResult>
    </SvgScene>
  );
}
