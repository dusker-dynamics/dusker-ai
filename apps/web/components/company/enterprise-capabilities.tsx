function EvaluationVisual() {
  return (
    <svg
      viewBox="0 0 320 250"
      role="img"
      aria-label="A task trace feeds expert review of reasoning, tool use, and response quality."
      className="h-[250px] w-full font-sans text-primary-ink"
      fill="none"
    >
      <rect
        x="24"
        y="40"
        width="102"
        height="170"
        rx="10"
        className="fill-surface-raised stroke-border"
      />
      <text
        x="75"
        y="66"
        textAnchor="middle"
        fontSize="14"
        className="fill-foreground"
      >
        Task trace
      </text>
      <path d="M75 91V181" stroke="currentColor" strokeWidth="1.5" />
      {[
        { label: "Input", y: 98 },
        { label: "Action", y: 139 },
        { label: "Answer", y: 180 },
      ].map(({ label, y }) => (
        <g key={label}>
          <rect
            x="37"
            y={y - 18}
            width="76"
            height="30"
            rx="5"
            className="fill-primary-soft"
          />
          <text
            x="75"
            y={y + 2}
            textAnchor="middle"
            fontSize="14"
            fill="currentColor"
          >
            {label}
          </text>
        </g>
      ))}
      <text
        x="227"
        y="36"
        textAnchor="middle"
        fontSize="14"
        className="fill-muted-foreground"
      >
        Expert review
      </text>
      <path
        d="M126 125H142M142 80V176M142 80H158M142 128H158M142 176H158"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {[
        { label: "Reasoning", y: 80 },
        { label: "Tool use", y: 128 },
        { label: "Response quality", y: 176 },
      ].map(({ label, y }) => (
        <g key={label}>
          <rect
            x="158"
            y={y - 18}
            width="138"
            height="36"
            rx="6"
            className="fill-surface-raised stroke-border"
          />
          <text
            x="227"
            y={y + 5}
            textAnchor="middle"
            fontSize="14"
            className="fill-foreground"
          >
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function LanguageVisual() {
  return (
    <svg
      viewBox="0 0 320 250"
      role="img"
      aria-label="A globe connects language and domain knowledge in a shared network, without representing office locations."
      className="h-[250px] w-full font-sans text-primary-ink"
      fill="none"
    >
      <g className="stroke-border" strokeWidth="1.5">
        <path d="M78 51L160 124L260 57M160 124L61 195L242 205L260 57" />
        <path d="M78 51L61 195M160 124L242 205" />
      </g>
      <path
        d="M78 51L160 124L242 205M61 195L160 124L260 57"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="160"
        cy="124"
        r="57"
        className="fill-surface-raised"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <ellipse
        cx="160"
        cy="124"
        rx="27"
        ry="57"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <ellipse
        cx="160"
        cy="124"
        rx="57"
        ry="23"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M103 124H217M160 67V181"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="260" cy="57" r="8" className="fill-primary-soft" />
      <circle cx="260" cy="57" r="3" fill="currentColor" />
      <circle cx="61" cy="195" r="8" className="fill-primary-soft" />
      <circle cx="61" cy="195" r="3" fill="currentColor" />
      <rect
        x="24"
        y="32"
        width="108"
        height="38"
        rx="6"
        className="fill-surface-raised stroke-border"
      />
      <text
        x="78"
        y="56"
        textAnchor="middle"
        fontSize="14"
        className="fill-foreground"
      >
        Languages
      </text>
      <rect
        x="188"
        y="186"
        width="108"
        height="38"
        rx="6"
        className="fill-surface-raised stroke-border"
      />
      <text
        x="242"
        y="210"
        textAnchor="middle"
        fontSize="14"
        className="fill-foreground"
      >
        Domains
      </text>
    </svg>
  );
}

function WorkflowVisual() {
  return (
    <svg
      viewBox="0 0 320 250"
      role="img"
      aria-label="Data and review sit inside a protected trust boundary, connected to an audit trail."
      className="h-[250px] w-full font-sans text-primary-ink"
      fill="none"
    >
      <rect
        x="24"
        y="30"
        width="272"
        height="162"
        rx="12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="5 5"
      />
      <rect x="98" y="18" width="124" height="24" className="fill-background" />
      <text
        x="160"
        y="35"
        textAnchor="middle"
        fontSize="14"
        fill="currentColor"
      >
        Trust boundary
      </text>
      <circle cx="160" cy="97" r="36" className="fill-primary-soft" />
      <g stroke="currentColor" strokeWidth="1.5">
        <path d="M147 94V82a13 13 0 0 1 26 0V94" />
        <rect x="140" y="94" width="40" height="30" rx="5" />
        <path d="M160 106V113" strokeLinecap="round" />
        <path d="M116 150H160V133M160 150H204M160 168V211M64 211H256" />
      </g>
      {[
        { label: "Data", x: 40 },
        { label: "Review", x: 204 },
      ].map(({ label, x }) => (
        <g key={label}>
          <rect
            x={x}
            y="133"
            width="76"
            height="35"
            rx="6"
            className="fill-surface-raised stroke-border"
          />
          <text
            x={x + 38}
            y="155"
            textAnchor="middle"
            fontSize="14"
            className="fill-foreground"
          >
            {label}
          </text>
        </g>
      ))}
      {[64, 112, 160, 208, 256].map((x) => (
        <circle
          key={x}
          cx={x}
          cy="211"
          r="4"
          className="fill-surface-raised"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      ))}
      <text
        x="160"
        y="237"
        textAnchor="middle"
        fontSize="14"
        className="fill-muted-foreground"
      >
        Audit trail
      </text>
    </svg>
  );
}

export function EnterpriseCapabilities() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <article
        className={`${catalogStyles.libraryCard} overflow-hidden rounded-panel border border-dashed border-border-strong bg-background`}
      >
        <div className="border-b border-border">
          <EvaluationVisual />
        </div>
        <div className="p-6">
          <h3 className="text-[22px] font-medium leading-tight tracking-[-0.025em] text-foreground">
            Expert-led evaluation
          </h3>
          <p className="mt-3 text-[15px] leading-6 text-muted-foreground">
            Human review of reasoning, tool use, and response quality.
          </p>
        </div>
      </article>

      <article
        className={`${catalogStyles.libraryCard} overflow-hidden rounded-panel border border-dashed border-border-strong bg-background`}
      >
        <div className="border-b border-border">
          <LanguageVisual />
        </div>
        <div className="p-6">
          <h3 className="text-[22px] font-medium leading-tight tracking-[-0.025em] text-foreground">
            Language &amp; domain scale
          </h3>
          <p className="mt-3 text-[15px] leading-6 text-muted-foreground">
            Specialist knowledge across languages and industries.
          </p>
        </div>
      </article>

      <article
        className={`${catalogStyles.libraryCard} overflow-hidden rounded-panel border border-dashed border-border-strong bg-background`}
      >
        <div className="border-b border-border">
          <WorkflowVisual />
        </div>
        <div className="p-6">
          <h3 className="text-[22px] font-medium leading-tight tracking-[-0.025em] text-foreground">
            Protected workflows
          </h3>
          <p className="mt-3 text-[15px] leading-6 text-muted-foreground">
            Protected data handling with an auditable delivery trail.
          </p>
        </div>
      </article>
    </div>
  );
}
import catalogStyles from "@/components/datasets/datasets.module.css";
