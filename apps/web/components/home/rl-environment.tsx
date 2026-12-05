"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CpuIcon, CodeIcon, Shield01Icon } from "@hugeicons/core-free-icons";
import styles from "./landing.module.css";

const rollout = [
  {
    phase: "Reset",
    command: "$ environment.reset()",
    output: "Pinned workspace restored.\nInstruction loaded. Tools ready.",
    reward: "—",
    state: "Initial state",
  },
  {
    phase: "Act",
    command: "$ agent.step(action)",
    output: "Action: edit implementation\nObservation: updated workspace",
    reward: "—",
    state: "Updated state",
  },
  {
    phase: "Verify",
    command: "$ verifier.evaluate(state)",
    output:
      "Hidden checks evaluate the result.\nA task-defined reward is returned.",
    reward: "r",
    state: "Terminal state",
  },
];

export function RLEnvironment() {
  const [step, setStep] = useState(0);
  const current = rollout[step]!;
  return (
    <div className={styles.rlWindow}>
      <div className={styles.rlBar}>
        <span>
          <HugeiconsIcon icon={CpuIcon} size={16} aria-hidden="true" />
          RL environment
        </span>
        <small>ILLUSTRATIVE ROLLOUT</small>
      </div>
      <div className={styles.rlScene}>
        <div className={styles.rlAgent}>
          <HugeiconsIcon icon={CodeIcon} size={24} aria-hidden="true" />
          <strong>Agent</strong>
          <span>action ↓ &nbsp; ↑ observation</span>
        </div>
        <div className={styles.rlSandbox}>
          <div>
            <span className={styles.readyDot} />
            Isolated workspace<small>{current.state}</small>
          </div>
          <div className={styles.rlFiles}>
            <span>instruction.md</span>
            <span>environment/</span>
            <span>workspace/</span>
          </div>
          <pre>
            <code>
              {current.command}
              <br />
              <span>{current.output}</span>
            </code>
          </pre>
        </div>
        <div className={styles.rlReward}>
          <HugeiconsIcon icon={Shield01Icon} size={18} aria-hidden="true" />
          <span>Verifier → reward</span>
          <strong>{current.reward}</strong>
        </div>
      </div>
      <div
        className={styles.rlControls}
        role="group"
        aria-label="Explore an illustrative environment rollout"
      >
        {rollout.map((item, index) => (
          <button
            key={item.phase}
            type="button"
            aria-pressed={step === index}
            onClick={() => setStep(index)}
          >
            <span>0{index + 1}</span>
            {item.phase}
          </button>
        ))}
      </div>
      <p className={styles.rlNote}>
        Reset the environment. Collect a trajectory. Verify the outcome.
        <br />
        Conceptual RL loop, not a live training run.
      </p>
    </div>
  );
}
