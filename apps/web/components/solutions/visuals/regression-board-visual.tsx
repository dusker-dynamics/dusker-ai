"use client";

import { WindowChrome } from "./window-chrome";

const suites = [
  { name: "Tool use", changed: false },
  { name: "Reasoning", changed: false },
  { name: "Retrieval", changed: false },
  { name: "Browser", changed: true },
] as const;

export function RegressionBoardVisual({
  reduced,
}: {
  reduced: boolean | null;
}) {
  void reduced;

  return (
    <div className="flex h-[480px] w-full min-w-0 flex-col bg-surface p-5 text-foreground sm:p-8">
      <WindowChrome title="Release comparison" badge="Example" />

      <div className="mt-5 rounded-control bg-surface-raised p-4">
        <table className="w-full table-fixed border-collapse text-left text-sm">
          <caption className="sr-only">
            Illustrative comparison. A browser regression holds the candidate rollout.
          </caption>
          <thead className="border-b border-border text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="w-[38%] pb-3 pr-2 font-normal">Suite</th>
              <th scope="col" className="w-[30%] pb-3 pr-1 font-normal">Baseline</th>
              <th scope="col" className="pb-3 font-normal">Candidate</th>
            </tr>
          </thead>
          <tbody>
            {suites.map((suite) => (
              <tr key={suite.name} className={suite.changed ? "border-y border-primary-ink bg-surface" : "border-b border-border"}>
                <th scope="row" className="py-4 pr-2 font-medium">{suite.name}</th>
                <td className="py-4 text-muted-foreground">Pass</td>
                <td className={`py-4 ${suite.changed ? "font-medium text-primary-ink" : "text-foreground"}`}>
                  {suite.changed ? "Regressed" : "Pass"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-auto border-l-2 border-primary-ink pl-4">
        <p className="text-base font-medium text-primary-ink">Rollout held</p>
        <p className="mt-1 text-sm text-muted-foreground">Browser · repeated submit</p>
      </div>
    </div>
  );
}
