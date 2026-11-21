// Source snapshot verified against the supplied task indexes and verifier rewards.
// Counts describe model attempts only, not controls, regrades, or the full suites.
export const benchmarkRevision = "9da8827e8880064ebea6590f81aeac327dea9201";
export const benchmarkSource = `https://github.com/DuskerAI/benchmark-samples/tree/${benchmarkRevision}`;

export const benchmarkResults = [
  {
    id: "swe-sonnet",
    suite: "SWE-bench-style",
    model: "Claude Sonnet 5.5",
    sourcePath: "swe-bench",
    passes: 3,
    attempts: 17,
    unscored: 0,
    protocol:
      "Claude Code 2.1.295; high reasoning effort; sequential trials; no automatic retries. Four trials per task, plus one Alien Signals pilot.",
    tasks: [
      {
        name: "LuaJIT virtual heap identity",
        passes: 0,
        attempts: 4,
        sourcePath: "swe-bench/luajit-virtual-heap-exits",
      },
      {
        name: "go-workflows reset provenance",
        passes: 0,
        attempts: 4,
        sourcePath: "swe-bench/go-workflows-reset-provenance",
      },
      {
        name: "Alien Signals transactional savepoints",
        passes: 0,
        attempts: 5,
        sourcePath: "swe-bench/alien-signals-graph-savepoints",
      },
      {
        name: "SQLGlot window execution",
        passes: 3,
        attempts: 4,
        sourcePath: "swe-bench/sqlglot-window-visibility",
      },
    ],
  },
  {
    id: "terminal-opus",
    suite: "Terminal Bench v2",
    model: "Claude Opus 4.8",
    sourcePath: "Terminal-Bench",
    passes: 12,
    attempts: 16,
    unscored: 0,
    protocol:
      "Claude Code via Harbor; four attempts per sampled task. Mostly default effort and base timeouts; the dashboard top-up used high effort and increased timeouts.",
    tasks: [
      {
        name: "SBOM vulnerability analyzer",
        passes: 3,
        attempts: 4,
        sourcePath: "Terminal-Bench/Task-01",
      },
      {
        name: "E-commerce analytics pipeline",
        passes: 2,
        attempts: 4,
        sourcePath: "Terminal-Bench/Task-02",
      },
      {
        name: "Event-sourcing compactor",
        passes: 4,
        attempts: 4,
        sourcePath: "Terminal-Bench/Task-03",
      },
      {
        name: "Numeric dashboard repair",
        passes: 3,
        attempts: 4,
        sourcePath: "Terminal-Bench/Task-04",
      },
    ],
  },
  {
    id: "terminal-gpt",
    suite: "Terminal Bench v2",
    model: "GPT-5.5",
    sourcePath: "Terminal-Bench",
    passes: 7,
    attempts: 15,
    unscored: 1,
    protocol:
      "OpenAI Codex via Harbor; high reasoning effort; four attempts scheduled per sampled task; 2× task/verifier timeouts and 3× setup timeouts. One dashboard attempt hit an API usage limit and is excluded.",
    tasks: [
      {
        name: "SBOM vulnerability analyzer",
        passes: 0,
        attempts: 4,
        sourcePath: "Terminal-Bench/Task-01",
      },
      {
        name: "E-commerce analytics pipeline",
        passes: 0,
        attempts: 4,
        sourcePath: "Terminal-Bench/Task-02",
      },
      {
        name: "Event-sourcing compactor",
        passes: 4,
        attempts: 4,
        sourcePath: "Terminal-Bench/Task-03",
      },
      {
        name: "Numeric dashboard repair",
        passes: 3,
        attempts: 3,
        sourcePath: "Terminal-Bench/Task-04",
      },
    ],
  },
  {
    id: "raft-gpt",
    suite: "Terminal Bench v4 / Raft repair",
    model: "GPT-6.1-sol",
    sourcePath: "TB-4.0",
    passes: 5,
    attempts: 8,
    unscored: 0,
    protocol:
      "Harbor 0.22.0 with Terminus-2; high reasoning effort; eight concurrent attempts with no retries. Evaluated release 3.1.0 has 109 verifier cases; the bundled task package is an earlier version.",
    tasks: [
      {
        name: "Raft membership repair, release 3.1.0",
        passes: 5,
        attempts: 8,
        sourcePath: "TB-4.0/raft-difficulty-v3.1-20261023-135007",
      },
    ],
  },
] as const;

export function observedPassRate(passes: number, attempts: number) {
  return `${((passes / attempts) * 100).toFixed(1).replace(/\.0$/, "")}%`;
}

export const benchmarkSuites = [
  {
    id: "swe-bench",
    name: "SWE-Bench",
    category: "Repository engineering",
    description:
      "Real codebases. Pinned baselines. Patches verified against isolated acceptance tests.",
    resultIds: ["swe-sonnet"],
    sourcePath: "swe-bench",
    note: "Custom SWE-bench-style samples. Includes an additional pilot attempt.",
  },
  {
    id: "terminal-bench",
    name: "Terminal Bench v2",
    category: "Terminal-based agents",
    description:
      "Build, debug, and repair software inside task-specific terminal environments.",
    resultIds: ["terminal-opus", "terminal-gpt"],
    sourcePath: "Terminal-Bench",
    note: "Custom Terminal Bench v2 samples. Model settings differ; quota errors are excluded.",
  },
  {
    id: "tb-4",
    name: "Terminal Bench v4",
    category: "Distributed systems",
    description:
      "Raft membership repair under crashes, partitions, and asynchronous worker stalls.",
    resultIds: ["raft-gpt"],
    sourcePath: "TB-4.0",
    note: "Raft repair, evaluated release 3.1.0. Bundled task version differs.",
  },
] as const;

export function getSuiteResults(suiteId: string) {
  const suite = benchmarkSuites.find((item) => item.id === suiteId);
  return benchmarkResults.filter((result) =>
    suite?.resultIds.some((id) => id === result.id),
  );
}
