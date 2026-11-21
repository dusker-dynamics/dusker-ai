import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import test from "node:test";
import {
  benchmarkResults,
  benchmarkRevision,
  benchmarkSource,
  observedPassRate,
  benchmarkSuites,
  getSuiteResults,
} from "./benchmark-results.ts";

test("published totals equal the individual scored task counts", () => {
  for (const result of benchmarkResults) {
    assert.equal(
      result.passes,
      result.tasks.reduce((sum, task) => sum + task.passes, 0),
    );
    assert.equal(
      result.attempts,
      result.tasks.reduce((sum, task) => sum + task.attempts, 0),
    );
    assert.ok(result.passes <= result.attempts);
  }
  assert.equal(
    new Set(
      benchmarkResults.flatMap((result) =>
        result.tasks.map((task) => task.sourcePath),
      ),
    ).size,
    9,
  );
  assert.equal(
    benchmarkResults.reduce((sum, result) => sum + result.attempts, 0),
    56,
  );
  assert.equal(
    benchmarkResults.reduce((sum, result) => sum + result.unscored, 0),
    1,
  );
  assert.ok(benchmarkSource.endsWith(benchmarkRevision));
  assert.ok(
    benchmarkResults.every(
      (result) => !result.sourcePath.includes("terminal-bench-v2"),
    ),
  );
});

test("observed rates use scored attempts and do not round to whole percentages", () => {
  assert.equal(observedPassRate(3, 17), "17.6%");
  assert.equal(observedPassRate(12, 16), "75%");
  assert.equal(observedPassRate(7, 15), "46.7%");
  assert.equal(observedPassRate(5, 8), "62.5%");
});

test("charts group models by benchmark without pooling unrelated task families", () => {
  assert.deepEqual(
    benchmarkSuites.map((suite) => suite.name),
    ["SWE-Bench", "Terminal Bench v2", "Terminal Bench v4"],
  );
  assert.deepEqual(
    getSuiteResults("terminal-bench").map((result) =>
      observedPassRate(result.passes, result.attempts),
    ),
    ["75%", "46.7%"],
  );
  assert.deepEqual(
    getSuiteResults("swe-bench").map((result) =>
      observedPassRate(result.passes, result.attempts),
    ),
    ["17.6%"],
  );
  assert.deepEqual(
    getSuiteResults("tb-4").map((result) =>
      observedPassRate(result.passes, result.attempts),
    ),
    ["62.5%"],
  );
  for (const suite of benchmarkSuites) {
    const results = getSuiteResults(suite.id);
    for (const result of results)
      assert.deepEqual(
        result.tasks.map((task) => task.sourcePath),
        results[0].tasks.map((task) => task.sourcePath),
      );
  }
});

// Local evidence check only; this directory is not a build or runtime input.
// eslint-disable-next-line turbo/no-undeclared-env-vars
const root = process.env.BENCHMARK_SAMPLES_DIR;
test(
  "counts match original SWE indexes and Terminal/TB verifier rewards",
  { skip: !root },
  () => {
    const json = (relative) =>
      JSON.parse(readFileSync(path.join(root, relative), "utf8"));
    const swe = benchmarkResults[0];
    for (const task of swe.tasks) {
      const series = json(`${task.sourcePath}/jobs/index.json`).model_series;
      assert.equal(
        series.reduce((sum, item) => sum + item.trials.length, 0),
        task.attempts,
      );
      assert.equal(
        series.reduce((sum, item) => sum + item.passed_trials, 0),
        task.passes,
      );
      assert.ok(
        series.every((item) => item.model_id === "anthropic/claude-sonnet-5-5"),
      );
    }
    const rows = readFileSync(
      path.join(
        root,
        "Terminal-Bench/evaluation-records/gpt-5.5/evidence/provenance.csv",
      ),
      "utf8",
    )
      .trim()
      .split("\n")
      .slice(1)
      .map((row) => row.split(","));
    const quotaIds = new Set(
      rows.filter((row) => row[2] === "QUOTA_ERROR").map((row) => row[1]),
    );
    for (const [index, model] of [
      [1, "claude-opus-4.8"],
      [2, "gpt-5.5"],
    ]) {
      let unscored = 0;
      for (const task of benchmarkResults[index].tasks) {
        const rewards = globSync("**/verifier/reward.txt", {
          cwd: path.join(root, task.sourcePath, "evaluation", model),
        });
        let attempts = 0,
          passes = 0;
        for (const reward of rewards) {
          const trialId = path.basename(path.dirname(path.dirname(reward)));
          if (model === "gpt-5.5" && quotaIds.has(trialId)) {
            unscored++;
            continue;
          }
          const value = Number(
            readFileSync(
              path.join(root, task.sourcePath, "evaluation", model, reward),
              "utf8",
            ).trim(),
          );
          assert.ok(value === 0 || value === 1);
          attempts++;
          passes += value;
        }
        assert.equal(
          attempts,
          task.attempts,
          `${model}: ${task.name} attempt count`,
        );
        assert.equal(passes, task.passes, `${model}: ${task.name} pass count`);
      }
      assert.equal(unscored, benchmarkResults[index].unscored);
    }
    const raft = benchmarkResults[3];
    const rewards = globSync("raft-*/verifier/reward.txt", {
      cwd: path.join(root, raft.tasks[0].sourcePath),
    });
    assert.equal(rewards.length, raft.attempts);
    assert.equal(
      rewards.reduce(
        (sum, reward) =>
          sum +
          Number(
            readFileSync(
              path.join(root, raft.tasks[0].sourcePath, reward),
              "utf8",
            ).trim(),
          ),
        0,
      ),
      raft.passes,
    );
  },
);
