import Link from "next/link";
import s from "./service-scenes.module.css";

const scenes = [
  { slug: "evaluation", title: "Agent evaluation", text: "See exactly which requirement an attempt missed.", label: "Verifier report", rows: [["Window partitions", "passed"], ["Tied values", "passed"], ["Joined rows", "failed"]], receipt: "Trial 04", result: "103 / 104 new tests" },
  { slug: "enterprise-agents", title: "Enterprise agents", text: "Connect a tool-using agent to a workflow your team already runs.", label: "Invoice review", rows: [["Read invoice", "extracted"], ["Find purchase order", "matched"], ["Route exception", "queued"]], receipt: "Human review", result: "Amount mismatch" },
  { slug: "fine-tuning", title: "Fine-tuning", text: "Turn missed cases into training examples, then check them on held-out tasks.", label: "Training batch", rows: [["Failed trajectory", "sampled"], ["Expert correction", "paired"], ["Training split", "sealed"]], receipt: "Checkpoint 02", result: "Ready to evaluate" },
  { slug: "monitoring", title: "Monitoring", text: "Replay the same suite on each release to catch changes in behavior.", label: "Release comparison", rows: [["Tool selection", "unchanged"], ["Task completion", "unchanged"], ["Retry behavior", "regressed"]], receipt: "Release gate", result: "Review regression" },
] as const;

export function ServiceScenes() {
  return <div className={s.gallery}>{scenes.map((scene, i) => <Link key={scene.slug} href={`/solutions#${scene.slug}`} className={s.tile}>
    <div className={s.canvas}>
      <div className={s.sheet}><div className={s.heading}><code>0{i + 1}</code>{scene.label}</div>
        {scene.rows.map(([name, state]) => <div key={name} className={s.row}><span>{name}</span><code>{state}</code></div>)}
      </div>
      <div className={s.receipt}><i aria-hidden="true"/><span>{scene.receipt}</span><code>{scene.result}</code></div>
    </div>
    <div className={s.copy}><h3>{scene.title} <span aria-hidden="true">↗</span></h3><p>{scene.text}</p></div>
  </Link>)}</div>;
}
