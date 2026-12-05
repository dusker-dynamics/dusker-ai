"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  File01Icon,
  Folder01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import styles from "./landing.module.css";

const files = [
  {
    name: "instruction.md",
    depth: 0,
    folder: false,
    label: "The work to be done",
    text: "A clear objective, expected behavior, and constraints. This is what the agent sees.",
    code: "# Implement window execution\n\nPreserve every row.\nHandle partitions and ties.\nKeep existing behavior intact.",
  },
  {
    name: "task.toml",
    depth: 0,
    folder: false,
    label: "The rules of the run",
    text: "Task metadata, resource limits, and timeouts live alongside the task.",
    code: "[environment]\ncpus = 2\nmemory_mb = 4096\n\n[agent]\ntimeout_sec = 3000",
  },
  {
    name: "environment/",
    depth: 0,
    folder: true,
    label: "A reproducible starting point",
    text: "The environment and dependencies the agent needs, packaged with the task.",
    code: "environment/\n└── Dockerfile\n\nPinned runtime.\nPinned dependencies.\nThe same starting point.",
  },
  {
    name: "Dockerfile",
    depth: 1,
    folder: false,
    label: "Ready to run. Again.",
    text: "A container specification keeps the starting environment consistent across attempts.",
    code: "# Illustrative environment\nFROM python:3.12.11-slim-bookworm\n\nWORKDIR /app\nCOPY . /app",
  },
  {
    name: "solution/",
    depth: 0,
    folder: true,
    label: "A reference, kept separate",
    text: "The reference solution validates that the task can be solved. It stays hidden from the agent.",
    code: "solution/\n└── solve.sh\n\nA reference implementation.\nA control for the verifier.",
  },
  {
    name: "solve.sh",
    depth: 1,
    folder: false,
    label: "The reference implementation",
    text: "An independently runnable solution provides a control for the evaluation.",
    code: "#!/bin/bash\n# Reference solution entrypoint\n# Hidden during agent attempts\n\n# Apply the verified solution.",
  },
  {
    name: "tests/",
    depth: 0,
    folder: true,
    label: "Evidence, not a guess",
    text: "Hidden tests evaluate the resulting state and write a numerical reward.",
    code: "tests/\n└── test.sh\n\nCheck the resulting state.\nWrite the verifier reward.",
  },
  {
    name: "test.sh",
    depth: 1,
    folder: false,
    label: "An explicit verdict",
    text: "Harbor reads the result from the verifier logs. Passing is defined by the task, not by the agent.",
    code: "#!/bin/bash\n# Run the task's hidden checks\n\n# Write the numerical reward to:\n/logs/verifier/reward.txt",
  },
];

export function TaskPackage({ stage = 0 }: { stage?: number }) {
  const [selected, setSelected] = useState(stage === 1 ? 3 : 0);
  const reduced = useReducedMotion();
  const file = files[selected]!;
  return (
    <div className={styles.packageWindow}>
      <div className={styles.packageBar}>
        <span className={styles.packageDot} />
        <span>Inside a Harbor task</span>
        <a
          href="https://harborframework.com/docs/tasks"
          target="_blank"
          rel="noreferrer"
        >
          Format guide{" "}
          <HugeiconsIcon
            icon={ArrowUpRight01Icon}
            size={12}
            aria-hidden="true"
          />
        </a>
      </div>
      <div className={styles.packageBody}>
        <div
          className={styles.packageTree}
          role="group"
          aria-label="Explore a Harbor task package"
        >
          <span className={styles.packageRoot}>
            <HugeiconsIcon icon={Folder01Icon} size={16} aria-hidden="true" />{" "}
            my-task/
          </span>
          <div className={styles.packageBranches}>
            {files.map((item, index) => (
              <button
                type="button"
                key={item.name}
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
                data-depth={item.depth}
              >
                <span aria-hidden="true" className={styles.branchLine} />
                <HugeiconsIcon
                  icon={item.folder ? Folder01Icon : File01Icon}
                  size={14}
                  aria-hidden="true"
                />
                {item.name}
              </button>
            ))}
          </div>
          <span className={styles.packageFormat}>
            Self-contained. Versioned. Runnable.
          </span>
        </div>
        <div className={styles.packageDetail}>
          <span className={styles.previewLabel}>{file.name}</span>
          <h3>{file.label}</h3>
          <p>{file.text}</p>
          <pre>
            <code>{file.code}</code>
          </pre>
          <span className={styles.packageExample}>
            Illustrative Harbor package · not a live run
          </span>
        </div>
      </div>
      <div className={styles.packagePipeline} aria-hidden="true">
        <svg viewBox="0 0 560 46" fill="none">
          <path d="M40 23H520" stroke="#dededb" />
          <motion.path
            d="M40 23H520"
            stroke="#8594c1"
            strokeWidth="1.5"
            initial={{ pathLength: reduced ? 1 : 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
          />
          {[40, 280, 520].map((x) => (
            <g key={x}>
              <circle cx={x} cy="23" r="5" fill="#fdfdfc" stroke="#9aa5c2" />
              <circle cx={x} cy="23" r="2" fill="#8594c1" />
            </g>
          ))}
        </svg>
        <div>
          <span>Task</span>
          <span>Agent attempt</span>
          <span>Verified reward</span>
        </div>
      </div>
    </div>
  );
}

export function ResultOverlay() {
  return (
    <aside
      className={styles.resultOverlay}
      aria-label="SQLGlot recorded evaluation report"
    >
      <div className={styles.reportBar}>
        <span aria-hidden="true" />
        Recorded evaluation
        <HugeiconsIcon icon={File01Icon} size={14} aria-hidden="true" />
      </div>
      <div className={styles.reportContent}>
        <span className={styles.reportEyebrow}>SQLGLOT / PUBLIC SAMPLE</span>
        <h3>Window execution</h3>
        <p>Claude Sonnet 5.5</p>
        <div className={styles.reportScore}>
          3<span>/4</span>
          <small>attempts passed</small>
        </div>
        <div className={styles.reportTrials}>
          {[true, true, true, false].map((pass, index) => (
            <div key={index}>
              <span>Trial 0{index + 1}</span>
              <span data-pass={pass}>{pass ? "Passed ✓" : "Failed ×"}</span>
            </div>
          ))}
        </div>
        <span className={styles.reportNote}>
          Recorded attempts. Not a model ranking.
        </span>
        <a href="/benchmarks">
          Inspect results <span aria-hidden="true">↗</span>
        </a>
      </div>
    </aside>
  );
}
