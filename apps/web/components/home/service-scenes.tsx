import {
  EvaluationScene,
  EnterpriseScene,
  TrainingScene,
  MonitoringScene,
} from "../solutions/service-illustrations";
import Link from "next/link";
import s from "./service-scenes.module.css";

const scenes = [
  {
    slug: "evaluation",
    title: "Agent evaluation",
    text: "See which requirement a patch missed and why it changed the score.",
    visual: <EvaluationScene />,
  },
  {
    slug: "enterprise-agents",
    title: "Enterprise agents",
    text: "Connect an agent to an existing workflow and route exceptions to a person.",
    visual: <EnterpriseScene />,
  },
  {
    slug: "fine-tuning",
    title: "Fine-tuning",
    text: "Pair a failed attempt with an expert correction to build a training example.",
    visual: <TrainingScene />,
  },
  {
    slug: "monitoring",
    title: "Monitoring",
    text: "Replay the same checks on each release to see where behavior changes.",
    visual: <MonitoringScene />,
  },
];

export function ServiceScenes() {
  return (
    <div className={s.gallery}>
      {scenes.map((scene) => (
        <Link
          key={scene.slug}
          href={`/solutions#${scene.slug}`}
          className={s.tile}
        >
          <div className={s.canvas}>{scene.visual}</div>
          <div className={s.copy}>
            <h3>
              {scene.title}
              <span aria-hidden="true">↗</span>
            </h3>
            <p>{scene.text}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
