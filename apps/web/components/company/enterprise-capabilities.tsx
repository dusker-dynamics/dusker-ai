import { HugeiconsIcon } from "@hugeicons/react";
import {
  CheckIcon,
  File01Icon,
  ShieldCheckIcon,
} from "@hugeicons/core-free-icons";
import catalog from "@/components/datasets/datasets.module.css";
import s from "./expertise-cards.module.css";

function EvaluationVisual() {
  return (
    <div className={s.review}>
      <div className={s.transcript}>
        <small>Task trace</small>
        <p>
          <code>01</code> Read the request
        </p>
        <p>
          <code>02</code> Choose a tool
        </p>
      </div>
      <div className={s.annotation}>
        <small>Expert note · Step 02</small>
        <strong>Right tool, missing context.</strong>
        <span>Ask for the file before editing.</span>
      </div>
    </div>
  );
}

function LanguageVisual() {
  return (
    <div className={s.match}>
      <div className={s.inputs}>
        <div>
          <small>Language</small>
          <strong>Japanese</strong>
        </div>
        <div>
          <small>Domain</small>
          <strong>Finance</strong>
        </div>
      </div>
      <div className={s.merge} aria-hidden="true" />
      <div className={s.assignment}>
        <HugeiconsIcon icon={File01Icon} size={21} aria-hidden="true" />
        <div>
          <small>Specialist brief</small>
          <strong>Review a financial summary</strong>
        </div>
      </div>
    </div>
  );
}

function WorkflowVisual() {
  return (
    <div className={s.audit}>
      <div className={s.sealed}>
        <HugeiconsIcon icon={ShieldCheckIcon} size={23} aria-hidden="true" />
        <div>
          <small>Protected workspace</small>
          <strong>Restricted review</strong>
        </div>
      </div>
      <div className={s.log}>
        <small>Audit trail</small>
        {["Access granted", "Review recorded", "Delivery logged"].map(
          (entry, i) => (
            <p key={entry}>
              <code>0{i + 1}</code>
              {entry}
              <HugeiconsIcon icon={CheckIcon} size={14} aria-hidden="true" />
            </p>
          ),
        )}
      </div>
    </div>
  );
}

const capabilities = [
  {
    title: "Expert-led evaluation",
    description: "Human review of reasoning, tool use, and response quality.",
    Visual: EvaluationVisual,
  },
  {
    title: "Language & domain scale",
    description: "Specialist knowledge across languages and industries.",
    Visual: LanguageVisual,
  },
  {
    title: "Protected workflows",
    description: "Protected data handling with an auditable delivery trail.",
    Visual: WorkflowVisual,
  },
];

export function EnterpriseCapabilities() {
  return (
    <div className={`${catalog.page} grid grid-cols-1 gap-5 lg:grid-cols-3`}>
      {capabilities.map(({ title, description, Visual }) => (
        <article
          key={title}
          className={`${catalog.libraryCard} ${s.capability}`}
        >
          <div className={s.canvas}>
            <Visual />
          </div>
          <div className="p-6">
            <h3 className="text-[22px] font-medium leading-tight tracking-[-0.025em]">
              {title}
            </h3>
            <p className="mt-2 text-[15px] leading-6 text-[#565656]">
              {description}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
