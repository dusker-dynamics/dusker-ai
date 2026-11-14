"use client";
import Link from "next/link";
import React from "react";
import { cn } from "@/lib/utils";

export type BookDemoVariant =
  | "lime"
  | "sky"
  | "rose"
  | "amber"
  | "emerald"
  | "violet"
  | "orange"
  | "magenta";

type BookDemoButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BookDemoVariant;
  href?: `/${string}`;
  onNavigate?: () => void;
};

const variantStyles: Record<
  BookDemoVariant,
  { from: string; to: string; dot: string }
> = {
  lime: {
    from: "var(--button-lime-start)",
    to: "var(--button-lime-end)",
    dot: "var(--button-lime-dot)",
  },
  sky: {
    from: "var(--button-sky-start)",
    to: "var(--button-sky-end)",
    dot: "var(--button-sky-dot)",
  },
  rose: {
    from: "var(--button-rose-start)",
    to: "var(--button-rose-end)",
    dot: "var(--button-rose-dot)",
  },
  amber: {
    from: "var(--button-amber-start)",
    to: "var(--button-amber-end)",
    dot: "var(--button-amber-dot)",
  },
  emerald: {
    from: "var(--button-emerald-start)",
    to: "var(--button-emerald-end)",
    dot: "var(--button-emerald-dot)",
  },
  violet: {
    from: "var(--button-violet-start)",
    to: "var(--button-violet-end)",
    dot: "var(--button-violet-dot)",
  },
  orange: {
    from: "var(--button-orange-start)",
    to: "var(--button-orange-end)",
    dot: "var(--button-orange-dot)",
  },
  magenta: {
    from: "var(--button-magenta-start)",
    to: "var(--button-magenta-end)",
    dot: "var(--button-magenta-dot)",
  },
};

const DoubleChevron = ({ index, color }: { index: number; color: string }) => {
  const base = index * 0.12;
  const dots: { cx: number; cy: number; d: number }[] = [
    { cx: 2, cy: 2, d: 0 },
    { cx: 5, cy: 5, d: 0.05 },
    { cx: 8, cy: 8, d: 0.1 },
    { cx: 5, cy: 11, d: 0.15 },
    { cx: 2, cy: 14, d: 0.2 },
    { cx: 6, cy: 2, d: 0.05 },
    { cx: 9, cy: 5, d: 0.1 },
    { cx: 12, cy: 8, d: 0.15 },
    { cx: 9, cy: 11, d: 0.2 },
    { cx: 6, cy: 14, d: 0.25 },
  ];
  return (
    <svg
      width="14"
      height="16"
      viewBox="0 0 14 16"
      className="shrink-0 overflow-visible"
      aria-hidden="true"
      focusable="false"
    >
      <g fill={color}>
        {dots.map((p, i) => (
          <circle
            key={i}
            cx={p.cx}
            cy={p.cy}
            r="1"
            className="bd-dot"
            style={{ animationDelay: `${base + p.d}s` }}
          />
        ))}
      </g>
    </svg>
  );
};

const BookDemoButton = ({
  className,
  children,
  variant = "sky",
  href,
  onNavigate,
  ...props
}: BookDemoButtonProps) => {
  const v = variantStyles[variant];
  const rootClassName = cn(
    "group/btn bd-root rounded-action relative inline-flex h-11 w-36 overflow-hidden transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.97]",
    className,
  );
  const rootStyle = {
    background:
      "linear-gradient(180deg, var(--button-shell-start) 0%, var(--button-shell-end) 100%)",
    boxShadow: "var(--button-shadow)",
  };

  const content = (
    <>
      <style>{`
          @keyframes bd-dot-wave {
            0%, 65%, 100% { opacity: 0.3; transform: translateX(0) scale(0.8); }
            32% { opacity: 1; transform: translateX(0.5px) scale(1.08); }
          }
          .bd-dot {
            transform-box: fill-box;
            transform-origin: center;
            /* Calm, slow shimmer at rest... */
            animation: bd-dot-wave 1.8s cubic-bezier(0.45,0.05,0.55,0.95) infinite;
          }
          /* ...that springs to life (and marches faster) on hover/focus. */
          .bd-root:hover .bd-dot,
          .bd-root:focus-visible .bd-dot {
            animation-duration: 0.95s;
          }
          @media (prefers-reduced-motion: reduce) {
            .bd-dot { animation: none; opacity: 1; transform: none; }
          }
        `}</style>

      <span className="absolute inset-y-0 right-4 flex items-center text-[14px] font-medium tracking-tight text-primary-foreground transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:translate-x-2 group-hover/btn:opacity-0 group-focus-visible/btn:translate-x-2 group-focus-visible/btn:opacity-0 motion-reduce:transition-none">
        {children || "Book a demo"}
      </span>

      <span
        className="rounded-control absolute bottom-1 left-1 top-1 z-10 flex w-9 items-center justify-start gap-2.5 overflow-hidden pl-3 pr-2.5 transition-[width,gap] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:w-[calc(100%-0.5rem)] group-focus-visible/btn:w-[calc(100%-0.5rem)] group-active/btn:w-[calc(100%-0.5rem)] motion-reduce:transition-none"
        style={{
          background: `linear-gradient(180deg, ${v.from} 0%, ${v.to} 100%)`,
          boxShadow: "var(--button-fill-shadow)",
        }}
      >
        <DoubleChevron index={0} color={v.dot} />
        <DoubleChevron index={1} color={v.dot} />
        <DoubleChevron index={2} color={v.dot} />
        <DoubleChevron index={3} color={v.dot} />
        <DoubleChevron index={4} color={v.dot} />
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={rootClassName}
        style={rootStyle}
        onClick={onNavigate}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={rootClassName}
      style={rootStyle}
      {...props}
    >
      {content}
    </button>
  );
};

BookDemoButton.displayName = "BookDemoButton";

export default BookDemoButton;
