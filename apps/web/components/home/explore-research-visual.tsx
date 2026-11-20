import s from "./home-visuals.module.css";

export function ResearchVisual() {
  return (
    <svg viewBox="0 0 420 280" fill="none" aria-hidden="true" className={s.svg}>
      <circle cx="210" cy="140" r="96" className={s.blueWash} />
      <rect
        x="100"
        y="43"
        width="190"
        height="188"
        rx="9"
        className={s.paper}
        transform="rotate(-9 195 137)"
      />
      <g className={s.lift}>
        <rect
          x="117"
          y="37"
          width="190"
          height="196"
          rx="9"
          className={s.paper}
        />
        <path d="M135 61h28" className={s.blueStroke} strokeWidth="3" />
        <text x="135" y="88" className={s.text}>
          A question. Then evidence.
        </text>
        <path d="M135 103h150m-150 9h126" className={s.rule} />
        <rect
          x="135"
          y="129"
          width="154"
          height="75"
          rx="5"
          className={s.blueWash}
        />
        <path
          d="M147 148h130m-130 21h130m-130 21h130"
          className={s.rule}
          strokeDasharray="2 4"
        />
        <path
          d="M147 188c21-2 27-11 44-16s29-11 44-19 26-9 42-12"
          className={s.coralStroke}
        />
        <path
          d="M147 192c21-2 27-8 44-11s29-11 44-14 26 0 42 5"
          className={s.blueStroke}
          strokeWidth="2"
        />
        <circle
          cx="235"
          cy="167"
          r="4"
          fill="var(--background)"
          stroke="var(--ambient-blue)"
          strokeWidth="1.5"
        />
        <path d="M135 218h54m12 0h35" className={s.rule} />
      </g>
      <rect
        x="244"
        y="196"
        width="102"
        height="35"
        rx="17.5"
        fill="var(--background)"
        stroke="var(--ambient-blue)"
        strokeOpacity="0.4"
      />
      <circle cx="262" cy="213" r="4" className={s.coralFill} />
      <text x="274" y="217" className={s.smallText}>
        In review
      </text>
      <path
        d="M65 94h15m-7-7v14m253-8h12m-6-6v12"
        className={s.blueStroke}
        opacity="0.45"
      />
    </svg>
  );
}
