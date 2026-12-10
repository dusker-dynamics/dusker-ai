import Link from "next/link";
import { getSuiteResults } from "@/lib/benchmark-results";
import {
  EnterpriseScene,
  EvaluationScene,
  MonitoringScene,
  TrainingScene,
} from "./service-illustrations";
import { PhysicalScene } from "./visuals/bar-wave-visual";
import scenes from "../home/service-scenes.module.css";
import s from "./solution-gallery.module.css";

function BaselineScene() {
  const [run] = getSuiteResults("swe-bench");
  if (!run) return null;
  return (
    <div className={s.baseline}>
      <small>Recorded baseline · {run.model}</small>
      <strong>Repository repair</strong>
      <dl>
        {run.tasks.map((task) => (
          <div key={task.sourcePath}>
            <dt>{task.name}</dt>
            <dd>
              {task.passes} / {task.attempts}
            </dd>
          </div>
        ))}
      </dl>
      <Link href="/benchmarks">Inspect passes and attempts ↗</Link>
    </div>
  );
}

function ReadinessScene() {
  return (
    <div className={scenes.route}>
      <div className={scenes.pair}>
        <span>Tool permissions</span>
        <span>Fallback checks</span>
      </div>
      <div className={scenes.stem} />
      <div className={scenes.paper}>
        <small>Release gate</small>Approval required
      </div>
    </div>
  );
}

const services = [
  {
    id: "benchmarking",
    title: "AI agent benchmarking",
    label: "Measure",
    detail:
      "Run the same tasks in pinned environments. A baseline report shows which workflows your agent completes and where it struggles.",
    Scene: BaselineScene,
  },
  {
    id: "evaluation",
    title: "AI agent evaluation",
    label: "Understand",
    detail:
      "Pair each verdict with the trace and rubric behind it. See which requirement an agent missed, even when most checks pass.",
    Scene: EvaluationScene,
  },
  {
    id: "enterprise-agents",
    title: "Enterprise AI agents",
    label: "Build",
    detail:
      "Connect an agent to the tools your team already uses. Decide which actions it can take and when a person should step in.",
    Scene: EnterpriseScene,
  },
  {
    id: "readiness",
    title: "Readiness & risk",
    label: "Verify",
    detail:
      "Test permissions, fallbacks, and sensitive actions before rollout. Give each unresolved risk an owner and a release criterion.",
    Scene: ReadinessScene,
  },
  {
    id: "monitoring",
    title: "Monitoring & regression",
    label: "Operate",
    detail:
      "Replay production workflows on each candidate release and inspect the first check that changed.",
    Scene: MonitoringScene,
  },
  {
    id: "fine-tuning",
    title: "Fine-tuning & RL",
    label: "Improve",
    detail:
      "Turn reviewed attempts into training examples. Compare checkpoints on held-out tasks before choosing one to ship.",
    Scene: TrainingScene,
  },
  {
    id: "physical-ai",
    title: "Physical AI",
    label: "Demonstrate",
    detail:
      "Align observations, actions, and expert annotations into demonstration episodes for training and evaluating embodied agents.",
    Scene: PhysicalScene,
  },
] as const;

export function SolutionGallery() {
  return (
    <div className={s.grid}>
      {services.map(({ id, title, detail, label, Scene }) => (
        <article key={id} id={id} className={s.card}>
          <div className={`${scenes.canvas} ${s.scene}`}>
            <Scene />
          </div>
          <div className={s.copy}>
            <small>{label}</small>
            <h3>{title}</h3>
            <p>{detail}</p>
            <Link
              href={`/company/contact?service=${id}`}
              aria-label={`Discuss ${title}`}
            >
              Discuss this service <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
