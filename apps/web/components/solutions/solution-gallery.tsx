import Link from "next/link";
import styles from "./solution-gallery.module.css";

const services = [
  {
    id: "benchmarking",
    title: "AI Agent Benchmarking",
    text: "Real-world tasks. Reproducible scores.",
    detail:
      "Task suites, pinned environments, and a baseline you can compare against.",
    label: "01 / MEASURE",
    art: "gauge",
  },
  {
    id: "evaluation",
    title: "AI Agent Evaluation",
    text: "Evidence behind every verdict.",
    detail:
      "Scoring rubrics and trace-level reviews that explain where an agent fails.",
    label: "02 / UNDERSTAND",
    art: "scan",
  },
  {
    id: "enterprise-agents",
    title: "Enterprise AI Agents",
    text: "Your workflow. Connected.",
    detail:
      "Purpose-built agents with tool integrations and human review points.",
    label: "03 / BUILD",
    art: "network",
  },
  {
    id: "readiness",
    title: "Readiness & Risk",
    text: "Confidence before deployment.",
    detail: "Failure modes, risk assessments, and clear release criteria.",
    label: "04 / VERIFY",
    art: "shield",
  },
  {
    id: "monitoring",
    title: "Monitoring & Regression",
    text: "Keep every release in view.",
    detail: "Regression suites built around the behavior your users depend on.",
    label: "05 / OPERATE",
    art: "signal",
  },
  {
    id: "fine-tuning",
    title: "Fine-tuning & RL",
    text: "Improve what matters.",
    detail:
      "Training and checkpoint selection validated against held-out tasks.",
    label: "06 / IMPROVE",
    art: "layers",
  },
  {
    id: "physical-ai",
    title: "Physical AI",
    text: "From demonstration to action.",
    detail:
      "Expert demonstration data and evaluation workflows for embodied systems.",
    label: "07 / EMBODY",
    art: "robot",
  },
] as const;

function Artwork({ kind, id }: { kind: string; id: string }) {
  return (
    <svg
      viewBox="0 0 440 280"
      fill="none"
      className={styles.art}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${id}-halo`}>
          <stop stopColor="#f2744c" stopOpacity=".35" />
          <stop offset="1" stopColor="#f2744c" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={`${id}-metal`}
          x1="120"
          y1="30"
          x2="300"
          y2="260"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#555b5e" />
          <stop offset=".48" stopColor="#282e30" />
          <stop offset="1" stopColor="#171c1e" />
        </linearGradient>
        <linearGradient
          id={`${id}-accent`}
          x1="100"
          y1="0"
          x2="340"
          y2="240"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#ffb48e" />
          <stop offset="1" stopColor="#ec5932" />
        </linearGradient>
        <pattern
          id={`${id}-grid`}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path d="M24 0H0V24" stroke="#aab5b9" strokeOpacity=".06" />
        </pattern>
      </defs>
      <rect width="440" height="280" fill={`url(#${id}-grid)`} />
      <ellipse cx="220" cy="160" rx="170" ry="130" fill={`url(#${id}-halo)`} />
      {kind === "gauge" && (
        <>
          {[105, 120, 138].map((r) => (
            <path
              key={r}
              d={`M${220 - r} 218a${r} ${r} 0 0 1 ${r * 2} 0`}
              stroke="#485054"
              strokeOpacity=".7"
            />
          ))}
          {Array.from({ length: 31 }, (_, i) => {
            const a = Math.PI + (i * Math.PI) / 30;
            return (
              <line
                key={i}
                x1={220 + 148 * Math.cos(a)}
                y1={218 + 148 * Math.sin(a)}
                x2={220 + (i % 5 === 0 ? 168 : 159) * Math.cos(a)}
                y2={218 + (i % 5 === 0 ? 168 : 159) * Math.sin(a)}
                stroke={i < 23 ? "#f98258" : "#42494b"}
                strokeWidth={i % 5 === 0 ? 3 : 2}
              />
            );
          })}
          <path
            d="M100 218a120 120 0 0 1 205-85"
            stroke={`url(#${id}-accent)`}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path d="M220 218L301 139" stroke="#fcb18b" strokeWidth="2" />
          <circle
            cx="220"
            cy="218"
            r="18"
            fill={`url(#${id}-metal)`}
            stroke="#747b7d"
          />
          <circle cx="220" cy="218" r="5" fill="#fa956c" />
          <text
            x="220"
            y="175"
            textAnchor="middle"
            fill="var(--muted-foreground)"
            fontSize="11"
          >
            CAPABILITY / BASELINE
          </text>
        </>
      )}
      {kind === "scan" && (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${i * 15} ${-i * 13})`}>
              <rect
                x="110"
                y="65"
                width="200"
                height="166"
                rx="8"
                fill={`url(#${id}-metal)`}
                stroke="#62686a"
                strokeOpacity=".65"
              />
            </g>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect
                x="155"
                y={66 + i * 32}
                width="13"
                height="13"
                rx="3"
                stroke={i === 2 ? "#f8976e" : "#7f8c89"}
              />
              <path
                d={`M180 ${72 + i * 32}h${i === 1 ? 83 : 103}`}
                stroke="#6b7776"
              />
              <path d={`M180 ${79 + i * 32}h62`} stroke="#424c4c" />
            </g>
          ))}
          <rect
            x="106"
            y="130"
            width="240"
            height="40"
            fill="#ff8858"
            opacity=".07"
          />
          <path
            d="M95 150H355"
            stroke="#ff9f78"
            strokeWidth="2"
            className={styles.scan}
          />
          <circle cx="355" cy="150" r="4" fill="#ff9f78" />
        </>
      )}
      {kind === "network" && (
        <>
          {[70, 105, 140].map((r) => (
            <circle
              key={r}
              cx="220"
              cy="140"
              r={r}
              stroke="#414c4e"
              strokeDasharray={r === 140 ? "2 6" : undefined}
            />
          ))}
          {[
            [70, 65],
            [370, 65],
            [70, 215],
            [370, 215],
          ].map(([x, y], i) => (
            <g key={i}>
              <path
                d={`M${x} ${y}H${x! < 220 ? 140 : 300}Q220 ${y} 220 140`}
                stroke="#9d806e"
              />
              <rect
                x={x! - 26}
                y={y! - 22}
                width="52"
                height="44"
                rx="5"
                fill={`url(#${id}-metal)`}
                stroke="#64706d"
              />
              <path
                d={`M${x! - 10} ${y! - 6}h20m-20 6h14m-14 6h18`}
                stroke="#b6c3be"
              />
            </g>
          ))}
          <rect
            x="185"
            y="105"
            width="70"
            height="70"
            rx="12"
            fill={`url(#${id}-metal)`}
            stroke="#ec9871"
          />
          <path
            d="M207 122h12c24 0 24 36 0 36h-12z"
            stroke="#fbc4a6"
            strokeWidth="3"
          />
          <circle
            cx="220"
            cy="35"
            r="4"
            fill="#f7a579"
            className={styles.pulse}
          />
        </>
      )}
      {kind === "shield" && (
        <>
          <path
            d="M0 85h105q35 0 35 35v20m300 50H335q-35 0-35-35v-15M90 0v35q0 25 30 25h100m130 220v-35q0-25-30-25H220"
            stroke="#465155"
          />
          {[98, 78, 60].map((r, i) => (
            <circle
              key={r}
              cx="220"
              cy="140"
              r={r}
              fill={i === 2 ? `url(#${id}-accent)` : "none"}
              stroke={i === 0 ? "#785749" : "#b16a4d"}
              strokeOpacity=".65"
            />
          ))}
          <path
            d="M220 105l27 13v25c0 18-27 33-27 33s-27-15-27-33v-25z"
            fill="#ffe8d9"
          />
          <path d="m208 139 9 9 17-19" stroke="#c6653c" strokeWidth="3" />
          <path
            d="M48 85h25m292 105h25"
            stroke="#f88c60"
            strokeWidth="3"
            className={styles.pulse}
          />
        </>
      )}
      {kind === "signal" && (
        <>
          {[70, 120, 170, 220].map((y) => (
            <path key={y} d={`M40 ${y}H400`} stroke="#3d494b" />
          ))}
          <path
            d="M40 182h45l13-20 16 28 30-83 24 105 28-52h37l18-32 20 42h38l17-80 23 80h51"
            stroke="#738f8c"
            strokeWidth="2"
          />
          <path
            d="M40 190h45l13-12 16 18 30-53 24 63 28-32h37l18-12 20 24h38l17-96 23 80h51"
            stroke={`url(#${id}-accent)`}
            strokeWidth="2.5"
          />
          <path d="M326 40v195" stroke="#e69973" strokeDasharray="3 5" />
          <circle cx="326" cy="90" r="7" fill="#f78a5d" />
          <circle
            cx="326"
            cy="90"
            r="16"
            stroke="#f78a5d"
            opacity=".4"
            className={styles.pulse}
          />
          <rect
            x="269"
            y="20"
            width="115"
            height="24"
            rx="4"
            fill="#303432"
            stroke="#665c51"
          />
          <text x="326" y="36" textAnchor="middle" fill="#e9b092" fontSize="10">
            REGRESSION CHECK
          </text>
        </>
      )}
      {kind === "layers" && (
        <>
          {[2, 1, 0].map((i) => (
            <g key={i} transform={`translate(0 ${i * 44})`}>
              <path
                d="m220 34 130 65-130 65L90 99z"
                fill={`url(#${id}-metal)`}
                stroke="#64706f"
              />
              <path
                d="m90 99 130 65 130-65v12l-130 65-130-65z"
                fill="#1d2526"
                stroke="#424f50"
              />
              {[0, 1, 2, 3, 4].map((j) => (
                <circle
                  key={j}
                  cx={150 + j * 35}
                  cy={99 + (j % 2 ? 9 : -9)}
                  r="3"
                  fill={i === 0 ? "#f3a278" : "#78938e"}
                />
              ))}
            </g>
          ))}
          <path d="M220 53v180" stroke="#f1a580" strokeDasharray="3 6" />
          <circle
            cx="220"
            cy="53"
            r="6"
            fill="#ffbc92"
            className={styles.pulse}
          />
        </>
      )}
      {kind === "robot" && (
        <>
          <path
            d="m220 140 160 65-160 65-160-65zM100 190l160 65M140 173l160 65M180 157l160 65M100 222l160-65M140 238l160-65M180 254l160-65"
            stroke="#3e4d4f"
          />
          <ellipse
            cx="208"
            cy="213"
            rx="49"
            ry="18"
            fill="#202829"
            stroke="#63716f"
          />
          <path
            d="M190 205v-42l-48-50 19-22 64 59v55"
            fill={`url(#${id}-metal)`}
            stroke="#899894"
          />
          <path
            d="m151 100 74-58 18 20-70 60"
            fill={`url(#${id}-metal)`}
            stroke="#899894"
          />
          <circle cx="159" cy="106" r="18" fill="#283335" stroke="#bd8d6c" />
          <circle cx="159" cy="106" r="7" fill="#eb9469" />
          <circle cx="233" cy="53" r="12" fill="#37403e" stroke="#ce9a75" />
          <path
            d="m243 53 39 33m-11-10 18-2 12 19m-30-17-1 20 17 14"
            stroke="#b0bab3"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="m309 159 24 12v28l-24 12-24-12v-28z"
            stroke="#eea277"
            fill="#523b2f"
          />
          <path d="m285 171 24 12 24-12m-24 12v28" stroke="#eea277" />
          <path
            d="M299 111q29 6 12 39"
            stroke="#eea277"
            strokeDasharray="3 5"
          />
        </>
      )}
    </svg>
  );
}

export function SolutionGallery() {
  return (
    <div className={styles.grid}>
      {services.map((service) => (
        <article key={service.id} id={service.id} className={styles.card}>
          <div className={styles.copy}>
            <p className={styles.label}>{service.label}</p>
            <h3>{service.title}</h3>
            <p>{service.detail}</p>
          </div>
          <Artwork kind={service.art} id={`solution-${service.id}`} />
          <div className={styles.bottom}>
            <span>{service.text}</span>
            <Link
              href={`/company/contact?service=${service.id}`}
              aria-label={`Discuss ${service.title}`}
            >
              Let’s talk <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
