import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import catalogStyles from "@/components/datasets/datasets.module.css";
import styles from "./home.module.css";

const services = [
  {
    number: "01",
    slug: "benchmarking",
    title: "Measure",
    line: "Know where your agent stands.",
    tags: "Benchmarking / Evaluation",
    kind: "measure",
  },
  {
    number: "02",
    slug: "enterprise-agents",
    title: "Build",
    line: "Turn real workflows into reliable agents.",
    tags: "Enterprise agents / Readiness",
    kind: "build",
  },
  {
    number: "03",
    slug: "fine-tuning",
    title: "Improve",
    line: "Close the gaps that hold your model back.",
    tags: "Fine-tuning / Reinforcement learning",
    kind: "improve",
  },
  {
    number: "04",
    slug: "monitoring",
    title: "Operate",
    line: "Keep quality intact with every release.",
    tags: "Monitoring / Regression testing",
    kind: "operate",
  },
] as const;

function ServiceDiagram({ kind }: { kind: (typeof services)[number]["kind"] }) {
  return (
    <svg
      viewBox="0 0 240 108"
      fill="none"
      aria-hidden="true"
      className={styles.miniVisual}
    >
      {kind === "measure" && (
        <>
          {[24, 50, 76].map((y, index) => (
            <g key={y}>
              <circle
                cx="18"
                cy={y + 4}
                r="3"
                fill="currentColor"
                opacity="0.35"
              />
              <path
                d={`M32 ${y + 4}H222`}
                stroke="var(--border)"
                strokeDasharray="2 4"
              />
              <rect
                x="32"
                y={y}
                width={[90, 150, 115][index]}
                height="8"
                rx="4"
                fill="currentColor"
                opacity={index === 1 ? 0.85 : 0.3}
              />
            </g>
          ))}
        </>
      )}
      {kind === "build" && (
        <>
          <path
            d="M44 54h152M120 54V20M120 54v34"
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeDasharray="3 4"
          />
          {[
            { x: 16, y: 34, w: 52 },
            { x: 94, y: 34, w: 52 },
            { x: 172, y: 34, w: 52 },
          ].map((node, i) => (
            <g key={node.x}>
              <rect
                x={node.x}
                y={node.y}
                width={node.w}
                height="40"
                rx="7"
                fill="var(--background)"
                stroke="currentColor"
                strokeOpacity="0.4"
              />
              {i === 1 ? (
                <path
                  d="m111 54 6 6 12-13"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              ) : (
                <circle cx={node.x + 26} cy="54" r="6" stroke="currentColor" />
              )}
            </g>
          ))}
          <circle cx="120" cy="16" r="4" fill="var(--ambient-orange)" />
          <circle cx="120" cy="92" r="4" fill="currentColor" />
        </>
      )}
      {kind === "improve" && (
        <>
          {[24, 54, 84].map((y) => (
            <path
              key={y}
              d={`M16 ${y}H224`}
              stroke="var(--border)"
              strokeDasharray="2 4"
            />
          ))}
          <path
            d="M16 87C54 83 67 58 98 49S151 32 176 25 204 20 224 17"
            stroke="var(--ambient-orange)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M16 92C54 89 67 68 98 61S151 46 176 40 204 42 224 45"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle
            cx="176"
            cy="40"
            r="5"
            fill="var(--background)"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M176 12v80"
            stroke="currentColor"
            strokeDasharray="3 4"
            strokeOpacity="0.4"
          />
        </>
      )}
      {kind === "operate" && (
        <>
          <path
            d="M16 54h30l10-18 14 38 16-52 18 64 16-44 12 12h92"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="196"
            cy="54"
            r="15"
            fill="var(--background)"
            stroke="currentColor"
            strokeOpacity="0.3"
          />
          <path d="m190 54 4 4 8-9" stroke="currentColor" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

export function ServiceList() {
  return (
    <div>
      <ol className="grid gap-4 sm:grid-cols-2">
        {services.map((service) => (
          <li key={service.number} className="min-w-0">
            <Link
              href={`/solutions#${service.slug}`}
              className={`${catalogStyles.libraryCard} ${styles.serviceCard} group flex h-full flex-col overflow-hidden rounded-panel border border-dashed border-border-strong bg-background p-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:p-6`}
            >
              <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
                <span>{service.number}</span>
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={16}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                />
              </div>
              <div className="my-6">
                <ServiceDiagram kind={service.kind} />
              </div>
              <h3 className="text-2xl font-medium tracking-[-0.025em]">
                {service.title}
              </h3>
              <p className="mb-6 mt-3 text-sm leading-6 text-muted-foreground">
                {service.line}
              </p>
              <p className="mt-auto border-t border-border pt-4 font-mono text-xs leading-5 text-muted-foreground">
                {service.tags}
              </p>
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-sm leading-6 text-muted-foreground">
        Building for the physical world?{" "}
        <Link
          href="/solutions#physical-ai"
          className="inline-flex min-h-11 items-center gap-1 rounded-control text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          Explore physical AI{" "}
          <HugeiconsIcon icon={ArrowRight01Icon} size={14} aria-hidden="true" />
        </Link>
      </p>
    </div>
  );
}
