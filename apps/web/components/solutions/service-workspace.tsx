"use client";

import { useState } from "react";
import styles from "./service-workspace.module.css";

const workspaces = {
  benchmarking: {
    title: "Benchmark workspace",
    file: "suites / repository-repair",
    metric: "Task coverage",
    value: "3 workflows",
    note: "Pinned environments · held-out checks",
    columns: ["Task", "Environment", "State"],
    rows: [
      ["Repair SQL window ranking", "Python 3.12", "Ready"],
      ["Handle expired credentials", "Node 22", "Ready"],
      ["Recover interrupted writes", "Linux", "Review"],
    ],
    detail:
      "Run the same task package against each model. Capture the trace and grade against a separate verifier.",
    code: "suite: repository-repair\nworkspace: pinned\nnetwork: disabled\nverifier: isolated\noutputs: [trace, grade, artifacts]",
  },
  evaluation: {
    title: "Evaluation report",
    file: "reviews / invoice-reconciliation",
    metric: "Review outcome",
    value: "Needs revision",
    note: "Evidence attached to each scoring criterion",
    columns: ["Criterion", "Evidence", "Verdict"],
    rows: [
      ["Correct invoice total", "trace / step 08", "Passed"],
      ["Duplicate detection", "trace / step 12", "Failed"],
      ["Audit trail", "artifacts / log", "Passed"],
    ],
    detail:
      "The agent reconciled the total but accepted a repeated invoice ID. Add a duplicate check before writing the result.",
    code: "criterion: duplicate-detection\nexpected: reject repeated invoice_id\nobserved: second entry accepted\nverdict: failed\nevidence: trace/step-12.json",
  },
  "enterprise-agents": {
    title: "Agent run console",
    file: "workflows / support-triage",
    metric: "Execution state",
    value: "Awaiting review",
    note: "Human approval before external actions",
    columns: ["Step", "Tool", "State"],
    rows: [
      ["Read incoming request", "inbox.read", "Complete"],
      ["Find account context", "crm.lookup", "Complete"],
      ["Draft response", "mail.draft", "Review"],
    ],
    detail:
      "The response is saved as a draft. A reviewer checks the proposed action before the agent sends anything to the customer.",
    code: "workflow: support-triage\npermissions: [inbox.read, crm.lookup]\naction: mail.send\napproval: required\nstate: waiting_for_reviewer",
  },
  readiness: {
    title: "Release readiness",
    file: "assessments / customer-agent",
    metric: "Release decision",
    value: "Review required",
    note: "Documented risks and explicit acceptance criteria",
    columns: ["Check", "Owner", "State"],
    rows: [
      ["Tool permissions", "Engineering", "Passed"],
      ["Sensitive data handling", "Security", "Review"],
      ["Fallback behavior", "Operations", "Passed"],
    ],
    detail:
      "Resolve the data-handling review before release. The assessment records the owner, evidence, and acceptance criteria for each risk.",
    code: "gate: sensitive-data-handling\nowner: security\nrequired: redaction verification\nrelease: blocked_until_review\nevidence: assessments/data-handling",
  },
  monitoring: {
    title: "Regression monitor",
    file: "releases / candidate-042",
    metric: "Release comparison",
    value: "1 regression",
    note: "Compare the candidate against the same task suite",
    columns: ["Workflow", "Baseline", "Candidate"],
    rows: [
      ["Account lookup", "Passed", "Passed"],
      ["Invoice reconciliation", "Passed", "Failed"],
      ["Ticket routing", "Passed", "Passed"],
    ],
    detail:
      "Invoice reconciliation passed on the baseline and failed on the candidate. Inspect the trace difference before promoting this release.",
    code: "baseline: release-041\ncandidate: release-042\nsuite: production-workflows\nregression: invoice-reconciliation\nrecommendation: investigate",
  },
  "fine-tuning": {
    title: "Training experiment",
    file: "experiments / tool-selection",
    metric: "Checkpoint selection",
    value: "Evaluation pending",
    note: "Select on held-out behavior, not training loss alone",
    columns: ["Checkpoint", "Training", "Validation"],
    rows: [
      ["step-0200", "Complete", "Complete"],
      ["step-0400", "Complete", "Review"],
      ["step-0600", "Queued", "Pending"],
    ],
    detail:
      "Compare tool-selection behavior on held-out tasks. Inspect failure modes before choosing a checkpoint for deployment.",
    code: "experiment: tool-selection\ntraining_split: train-v3\nevaluation_split: held-out-v3\nselection: task_success\ncheckpoint: not_selected",
  },
  "physical-ai": {
    title: "Demonstration library",
    file: "episodes / pick-and-place",
    metric: "Dataset review",
    value: "3 episodes",
    note: "Synchronized observations, actions, and annotations",
    columns: ["Episode", "Capture", "State"],
    rows: [
      ["Pick object from tray", "RGB + pose", "Ready"],
      ["Place into container", "RGB + pose", "Ready"],
      ["Recover missed grasp", "RGB + pose", "Review"],
    ],
    detail:
      "Review sensor alignment and task annotations before exporting demonstrations into an embodied learning workflow.",
    code: "task: pick-and-place\nstreams: [rgb, pose, actions]\nsynchronization: timestamp\nannotations: task_boundaries\nexport: pending_quality_review",
  },
} as const;

export function ServiceWorkspace({ id }: { id: keyof typeof workspaces }) {
  const workspace = workspaces[id];
  const [view, setView] = useState<"overview" | "configuration">("overview");
  return (
    <div className={styles.workspace}>
      <div className={styles.toolbar}>
        <span className={styles.mark}>D</span>
        <strong>{workspace.title}</strong>
        <span className={styles.example}>Illustrative preview</span>
      </div>
      <div className={styles.path}>{workspace.file}</div>
      <div className={styles.summary}>
        <span>{workspace.metric}</span>
        <strong>{workspace.value}</strong>
        <p>{workspace.note}</p>
      </div>
      <div className={styles.tabs} role="group" aria-label="Workspace view">
        <button
          type="button"
          aria-pressed={view === "overview"}
          onClick={() => setView("overview")}
        >
          Overview
        </button>
        <button
          type="button"
          aria-pressed={view === "configuration"}
          onClick={() => setView("configuration")}
        >
          Configuration
        </button>
      </div>
      {view === "overview" ? (
        <div className={styles.tableWrap}>
          <table>
            <caption className="sr-only">
              Example {workspace.title.toLowerCase()}
            </caption>
            <thead>
              <tr>
                {workspace.columns.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {workspace.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, index) => (
                    <td key={index}>
                      {index === 2 ? (
                        <span className={styles.status} data-state={cell}>
                          {cell}
                        </span>
                      ) : (
                        cell
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <pre className={styles.code}>
          <code>{workspace.code}</code>
        </pre>
      )}
      <div className={styles.note}>
        <span>WORKSPACE NOTE</span>
        <p>{workspace.detail}</p>
      </div>
    </div>
  );
}
