"use client";

import { useReducedMotion } from "motion/react";
import { SvgScene } from "./svg-scene";
import { getPickAndSortFrame, sortItems } from "./pick-and-sort";
import s from "./svg-scenes.module.css";

const phases = ["Reach", "Grasp", "Transfer", "Release"];

function Ball({ color, label }: { color: string; label: string }) {
  return (
    <>
      <circle r="10" fill={color} stroke="var(--background)" strokeWidth="2" />
      <text
        y="3.5"
        textAnchor="middle"
        style={{ fill: "var(--background)", fontSize: 10, fontWeight: 600 }}
      >
        {label}
      </text>
    </>
  );
}

function PickAndSortDiagram({ elapsed }: { elapsed: number }) {
  const frame = getPickAndSortFrame(elapsed);
  const arm = `M${frame.shoulder.x} ${frame.shoulder.y}L${frame.elbow.x} ${frame.elbow.y}L${frame.wrist.x} ${frame.wrist.y}`;
  const status = frame.resetting
    ? "Replenish tray"
    : frame.phase < 0
      ? "Return home"
      : phases[frame.phase];

  return (
    <>
      <text x="24" y="30" className={s.label}>
        PICK & SORT / DEMONSTRATION
      </text>
      <text x="456" y="51" textAnchor="end" className={s.meta}>
        {String(frame.index + 1).padStart(2, "0")} / 03 · {status}
      </text>

      <rect
        x="24"
        y="68"
        width="432"
        height="192"
        rx="12"
        fill="var(--scene-blue-soft)"
        stroke="var(--border)"
      />
      <text x="48" y="91" className={s.meta}>
        INPUT TRAY
      </text>
      <text x="310" y="91" className={s.meta}>
        SORTED OUTPUT
      </text>
      <path
        d="M46 226H197L189 244H54Z"
        fill="var(--background)"
        stroke="var(--border-strong)"
      />
      {sortItems.map((item, index) => (
        <g key={item.label}>
          <ellipse
            cx={item.sourceX}
            cy="229"
            rx="13"
            ry="3"
            fill="var(--border)"
          />
          <path
            d={`M${item.binX - 23} 211v36q0 7 7 7h32q7 0 7-7v-36`}
            fill="var(--background)"
            stroke={item.color}
            strokeWidth="2"
          />
          <ellipse
            cx={item.binX}
            cy="211"
            rx="23"
            ry="6"
            stroke={item.color}
            strokeWidth="2"
          />
          <text x={item.binX} y="273" textAnchor="middle" className={s.meta}>
            {item.label}
          </text>
          <g
            transform={`translate(${item.sourceX} 215)`}
            opacity={frame.balls[index]!.tray}
          >
            <Ball color={item.color} label={item.label} />
          </g>
          <g
            transform={`translate(${item.binX} ${frame.balls[index]!.y})`}
            opacity={frame.balls[index]!.bin}
          >
            <Ball color={item.color} label={item.label} />
          </g>
        </g>
      ))}

      <path
        d={`M${frame.item.sourceX} 215V130Q${frame.item.sourceX} 100 ${frame.item.sourceX + 30} 100H${frame.item.binX - 30}Q${frame.item.binX} 100 ${frame.item.binX} 130V190`}
        stroke="var(--scene-orange)"
        strokeWidth="1.5"
        strokeDasharray="3 5"
        strokeDashoffset={-frame.time / 60}
        opacity={frame.phase === 2 ? 0.65 : 0.12}
      />

      <path
        d="M222 245h36l9 13h-54Z"
        fill="var(--background)"
        stroke="var(--border-strong)"
        strokeWidth="2"
      />
      <path
        d={arm}
        stroke="var(--background)"
        strokeWidth="22"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={arm}
        stroke="var(--scene-blue)"
        strokeWidth="13"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[frame.shoulder, frame.elbow, frame.wrist].map((joint, index) => (
        <circle
          key={index}
          cx={joint.x}
          cy={joint.y}
          r={index === 2 ? 7 : 10}
          fill="var(--background)"
          stroke="var(--scene-blue)"
          strokeWidth="3"
        />
      ))}

      {/* The payload and gripper share one transform: no simulated hovering. */}
      <g
        transform={`translate(${frame.wrist.x} ${frame.wrist.y})`}
        data-gripper="true"
      >
        <path
          d={`M0 7v5m-${frame.jaw} 0h${frame.jaw * 2}m-${frame.jaw * 2} 0v18h4m${frame.jaw * 2 - 4} -18v18h-4`}
          className={s.blueLine}
        />
        {frame.carried && (
          <g transform="translate(0 25)" data-payload="true">
            <Ball color={frame.item.color} label={frame.item.label} />
          </g>
        )}
      </g>

      <text x="24" y="289" className={s.meta}>
        EPISODE
      </text>
      <path
        d="M96 285h20l8-5 12 10 12-15 12 10h34l8-5 12 10 12-15 12 10h34l8-5 12 10 12-15 12 10h34l8-5 12 10 12-15 12 10h18"
        className={s.rule}
      />
      <circle
        cx={96 + frame.progress * 336}
        cy="285"
        r="3"
        fill={frame.item.color}
        opacity={frame.resetting ? 0 : 1}
      />
      {phases.map((phase, index) => (
        <g key={phase} data-phase={phase} data-active={frame.phase === index}>
          <rect
            x={24 + index * 110}
            y="303"
            width="102"
            height="27"
            rx="5"
            fill={
              frame.phase === index
                ? "var(--scene-blue-soft)"
                : "var(--background)"
            }
            stroke={
              frame.phase === index ? "var(--scene-blue)" : "var(--border)"
            }
          />
          <text
            x={75 + index * 110}
            y="321"
            textAnchor="middle"
            className={s.meta}
            style={{
              fill:
                frame.phase === index
                  ? "var(--scene-blue)"
                  : "var(--muted-foreground)",
              fontWeight: frame.phase === index ? 600 : 400,
            }}
          >
            {phase}
          </text>
        </g>
      ))}
    </>
  );
}

export function PhysicalScene() {
  const reduced = useReducedMotion();
  return (
    <SvgScene
      title="Pick-and-sort episode"
      variant="compact"
      reduced={reduced}
      stages={["Demonstrate", "Sort", "Verify"]}
      description="An eight-second robotic sorting demonstration. Three labeled balls on a tray are picked up in order and placed into matching blue, orange, and charcoal bins. The fingers close around each ball, which stays attached during lifting and transfer, then falls into its matching bin on release. Episode labels track each phase. The tray replenishes smoothly before the loop repeats."
      caption="Matched objects share a tray and bin label."
    >
      {(elapsed) => <PickAndSortDiagram elapsed={elapsed} />}
    </SvgScene>
  );
}
