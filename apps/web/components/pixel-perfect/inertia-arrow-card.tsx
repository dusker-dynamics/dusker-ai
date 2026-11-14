"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP, InertiaPlugin);

const VELOCITY = 25;

type InertiaArrowCardProps = {
  eyebrow?: string;
  title?: string;
  description?: string;
  href?: string;
  backgroundColor?: string;
  pillColor?: string;
  pillTextColor?: string;
  illustration?: "network" | "workflow";
  className?: string;
};

function CardIllustration({ variant }: { variant: "network" | "workflow" }) {
  if (variant === "workflow") {
    return (
      <svg
        viewBox="0 0 360 150"
        fill="none"
        className="absolute left-1/2 top-[19%] w-[76%] -translate-x-1/2 text-black/38 transition-transform duration-500 group-hover/card:-translate-y-1 motion-reduce:transition-none"
        aria-hidden="true"
      >
        <rect
          x="18"
          y="25"
          width="88"
          height="52"
          rx="13"
          stroke="currentColor"
          strokeWidth="2"
        />
        <rect
          x="136"
          y="49"
          width="88"
          height="52"
          rx="13"
          stroke="currentColor"
          strokeWidth="2"
        />
        <rect
          x="254"
          y="73"
          width="88"
          height="52"
          rx="13"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M106 51h20l-7-7m7 7-7 7M224 75h20l-7-7m7 7-7 7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="47" cy="51" r="7" fill="currentColor" />
        <path
          d="M61 45h28M61 55h20M154 69h52M154 80h38M272 93h52M272 104h34"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          opacity=".7"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 360 160"
      fill="none"
      className="absolute left-1/2 top-[17%] w-[76%] -translate-x-1/2 text-black/38 transition-transform duration-500 group-hover/card:scale-[1.03] motion-reduce:transition-none"
      aria-hidden="true"
    >
      <path
        d="m62 97 72-51 88 45 76-57M62 97l89 32 71-38 76 35M134 46l17 83M222 91l76 35M222 91l76-57"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="5 7"
      />
      <circle cx="62" cy="97" r="18" fill="currentColor" opacity=".2" />
      <circle cx="62" cy="97" r="7" fill="currentColor" />
      <circle cx="134" cy="46" r="13" fill="currentColor" opacity=".75" />
      <circle cx="151" cy="129" r="15" fill="currentColor" opacity=".5" />
      <circle cx="222" cy="91" r="21" fill="currentColor" opacity=".22" />
      <circle cx="222" cy="91" r="8" fill="currentColor" />
      <circle cx="298" cy="34" r="12" fill="currentColor" opacity=".65" />
      <circle cx="298" cy="126" r="16" fill="currentColor" opacity=".38" />
    </svg>
  );
}

const ArrowCell = () => (
  <span className="grid w-1/2 shrink-0 place-items-center">
    <svg
      viewBox="0 0 24 24"
      width="28"
      height="28"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18.5 12H5" />
      <path d="M13 18s6-4.42 6-6-6-6-6-6" />
    </svg>
  </span>
);

export default function InertiaArrowCard({
  eyebrow = "Outsource",
  title = "Build with an expert team.",
  description = "Bring the right specialists into your AI workflow.",
  href = "/talk-to-us",
  backgroundColor = "#b8dcff",
  pillColor = "#242124",
  pillTextColor = "#ffffff",
  illustration = "network",
  className,
}: InertiaArrowCardProps) {
  const rootRef = useRef<HTMLAnchorElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);
  const id = useId().replaceAll(":", "");
  const cardClipId = `inertia-card-${id}`;
  const pillClipId = `inertia-pill-${id}`;

  useGSAP(
    () => {
      const root = rootRef.current;
      const zone = zoneRef.current;
      const pill = pillRef.current;
      if (!root || !zone || !pill) return;

      let oldX = 0;
      let oldY = 0;
      let deltaX = 0;
      let deltaY = 0;

      const handleMove = (event: MouseEvent) => {
        deltaX = event.clientX - oldX;
        deltaY = event.clientY - oldY;
        oldX = event.clientX;
        oldY = event.clientY;
      };

      const handleEnter = () => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          return;
        }

        const timeline = gsap.timeline({
          onComplete: () => timeline.kill(),
        });
        timeline.timeScale(1.2);
        timeline.to(pill, {
          inertia: {
            x: { velocity: deltaX * VELOCITY, end: 0 },
            y: { velocity: deltaY * VELOCITY, end: 0 },
          },
        });
        timeline.fromTo(
          pill,
          { rotate: 0 },
          {
            duration: 0.4,
            rotate: (Math.random() - 0.5) * 20,
            yoyo: true,
            repeat: 1,
            ease: "power1.inOut",
          },
          "<",
        );
      };

      root.addEventListener("mousemove", handleMove);
      zone.addEventListener("mouseenter", handleEnter);

      return () => {
        root.removeEventListener("mousemove", handleMove);
        zone.removeEventListener("mouseenter", handleEnter);
      };
    },
    { scope: rootRef },
  );

  return (
    <Link
      ref={rootRef}
      href={href}
      onMouseEnter={() => setRunning(true)}
      onMouseLeave={() => setRunning(false)}
      onFocus={() => setRunning(true)}
      onBlur={() => setRunning(false)}
      className={cn(
        "group/card block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[#151515]",
        className,
      )}
    >
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id={cardClipId} clipPathUnits="objectBoundingBox">
            <path d="M0.06,0 H0.94 A0.06,0.06 0 0 1 1,0.06 V0.72 A0.06,0.06 0 0 1 0.94,0.78 H0.82 A0.06,0.06 0 0 0 0.76,0.84 V0.94 A0.06,0.06 0 0 1 0.7,1 H0.06 A0.06,0.06 0 0 1 0,0.94 V0.06 A0.06,0.06 0 0 1 0.06,0 Z" />
          </clipPath>
          <clipPath id={pillClipId} clipPathUnits="objectBoundingBox">
            <rect width="1" height="1" rx="0.32" ry="0.5" />
          </clipPath>
        </defs>
      </svg>

      <div className="relative">
        <div
          className="relative flex aspect-[1.12/1] min-h-80 flex-col overflow-hidden p-7 text-[#242124] sm:p-9"
          style={{
            clipPath: `url(#${cardClipId})`,
            backgroundColor,
          }}
        >
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-black/55">
            {eyebrow}
          </p>
          <CardIllustration variant={illustration} />
          <div className="relative z-10 mt-auto max-w-md pb-12">
            <h3 className="text-3xl font-medium leading-tight tracking-[-0.04em] sm:text-4xl">
              {title}
            </h3>
            <p className="mt-4 max-w-sm leading-7 text-black/60">
              {description}
            </p>
          </div>
        </div>

        <div
          ref={zoneRef}
          className="group absolute bottom-0 right-0 aspect-[25/16] w-[100px] sm:w-[112px]"
        >
          <div
            ref={pillRef}
            className="pointer-events-none flex h-full w-full items-center justify-center will-change-transform"
            style={{
              clipPath: `url(#${pillClipId})`,
              backgroundColor: pillColor,
              color: pillTextColor,
              boxShadow: "inset 0 0 0 1px rgb(36 33 36 / 0.14)",
            }}
          >
            <div className="h-full w-full overflow-hidden">
              <motion.div
                className="flex h-full w-[200%]"
                initial="rest"
                animate={running ? "run" : "rest"}
                variants={{
                  rest: { x: "-50%", transition: { duration: 0.3 } },
                  run: {
                    x: "0%",
                    transition: {
                      duration: 0.6,
                      ease: "linear",
                      repeat: Infinity,
                    },
                  },
                }}
              >
                <ArrowCell />
                <ArrowCell />
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
