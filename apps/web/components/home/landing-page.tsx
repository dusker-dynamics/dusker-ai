"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CodeIcon,
  Folder01Icon,
  File01Icon,
  Shield01Icon,
  CpuIcon,
  ChartHistogramIcon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { sampleDatasets } from "@/lib/dataset-samples";
import { benchmarkSource } from "@/lib/benchmark-results";
import { FlutedGlass } from "./fluted-glass";
import { FlowConnections } from "./flow-connections";
import { RLEnvironment } from "./rl-environment";
import { ResultOverlay, TaskPackage } from "./task-package";
import styles from "./landing.module.css";

const taskSource = `${benchmarkSource}/swe-bench/sqlglot-window-visibility`;
const stages = [
  {
    name: "The task",
    title: "Real work. Clear requirements.",
    text: "Implement SQL window functions in a real Python query engine.",
    file: "instruction.md",
  },
  {
    name: "The environment",
    title: "An environment. Not just a prompt.",
    text: "Reset a pinned workspace. Let the agent act. Capture observations and verify the outcome—the building blocks of an RL rollout.",
    file: "environment/",
  },
  {
    name: "The verdict",
    title: "Every edge case counts.",
    text: "Hidden tests check the fix. Regression tests protect what already works.",
    file: "verifier/grade.json",
  },
];

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

function TaskWindow({
  compact = false,
  stage: controlledStage,
}: {
  compact?: boolean;
  stage?: number;
}) {
  const [selectedStage, setSelectedStage] = useState(0);
  const stage = controlledStage ?? selectedStage;
  return (
    <div className={`${styles.taskWindow} ${compact ? styles.compact : ""}`}>
      <div className={styles.windowBar}>
        <span className={styles.windowDots} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className={styles.windowBreadcrumb}>
          Dusker <span>/</span> Evaluation workspace
        </span>
        <span className={styles.windowIndex}>
          SQLGlot <Arrow diagonal />
        </span>
      </div>
      <div className={styles.windowBody}>
        <aside className={styles.fileTree} aria-label="Task package contents">
          <span className={styles.treeHeading}>WORKSPACE</span>
          <div className={styles.projectTitle}>
            <HugeiconsIcon icon={CodeIcon} size={18} /> SQLGlot
          </div>
          {stages.map((item, index) => (
            <button
              type="button"
              key={item.file}
              aria-pressed={stage === index}
              onClick={() => setSelectedStage(index)}
            >
              <HugeiconsIcon
                icon={
                  index === 1
                    ? Folder01Icon
                    : index === 2
                      ? ChartHistogramIcon
                      : File01Icon
                }
                size={15}
                aria-hidden="true"
              />
              {item.name}
            </button>
          ))}
          <span className={styles.treeHeading}>TASK PACKAGE</span>
          <div className={styles.treeFile}>
            <HugeiconsIcon icon={Folder01Icon} size={14} /> environment/
          </div>
          <div className={styles.treeFile}>
            <HugeiconsIcon icon={Folder01Icon} size={14} /> tests/
          </div>
          <div className={styles.treeFile}>
            <HugeiconsIcon icon={File01Icon} size={14} /> provenance.json
          </div>
          <div className={styles.treeBottom}>
            <span className={styles.projectAvatar}>D</span>
            <span>
              Dusker AI<small>Public task library</small>
            </span>
          </div>
        </aside>
        <div className={styles.taskContent}>
          {!compact && (
            <div
              className={styles.mobileTabs}
              role="group"
              aria-label="Evaluation preview"
            >
              {stages.map((item, index) => (
                <button
                  type="button"
                  key={item.name}
                  aria-pressed={stage === index}
                  onClick={() => setSelectedStage(index)}
                >
                  {item.name}
                </button>
              ))}
            </div>
          )}
          <div className={styles.taskMeta}>
            <span>
              <HugeiconsIcon icon={CodeIcon} size={13} /> Repository engineering
            </span>
            <span>Python / 01</span>
          </div>
          <h2>
            {stage === 0
              ? "Make every row count."
              : stage === 1
                ? "Built to run again."
                : "One missed case is a failure."}
          </h2>
          <p className={styles.taskDescription}>
            {stage === 0
              ? "Native window-function execution for SQLGlot."
              : stage === 1
                ? "Pinned baseline. Network-isolated verification."
                : "Claude Sonnet 5.5 · four recorded attempts."}
          </p>
          {stage === 0 ? (
            <div className={styles.codeBlock}>
              <span className={styles.codeLabel}>
                EXAMPLE QUERY / SQL WINDOW FUNCTIONS
              </span>
              <pre>
                <code>
                  <em>SELECT</em> department, salary,{"\n"} <b>RANK</b>(){" "}
                  <em>OVER</em> ({"\n"} <em>PARTITION BY</em> department{"\n"}{" "}
                  <em>ORDER BY</em> salary <em>DESC</em>
                  {"\n"} ) <em>AS</em> rank{"\n"}
                  <em>FROM</em> employees;
                </code>
              </pre>
              <span className={styles.codeFoot}>
                Preserve row identity. Handle ties. Keep existing behavior.
              </span>
            </div>
          ) : stage === 1 ? (
            <div className={styles.environment}>
              {[
                ["Runtime", "Python 3.12.11"],
                ["Baseline", "0ebcabfc"],
                ["Agent", "2 CPU / 4 GB"],
                ["Network", "Disabled"],
                ["Verifier", "Separate environment"],
              ].map(([label, value]) => (
                <div key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.trials}>
              {[true, true, true, false].map((pass, index) => (
                <div key={index}>
                  <span>Trial 0{index + 1}</span>
                  <span>
                    {pass ? "104 / 104" : "103 / 104"} <small>new tests</small>
                  </span>
                  <strong data-pass={pass}>{pass ? "Pass ↗" : "Fail ×"}</strong>
                </div>
              ))}
              <p>Trial 04 missed row identity over a join input.</p>
            </div>
          )}
          <div className={styles.taskBottom}>
            <span>
              <i />
              Public evaluation sample
            </span>
            <a href={taskSource} target="_blank" rel="noreferrer">
              View source <Arrow diagonal />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function EvaluationFlow() {
  return (
    <section className={styles.flowSection} aria-labelledby="flow-heading">
      <div className={styles.flowHeading}>
        <h2 id="flow-heading">A clear path from task to truth.</h2>
        <Link href="/research/methodology" className={styles.textLink}>
          Our methodology <Arrow diagonal />
        </Link>
      </div>
      <div className={styles.flowCanvas}>
        <FlowConnections />
        <div className={styles.flowColumn}>
          <article className={styles.flowCard} data-flow-node="task">
            <span className={styles.cardTab}>
              <HugeiconsIcon icon={CodeIcon} size={15} />
            </span>
            <h3>A task worth solving.</h3>
            <div className={styles.fileChips}>
              <span>instruction.md</span>
              <span>Real codebase</span>
            </div>
            <p>Defined requirements. Real-world work.</p>
          </article>
          <article className={styles.flowCard} data-flow-node="environment">
            <span className={styles.cardTab}>
              <HugeiconsIcon icon={Folder01Icon} size={15} />
            </span>
            <h3>A reproducible environment.</h3>
            <div className={styles.flowFile}>
              <HugeiconsIcon icon={CpuIcon} size={17} />
              <span>Docker · pinned baseline</span>
              <span className={styles.readyDot} />
            </div>
          </article>
        </div>
        <article
          className={`${styles.flowCard} ${styles.flowCenter}`}
          data-flow-node="agent"
        >
          <div className={styles.flowCenterTitle}>
            <span className={styles.projectAvatar}>D</span>
            <div>
              Agent evaluation<small>SQLGlot · recorded attempts</small>
            </div>
          </div>
          <div className={styles.flowRuns}>
            {["Attempt 01", "Attempt 02", "Attempt 03", "Attempt 04"].map(
              (run, index) => (
                <div key={run}>
                  <span>{run}</span>
                  <span data-failed={index === 3}>
                    {index === 3 ? "Failed" : "Passed"}
                    <span aria-hidden="true">{index === 3 ? " ×" : " ✓"}</span>
                  </span>
                </div>
              ),
            )}
          </div>
          <div className={styles.flowSummary}>
            <div>
              <strong>3 of 4</strong>
              <span>attempts passed</span>
            </div>
            <div
              className={styles.flowProgress}
              aria-label="Three of four recorded attempts passed"
            >
              <span />
              <span />
              <span />
              <span data-failed="true" />
            </div>
          </div>
          <Link href="/benchmarks">
            Inspect the evidence{" "}
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={15}
              aria-hidden="true"
            />
          </Link>
        </article>
        <div className={styles.flowColumn}>
          <article className={styles.flowCard} data-flow-node="checks">
            <span className={styles.cardTab}>
              <HugeiconsIcon icon={Shield01Icon} size={15} />
            </span>
            <h3>Tests the agent can’t see.</h3>
            <div className={styles.flowCheck}>
              <span>Hidden verification</span>
              <strong>104 checks</strong>
            </div>
            <div className={styles.flowCheck}>
              <span>Regression coverage</span>
              <strong>22 checks</strong>
            </div>
          </article>
          <article className={styles.flowCard} data-flow-node="evidence">
            <span className={styles.cardTab}>
              <HugeiconsIcon icon={ChartHistogramIcon} size={15} />
            </span>
            <h3>A result you can inspect.</h3>
            <div className={styles.evidenceFiles}>
              <a
                href={`${taskSource}/jobs/trial-runs`}
                target="_blank"
                rel="noreferrer"
              >
                Run transcript <Arrow diagonal />
              </a>
              <a
                href={`${taskSource}/jobs/trial-runs/sqlglot-window-visibility/20261015T071646Z-1d6208/jobs/trial-4/sqlglot-window-visibility__DwVo2zg/verifier/grade.json`}
                target="_blank"
                rel="noreferrer"
              >
                Verifier output <Arrow diagonal />
              </a>
              <a
                href={`${taskSource}/solution`}
                target="_blank"
                rel="noreferrer"
              >
                Reference solution <Arrow diagonal />
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export function LandingPage() {
  const [datasetIndex, setDatasetIndex] = useState(0);
  const [stage, setStage] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reducedMotion = useReducedMotion();
  const dataset = sampleDatasets[datasetIndex]!;

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible)
          setStage(Number((visible.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-25% 0px -35% 0px", threshold: [0, 0.3, 0.6] },
    );
    stepRefs.current.forEach((element) => {
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  const reveal = {
    initial: { opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.55 },
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="hero-heading">
        <div className={styles.heroShapes} aria-hidden="true">
          <FlutedGlass />
          <span />
        </div>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>EXPERT DATA. RELIABLE AGENTS.</p>
          <h1 id="hero-heading">
            Real work.
            <br />A better test of AI.
          </h1>
          <p className={styles.heroDescription}>
            Expert-built datasets and evaluations.
            <br />
            Know what your agent can actually do.
          </p>
          <div className={styles.actions}>
            <Link className={styles.button} href="/datasets/explore">
              Explore datasets <Arrow />
            </Link>
            <Link className={styles.textLink} href="/company/contact">
              Let’s talk <Arrow diagonal />
            </Link>
          </div>
        </div>
        <motion.div {...reveal} className={styles.heroProduct}>
          <TaskWindow />
          <ResultOverlay />
        </motion.div>
        <div className={styles.heroFoot}>
          <Link href="/benchmarks">
            SQLGlot · 3 of 4 recorded attempts passed ↗
          </Link>
          <a href="#inside">
            Look inside a task <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>

      <EvaluationFlow />

      <section
        id="inside"
        className={styles.inside}
        aria-labelledby="inside-heading"
      >
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>01 / THE EVIDENCE</p>
          <h2 id="inside-heading">
            Inside the task.
            <br />
            Beyond the score.
          </h2>
          <Link href="/benchmarks" className={styles.textLink}>
            Explore benchmarks <Arrow diagonal />
          </Link>
        </div>
        <div className={styles.walkthrough}>
          <div className={styles.stickyWindow}>
            {stage === 1 ? (
              <RLEnvironment />
            ) : stage === 2 ? (
              <TaskWindow compact stage={stage} />
            ) : (
              <TaskPackage key={stage} stage={stage} />
            )}
            <p className={styles.disclaimer}>
              Selected sample, not a model ranking.{" "}
              <a href={taskSource} target="_blank" rel="noreferrer">
                Run settings and records ↗
              </a>
            </p>
          </div>
          <div className={styles.steps}>
            {stages.map((item, index) => (
              <div
                key={item.name}
                ref={(element) => {
                  stepRefs.current[index] = element;
                }}
                data-step={index}
                data-active={stage === index}
                className={styles.step}
              >
                <span className={styles.stepNumber}>0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <div className={styles.mobileEvidence}>
                  {index === 1 ? (
                    <RLEnvironment />
                  ) : index === 0 ? (
                    <TaskPackage />
                  ) : (
                    <TaskWindow compact stage={index} />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.datasets} aria-labelledby="datasets-heading">
        <motion.div {...reveal} className={styles.sectionHeading}>
          <p className={styles.eyebrow}>02 / THE DATASETS</p>
          <h2 id="datasets-heading">
            Start with
            <br />
            something real.
          </h2>
          <Link href="/datasets" className={styles.textLink}>
            All datasets <Arrow diagonal />
          </Link>
        </motion.div>
        <div className={styles.datasetGrid}>
          <div
            className={styles.datasetList}
            role="tablist"
            aria-label="Dataset collections"
            aria-orientation="vertical"
          >
            {sampleDatasets.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`dataset-tab-${index}`}
                aria-selected={datasetIndex === index}
                aria-controls="dataset-preview"
                tabIndex={datasetIndex === index ? 0 : -1}
                onClick={() => setDatasetIndex(index)}
                onKeyDown={(event) => {
                  let next = index;
                  if (event.key === "ArrowDown")
                    next = (index + 1) % sampleDatasets.length;
                  else if (event.key === "ArrowUp")
                    next =
                      (index - 1 + sampleDatasets.length) %
                      sampleDatasets.length;
                  else if (event.key === "Home") next = 0;
                  else if (event.key === "End")
                    next = sampleDatasets.length - 1;
                  else return;
                  event.preventDefault();
                  setDatasetIndex(next);
                  document.getElementById(`dataset-tab-${next}`)?.focus();
                }}
              >
                <span className={styles.datasetNumber}>0{index + 1}</span>
                <span>
                  {
                    [
                      "Repository engineering",
                      "Terminal workflows",
                      "Systems & security",
                      "Long-horizon agents",
                    ][index]
                  }
                  <small>
                    {item.tasks.length} public{" "}
                    {item.tasks.length === 1 ? "sample" : "samples"}
                  </small>
                </span>
                <Arrow diagonal />
              </button>
            ))}
          </div>
          <div
            className={styles.datasetPreview}
            id="dataset-preview"
            role="tabpanel"
            aria-labelledby={`dataset-tab-${datasetIndex}`}
            tabIndex={0}
          >
            <span className={styles.previewLabel}>
              COLLECTION / 0{datasetIndex + 1}
            </span>
            <h3>{dataset.name}</h3>
            <p>{dataset.description}</p>
            <div className={styles.previewTasks}>
              {dataset.tasks.slice(0, 3).map((task) => (
                <Link
                  key={task.path}
                  href={`/datasets/explore?dataset=${dataset.id}`}
                >
                  <span aria-hidden="true">↳</span>
                  {task.name}
                  <Arrow diagonal />
                </Link>
              ))}
            </div>
            <Link
              className={styles.previewAction}
              href={`/datasets/explore?dataset=${dataset.id}`}
            >
              Open collection <Arrow />
            </Link>
            <span className={styles.collectionNote}>
              Dusker-authored tasks. Not official benchmark suite members.
            </span>
          </div>
        </div>
      </section>

      <section className={styles.services} aria-labelledby="services-heading">
        <motion.div {...reveal} className={styles.servicesIntro}>
          <p className={styles.eyebrow}>03 / WORK WITH DUSKER</p>
          <h2 id="services-heading">
            From the first test.
            <br />
            To the next release.
          </h2>
          <p>
            Start with one problem.
            <br />
            Build on what you learn.
          </p>
          <Link className={styles.textLink} href="/solutions">
            Our solutions <Arrow diagonal />
          </Link>
        </motion.div>
        <div className={styles.serviceRows}>
          {[
            ["Measure", "Find the gaps before your users do.", "benchmarking"],
            [
              "Build",
              "Turn your workflow into a working agent.",
              "enterprise-agents",
            ],
            ["Improve", "Better data. More capable models.", "fine-tuning"],
            [
              "Operate",
              "Keep quality intact with every release.",
              "monitoring",
            ],
          ].map(([name, description, slug], index) => (
            <Link href={`/solutions#${slug}`} key={name}>
              <span className={styles.datasetNumber}>0{index + 1}</span>
              <div>
                <h3>{name}</h3>
                <p>{description}</p>
              </div>
              <Arrow diagonal />
            </Link>
          ))}
        </div>
      </section>
      <div className={styles.expertLine}>
        <span>Human expertise. In every task.</span>
        <Link href="/experts" className={styles.textLink}>
          Meet the expert network <Arrow diagonal />
        </Link>
      </div>
    </div>
  );
}
