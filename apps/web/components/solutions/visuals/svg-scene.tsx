"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { sortLoopDuration } from "./pick-and-sort";
import styles from "./svg-scenes.module.css";

export type VisualProps = { reduced: boolean | null };

const SceneClock = createContext({ elapsed: 0, reduced: true });

function ease(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

export function SceneResult({ children }: { children: ReactNode }) {
  const { elapsed, reduced } = useContext(SceneClock);
  const opacity = reduced
    ? 1
    : 0.18 +
      0.82 * ease((elapsed - 5200) / 600) * ease((8000 - elapsed) / 600);
  return (
    <g opacity={opacity} data-scene-result="true">
      {children}
    </g>
  );
}

export function MotionPacket({
  points,
  start = 1600,
  end = 5200,
  warning = false,
}: {
  points: readonly (readonly [number, number])[];
  start?: number;
  end?: number;
  warning?: boolean;
}) {
  const { elapsed, reduced } = useContext(SceneClock);
  const progress = ease((elapsed - start) / (end - start));
  const segment = Math.min(
    Math.floor(progress * (points.length - 1)),
    points.length - 2,
  );
  const local = progress * (points.length - 1) - segment;
  const from = points[segment]!;
  const to = points[segment + 1]!;
  return (
    <circle
      cx={from[0] + (to[0] - from[0]) * local}
      cy={from[1] + (to[1] - from[1]) * local}
      r="4.5"
      fill={warning ? "var(--scene-orange)" : "var(--scene-blue)"}
      stroke="var(--background)"
      strokeWidth="2"
      opacity={!reduced && elapsed >= start && elapsed < end ? 1 : 0}
      data-motion-packet="true"
    />
  );
}

export function SvgScene({
  title,
  description,
  caption,
  reduced,
  children,
  stages = ["Input", "Action", "Result"],
  variant = "full",
}: VisualProps & {
  title: string;
  description: string;
  caption: string;
  children: ReactNode | ((elapsed: number) => ReactNode);
  stages?: readonly [string, string, string];
  /**
   * "compact" drops the toolbar and caption chrome so the scene reads as a
   * plain artifact card, matching the other gallery illustrations.
   */
  variant?: "full" | "compact";
}) {
  const id = useId().replaceAll(":", "");
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const clock = useRef(0);
  const running = visible && pageVisible && reduced === false && !paused;

  useEffect(() => {
    if (!running) return;
    let request = 0;
    let previous: number | undefined;
    const tick = (now: number) => {
      if (previous !== undefined) clock.current += Math.min(now - previous, 64);
      previous = now;
      setElapsed(clock.current % sortLoopDuration);
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [running]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting)),
      { threshold: 0.15 },
    );
    if (ref.current) observer.observe(ref.current);
    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const compact = variant === "compact";

  return (
    <figure
      ref={ref}
      className={styles.scene}
      data-variant={variant}
      data-running={running}
      data-reduced={reduced !== false}
      data-duration={sortLoopDuration}
      data-stage={
        elapsed < 1600 ? "input" : elapsed < 5200 ? "action" : "result"
      }
      style={{ "--scene-time": `${elapsed}ms` } as CSSProperties}
    >
      {!compact && (
        <div className={styles.toolbar}>
          <p>{title}</p>
          <span className={styles.example}>
            Illustrative
            {reduced === false
              ? ` · ${stages[elapsed < 1600 ? 0 : elapsed < 5200 ? 1 : 2]}`
              : ""}
          </span>
        </div>
      )}
      <svg
        viewBox="0 0 480 340"
        fill="none"
        role="img"
        aria-labelledby={`${id}-title ${id}-desc`}
      >
        <title id={`${id}-title`}>{title}</title>
        <desc id={`${id}-desc`}>{description}</desc>
        <defs>
          <pattern
            id={`${id}-grid`}
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx="1"
              cy="1"
              r="0.65"
              fill="currentColor"
              className={styles.gridDot}
            />
          </pattern>
        </defs>
        <rect width="480" height="340" fill={`url(#${id}-grid)`} />
        <SceneClock.Provider value={{ elapsed, reduced: reduced !== false }}>
          {typeof children === "function"
            ? children(reduced !== false ? 0 : elapsed)
            : children}
        </SceneClock.Provider>
      </svg>
      {!compact && (
        <figcaption className={styles.caption}>
          <p>{caption}</p>
          {reduced === false && (
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              aria-pressed={paused}
              aria-label={`Pause animation: ${title}`}
            >
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                aria-hidden="true"
                fill="currentColor"
              >
                {paused ? (
                  <path d="M4 2.5 13 8l-9 5.5Z" />
                ) : (
                  <path d="M4 3h3v10H4zm5 0h3v10H9z" />
                )}
              </svg>
              {paused ? "Play" : "Pause"}
            </button>
          )}
        </figcaption>
      )}
    </figure>
  );
}

export function DiagramNode({
  x,
  y,
  width = 136,
  title,
  subtitle,
  accent = false,
}: {
  x: number;
  y: number;
  width?: number;
  title: string;
  subtitle?: string;
  accent?: boolean;
}) {
  return (
    <g className={accent ? styles.accentNode : styles.node}>
      <rect x={x} y={y} width={width} height="64" rx="8" />
      <text
        x={x + 14}
        y={y + (subtitle ? 27 : 38)}
        className={styles.nodeTitle}
      >
        {title}
      </text>
      {subtitle && (
        <text x={x + 14} y={y + 46} className={styles.meta}>
          {subtitle}
        </text>
      )}
    </g>
  );
}

export function CheckMark({
  x,
  y,
  warning = false,
}: {
  x: number;
  y: number;
  warning?: boolean;
}) {
  return (
    <g className={warning ? styles.warning : styles.check}>
      <circle cx={x} cy={y} r="10" />
      <path
        d={warning ? `M${x} ${y - 4}v5m0 3v.5` : `M${x - 4} ${y}l3 3 5-6`}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}
