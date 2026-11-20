"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import styles from "./svg-scenes.module.css";

export type VisualProps = { reduced: boolean | null };

export function SvgScene({
  title,
  description,
  caption,
  reduced,
  children,
}: VisualProps & {
  title: string;
  description: string;
  caption: string;
  children: ReactNode;
}) {
  const id = useId().replaceAll(":", "");
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting)),
      { threshold: 0.15 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <figure
      ref={ref}
      className={styles.scene}
      data-running={visible && reduced === false && !paused}
      data-reduced={reduced !== false}
    >
      <div className={styles.toolbar}>
        <p>{title}</p>
        <span className={styles.example}>Illustrative</span>
      </div>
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
        {children}
      </svg>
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
