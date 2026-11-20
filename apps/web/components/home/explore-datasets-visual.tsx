import s from "./home-visuals.module.css";

export function DatasetsVisual() {
  return (
    <svg viewBox="0 0 420 280" fill="none" aria-hidden="true" className={s.svg}>
      <ellipse cx="210" cy="150" rx="110" ry="90" className={s.blueWash} />
      <rect
        x="88"
        y="58"
        width="209"
        height="146"
        rx="9"
        className={s.paper}
        transform="rotate(-8 192 130)"
      />
      <rect
        x="106"
        y="50"
        width="209"
        height="146"
        rx="9"
        className={s.paper}
        transform="rotate(5 210 123)"
      />
      <g className={s.lift}>
        <rect
          x="101"
          y="69"
          width="218"
          height="150"
          rx="9"
          className={s.paper}
        />
        <path d="M101 103h218" className={s.rule} />
        <rect
          x="115"
          y="80"
          width="20"
          height="13"
          rx="3"
          className={s.blueWash}
        />
        <path
          d="m123 83-3 3 3 3m4-6 3 3-3 3"
          className={s.blueStroke}
          strokeWidth="1"
        />
        <text x="145" y="90" className={s.smallText}>
          dataset / schema
        </text>
        {[
          { label: "task_id", type: "string", y: 127 },
          { label: "input", type: "context", y: 157 },
          { label: "reference", type: "verified", y: 187 },
        ].map((row) => (
          <g key={row.label}>
            <rect
              x="115"
              y={row.y - 8}
              width="5"
              height="5"
              rx="1"
              className={s.blueFill}
              opacity="0.6"
            />
            <text x="130" y={row.y} className={s.text}>
              {row.label}
            </text>
            <text x="300" y={row.y} textAnchor="end" className={s.smallText}>
              {row.type}
            </text>
            <path d={`M115 ${row.y + 10}H305`} className={s.rule} />
          </g>
        ))}
      </g>
      <circle
        cx="310"
        cy="210"
        r="24"
        className={s.blueWash}
        stroke="var(--ambient-blue)"
        strokeOpacity="0.4"
      />
      <path d="m300 210 7 7 13-15" className={s.blueStroke} strokeWidth="2" />
      <circle cx="91" cy="64" r="4" className={s.coralFill} />
      <path
        d="M70 196h14m-7-7v14m264-91h12m-6-6v12"
        className={s.coralStroke}
        opacity="0.6"
      />
    </svg>
  );
}
