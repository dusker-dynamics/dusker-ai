"use client";

import {
  SvgScene,
  DiagramNode,
  CheckMark,
  MotionPacket,
  SceneResult,
  type VisualProps,
} from "./svg-scene";
import s from "./svg-scenes.module.css";

export function AgentRunVisual({ reduced }: VisualProps) {
  return (
    <SvgScene
      title="A workflow, not just a chatbot"
      reduced={reduced}
      stages={["Request", "Authorize", "Record"]}
      description="An illustrative refund request moves through policy checks and scoped tools. A human approval gate authorizes the action, and the outcome is recorded in an audit trail."
      caption="Connect tools, enforce policy, and keep people in control."
    >
      <DiagramNode
        x={24}
        y={32}
        width={178}
        title="Refund request"
        subtitle="Duplicate charge"
      />
      <DiagramNode
        x={278}
        y={32}
        width={178}
        title="Policy checks"
        subtitle="Eligible · scoped"
        accent
      />
      <path d="M202 64H278M367 96V130H240V154" className={s.wire} />
      <path d="M202 64H278M367 96V130H240V154" className={s.flow} />
      <rect
        x="120"
        y="154"
        width="240"
        height="70"
        rx="10"
        className={s.softBlue}
        stroke="var(--scene-blue)"
      />
      <circle
        cx="151"
        cy="189"
        r="14"
        className={`${s.blueFill} ${s.pulse}`}
        opacity="0.12"
      />
      <circle
        cx="151"
        cy="184"
        r="4"
        stroke="var(--scene-blue)"
        strokeWidth="1.5"
      />
      <path
        d="M143 198v-2a8 8 0 0 1 16 0v2"
        className={s.blueLine}
        strokeWidth="1.5"
      />
      <text x="176" y="185" className={s.nodeTitle}>
        Human approval
      </text>
      <text x="176" y="205" className={s.meta}>
        Evidence before action
      </text>
      <path d="M240 224V245H113V266M240 245H367V266" className={s.flow} />
      <MotionPacket
        points={[
          [202, 64],
          [367, 64],
          [367, 130],
          [240, 130],
          [240, 154],
        ]}
        start={1600}
        end={3800}
      />
      <MotionPacket
        points={[
          [240, 224],
          [240, 245],
          [367, 245],
          [367, 266],
        ]}
        start={3800}
        end={5200}
      />
      <SceneResult>
        <DiagramNode
          x={24}
          y={266}
          width={178}
          title="Execute refund"
          subtitle="Approved tool action"
        />
        <DiagramNode
          x={278}
          y={266}
          width={178}
          title="Audit trail"
          subtitle="Policy · receipt"
        />
        <CheckMark x={183} y={289} />
        <CheckMark x={437} y={289} />
      </SceneResult>
    </SvgScene>
  );
}
