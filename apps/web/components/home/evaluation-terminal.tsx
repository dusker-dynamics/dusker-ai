"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import s from "./evaluation-terminal.module.css";

const agents = [
  {
    name: "Claude Code",
    cli: "claude-code",
    suite: "SWE Bench",
    task: "window-execution",
    action: "Preserve row identity across joins",
    file: "executor.py",
    logo: "/brand/claude-color.svg",
  },
  {
    name: "Codex",
    cli: "codex",
    suite: "Frontier Bench",
    task: "raft-membership",
    action: "Repair membership after failover",
    file: "membership.rs",
    logo: "/brand/codex-color.svg",
  },
  {
    name: "OpenCode",
    cli: "opencode",
    suite: "Terminal Bench",
    task: "c-allocator-replay",
    action: "Replay the allocator trace",
    file: "allocator.c",
    logo: "/brand/opencode.svg",
  },
] as const;
const cycle = 18;
const elapsed = (clock: number, index: number) => (clock + index * 6) % cycle;
const phase = (t: number) =>
  t < 3 ? "Starting" : t < 8 ? "Working" : t < 15 ? "Verifying" : "Complete";
const two = (n: number) => String(n).padStart(2, "0");

export function EvaluationTerminal() {
  const [clock, setClock] = useState(6);
  const [chosen, setChosen] = useState<number | null>(null);
  const [pane, setPane] = useState<"harbor" | "agent">("harbor");
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState<boolean | null>(null);
  const active = playing ?? !reduced;
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setClock((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [active]);
  const index = chosen ?? Math.floor(clock / cycle) % agents.length;
  const agent = agents[index]!;
  const t = elapsed(clock, index);
  const checks = Math.min(32, Math.max(0, (t - 7) * 4));
  const lines: [number, string, string][] = [
    [0, "harbor", "Loaded task manifest"],
    [1, "sandbox", "Started isolated container"],
    [3, "agent", `${agent.name} attached to workspace`],
    [5, "agent", agent.action],
    [7, "agent", "Patch saved to working tree"],
    [8, "verifier", "Starting hidden test suite"],
    [10, "verifier", "12 checks passed"],
    [13, "verifier", "24 checks passed"],
    [15, "verifier", "32 checks passed · reward 1.0"],
    [16, "harbor", "Wrote trial/result.json"],
  ];
  return (
    <section
      className={s.frame}
      data-playing={!!active}
      aria-label="Harbor evaluation demo"
    >
      <div className={s.layout} data-pane={pane}>
        <aside className={s.sidebar} aria-label="Agent sessions">
          <div className={s.brand}>
            <div className={s.lights} aria-hidden="true">
              <i />
              <i />
              <i />
            </div>{" "}
            Dusker
          </div>
          <div className={s.host}>▣ &nbsp; Local workspace</div>
          <div className={s.label}>
            Projects <span>03</span>
          </div>
          <div className={s.list}>
            {agents.map((a, i) => {
              const stage = phase(elapsed(clock, i));
              return (
                <button
                  type="button"
                  key={a.cli}
                  aria-pressed={index === i}
                  onClick={() => setChosen(i)}
                >
                  <strong><span aria-hidden="true">⌄ &nbsp;</span>{a.suite}</strong>
                  <code>{a.task}</code>
                  <small>
                    <Image loading="eager" src={a.logo} width={15} height={15} alt="" />{" "}
                    {a.name}{" "}
                    <span
                      className={stage === "Complete" ? s.complete : s.spinner}
                      role="img"
                      aria-label={stage}
                    >
                      {stage !== "Complete" &&
                        Array.from({ length: 9 }, (_, dot) => (
                          <i
                            key={dot}
                            style={{
                              animationDelay: `${((dot % 3) + Math.floor(dot / 3)) * 130}ms`,
                            }}
                          />
                        ))}
                    </span>
                  </small>
                </button>
              );
            })}
          </div>
          <div className={s.context}>◉ &nbsp; local host attached</div>
        </aside>
        <div className={s.panePicker} role="group" aria-label="Visible pane">
          <button aria-pressed={pane === "harbor"} onClick={() => setPane("harbor")}>Harbor</button>
          <button aria-pressed={pane === "agent"} onClick={() => setPane("agent")}>{agent.name}</button>
        </div>
        <div className={s.main}>
          <div className={s.tab}>
            <b>❯_ &nbsp; harbor</b>
            <small>01 / zsh</small>
          </div>
          <div className={s.path}>
            dusker@local{" "}
            <em>~/evals/{agent.suite.toLowerCase().replace(" ", "-")}</em>
          </div>
          <div className={s.command}>
            <span>$</span>
            <code>
              harbor run -p ./{agent.task} -a {agent.cli}
            </code>
          </div>
          <div className={s.logs} aria-label="Terminal output">
            {lines
              .filter(([at]) => at <= t)
              .slice(-7)
              .map(([at, source, text]) => (
                <div className={s.line} key={`${index}-${at}`}>
                  <time>00:{two(at)}</time>
                  <b>{source}</b>
                  <span>{text}</span>
                </div>
              ))}
            <i aria-hidden="true" className={s.cursor} />
          </div>
          <div className={s.progress}>
            <span>Verifier checks</span>
            <strong>{two(checks)} / 32</strong>
            <div className={s.bar} aria-hidden="true">
              {Array.from({ length: 32 }, (_, i) => (
                <i key={i} data-filled={i < checks} />
              ))}
            </div>
          </div>
        </div>
        <div className={s.agentPane}>
          <div className={s.tab}>
            <b>
              <Image loading="eager" src={agent.logo} width={16} height={16} alt="" />{" "}
              {agent.name}
            </b>
            <small>02 / agent</small>
          </div>
          <div className={s.banner}>
            <Image loading="eager" src={agent.logo} width={36} height={36} alt="" />
            <div>
              <strong>{agent.name}</strong>
              <code>~/workspace/{agent.task}</code>
            </div>
          </div>
          <div className={s.instruction}>❯ {agent.action}</div>
          <div className={s.trace} key={index}>
            {[
              [0, "Attach", "Isolated task environment"],
              [3, "Read", agent.file],
              [5, "Edit", agent.file],
              [7, "Submit", "Working tree → verifier"],
            ]
              .filter(([at]) => Number(at) <= t)
              .map(([at, verb, detail]) => (
                <div key={at}>
                  <b>● {verb}</b>
                  <code>└ {detail}</code>
                </div>
              ))}
          </div>
          <div className={s.prompt}>
            <small>
              {phase(t)} · {two(t)}s
            </small>
            <div>
              ❯ <i className={s.cursor} />
            </div>
          </div>
        </div>
      </div>
      <footer className={s.footer}>
        <span>▥ &nbsp; mux / demo replay</span>
        <small>2 panes · 1 host</small>
        {chosen !== null && (
          <button onClick={() => setChosen(null)}>Follow rotation</button>
        )}
        <button onClick={() => setPlaying(!active)}>
          {active ? "Ⅱ Pause" : "▷ Play"}
        </button>
      </footer>
    </section>
  );
}
