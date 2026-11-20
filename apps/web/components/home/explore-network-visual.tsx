import s from "./home-visuals.module.css";

const experts = [
  { x: 104, y: 89 },
  { x: 210, y: 48 },
  { x: 316, y: 89 },
  { x: 104, y: 191 },
  { x: 210, y: 232 },
  { x: 316, y: 191 },
];

export function NetworkVisual() {
  return (
    <svg viewBox="0 0 420 280" fill="none" aria-hidden="true" className={s.svg}>
      <ellipse
        cx="210"
        cy="140"
        rx="128"
        ry="91"
        className={s.rule}
        strokeDasharray="3 5"
      />
      <circle cx="210" cy="140" r="76" className={s.blueWash} />
      {experts.map((expert, index) => (
        <g key={index}>
          <path
            d={`M${expert.x} ${expert.y} 210 140`}
            className={s.blueStroke}
            opacity="0.25"
            strokeDasharray="3 4"
          />
          <circle cx={expert.x} cy={expert.y} r="22" className={s.paper} />
          <circle
            cx={expert.x}
            cy={expert.y - 5}
            r="5"
            className={
              index === 2 || index === 3 ? s.coralStroke : s.blueStroke
            }
          />
          <path
            d={`M${expert.x - 9} ${expert.y + 11}v-2a9 9 0 0 1 18 0v2`}
            className={
              index === 2 || index === 3 ? s.coralStroke : s.blueStroke
            }
          />
          <circle
            cx={expert.x + 16}
            cy={expert.y + 15}
            r="4"
            className={index === 2 || index === 3 ? s.coralFill : s.blueFill}
            stroke="var(--background)"
            strokeWidth="2"
          />
        </g>
      ))}
      <g className={s.lift}>
        <circle
          cx="210"
          cy="140"
          r="45"
          fill="var(--background)"
          stroke="var(--ambient-blue)"
          strokeOpacity="0.5"
        />
        <ellipse cx="210" cy="140" rx="19" ry="35" className={s.blueStroke} />
        <ellipse cx="210" cy="140" rx="35" ry="14" className={s.blueStroke} />
        <path d="M175 140h70m-35-35v70" className={s.blueStroke} />
        <circle cx="210" cy="140" r="35" className={s.blueStroke} />
      </g>
      <rect
        x="245"
        y="169"
        width="74"
        height="29"
        rx="14.5"
        fill="var(--background)"
        stroke="var(--border)"
      />
      <path d="m257 184 4 4 7-9" className={s.blueStroke} />
      <text x="274" y="188" className={s.smallText}>
        Expert
      </text>
    </svg>
  );
}
