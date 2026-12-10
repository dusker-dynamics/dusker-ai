import Link from "next/link";
import s from "./service-scenes.module.css";

const scenes = [
  {
    slug: "evaluation",
    title: "Agent evaluation",
    text: "See which requirement a patch missed and why it changed the score.",
    visual: (
      <div className={s.paper}>
        <small>Verifier report / SQLGlot</small>
        <div className={s.row}>
          Window partitions <b>✓ Pass</b>
        </div>
        <div className={s.row}>
          Tied values <b>✓ Pass</b>
        </div>
        <div className={s.row}>
          Joined rows <b className={s.alert}>× Fail</b>
        </div>
      </div>
    ),
  },
  {
    slug: "enterprise-agents",
    title: "Enterprise agents",
    text: "Connect an agent to an existing workflow and route exceptions to a person.",
    visual: (
      <div className={s.route}>
        <div className={s.pair}>
          <span>Invoice</span>
          <span>Purchase order</span>
        </div>
        <div className={s.stem} />
        <div className={s.paper}>
          <small>Amount mismatch</small>Send to human review
        </div>
      </div>
    ),
  },
  {
    slug: "fine-tuning",
    title: "Fine-tuning",
    text: "Pair a failed attempt with an expert correction to build a training example.",
    visual: (
      <div className={s.stack}>
        <div className={s.paper}>
          <small>Agent attempt</small>Join rows by position
        </div>
        <div className={s.paper}>
          <small>Expert correction</small>Preserve the row key
        </div>
      </div>
    ),
  },
  {
    slug: "monitoring",
    title: "Monitoring",
    text: "Replay the same checks on each release to see where behavior changes.",
    visual: (
      <table className={s.matrix}>
        <caption>Release comparison</caption>
        <thead>
          <tr>
            <th scope="col">Check</th>
            <th scope="col">v1</th>
            <th scope="col">v2</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Tool selection</th>
            <td>Pass</td>
            <td>Pass</td>
          </tr>
          <tr>
            <th scope="row">Retry behavior</th>
            <td>Pass</td>
            <td className={s.alert}>Fail</td>
          </tr>
        </tbody>
      </table>
    ),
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
