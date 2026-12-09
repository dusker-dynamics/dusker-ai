"use client";

import { useState } from "react";
import Link from "next/link";
import { expertsPortalUrl } from "@/config/experts";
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
import { EvidenceReview } from "./evidence-review";
import { EvaluationTerminal } from "./evaluation-terminal";
import { ServiceScenes } from "./service-scenes";
import styles from "./landing.module.css";

const taskSource = `${benchmarkSource}/swe-bench/sqlglot-window-visibility`;
function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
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
  const reducedMotion = useReducedMotion();
  const dataset = sampleDatasets[datasetIndex]!;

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
          <h1 id="hero-heading">
            <span className={styles.headlineLine}>
              <strong>Dusker</strong> turns
            </span>{" "}
            <span className={styles.headlineLine}>
              human expertise{" "}
              <svg
                className={styles.headlineSignal}
                viewBox="0 0 80 32"
                fill="none"
                aria-hidden="true"
              >
                <path d="M0 20H13L19 14L26 23L36 6L44 24L52 13L58 17H80" />
              </svg>
            </span>{" "}
            <span className={styles.headlineLine}>
              into real-world tests for AI.
            </span>
          </h1>
          <nav className={styles.heroDirectory} aria-label="Explore Dusker">
            {(
              [
                [
                  "Experts",
                  "Meet the people who design the tasks.",
                  "/experts",
                ],
                [
                  "Datasets",
                  "Explore tasks and their verification criteria.",
                  "/datasets/explore",
                ],
                [
                  "Talk to us",
                  "Plan an evaluation for your agent.",
                  "/company/contact",
                ],
              ] as const
            ).map(([label, description, href]) => (
              <Link key={href} href={href}>
                <span>
                  <strong>{label}</strong>
                  <small>{description}</small>
                </span>
              </Link>
            ))}
          </nav>
        </div>
        <motion.div {...reveal} className={styles.heroProduct}>
          <EvaluationTerminal />
        </motion.div>
        <div className={styles.heroFoot}>
          <Link href="/datasets/explore">
            Explore the task library ↗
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
          <h2 id="inside-heading">How a task becomes a score.</h2>
          <Link href="/benchmarks" className={styles.textLink}>
            Explore benchmarks <Arrow diagonal />
          </Link>
        </div>
        <EvidenceReview source={taskSource} />
      </section>

      <section className={styles.datasets} aria-labelledby="datasets-heading">
        <motion.div {...reveal} className={styles.sectionHeading}>
          <p className={styles.eyebrow}>02 / THE DATASETS</p>
          <h2 id="datasets-heading">Explore the task collections.</h2>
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
            <div className={styles.libraryBar}><span>Task library</span><code>Public collections</code></div>
            <span className={styles.previewLabel}>
              COLLECTION / 0{datasetIndex + 1} · {dataset.tasks.length} PUBLIC{" "}
              {dataset.tasks.length === 1 ? "SAMPLE" : "SAMPLES"}
            </span>
            <h3>{dataset.name}</h3>
            <p>{dataset.description}</p>
            <div className={styles.previewTasks}>
              {dataset.tasks.slice(0, 3).map((task) => (
                <Link
                  key={task.path}
                  href={`/datasets/explore?dataset=${dataset.id}`}
                >
                  <HugeiconsIcon icon={Folder01Icon} size={16} aria-hidden="true" />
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
          <h2 id="services-heading">Where does your agent need work?</h2>
          <p>
            Choose a starting point: a workflow to automate, a capability to
            improve, or a release to verify.
          </p>
          <Link className={styles.textLink} href="/solutions">
            Our solutions <Arrow diagonal />
          </Link>
        </motion.div>
        <ServiceScenes />
      </section>
      <section className={styles.expertFeature} aria-labelledby="experts-heading">
        <div>
          <p className={styles.eyebrow}>04 / THE EXPERT NETWORK</p>
          <h2 id="experts-heading">Find paid AI projects in your field.</h2>
        </div>
        <a href={expertsPortalUrl} className={styles.textLink}>
          Open expert platform <Arrow diagonal />
        </a>
      </section>
    </div>
  );
}
