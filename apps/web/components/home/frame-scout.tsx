"use client";

import { useEffect, useRef, useState } from "react";
import s from "./frame-scout.module.css";

export function FrameScout() {
  const [pose, setPose] = useState<"up" | "hidden" | "peek">("up");
  const timer = useRef<number | undefined>(undefined);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    import("./scout-scene").then(({ mountScout }) => {
      if (!cancelled) dispose = mountScout(surface);
    }).catch(() => { /* Keep the illustrated fallback if WebGL is unavailable. */ });
    return () => {
      cancelled = true;
      dispose?.();
      window.clearTimeout(timer.current);
    };
  }, []);

  function hide() {
    window.clearTimeout(timer.current);
    setPose("hidden");
    timer.current = window.setTimeout(() => {
      setPose("peek");
      timer.current = window.setTimeout(() => setPose("up"), 3600);
    }, 840);
  }

  return (
    <button type="button" className={s.scout} data-pose={pose} onClick={hide}
      aria-label="Play hide and seek with the Dusker scout">
      <canvas ref={canvas} aria-hidden="true" />
      <svg viewBox="0 0 300 182" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="scout-shell" x1=".06" y1=".05" x2=".85" y2=".96" gradientUnits="objectBoundingBox">
            <stop stopColor="#fffaf2"/><stop offset=".25" stopColor="#f6eee8"/>
            <stop offset=".54" stopColor="#c3cee1"/><stop offset=".74" stopColor="#8594b8"/>
            <stop offset=".91" stopColor="#526188"/><stop offset="1" stopColor="#383e5a"/>
          </linearGradient>
          <linearGradient id="scout-rim" x2=".9" y2=".65">
            <stop stopColor="#ffbe84"/><stop offset=".24" stopColor="#f37753"/>
            <stop offset=".59" stopColor="#8881bc"/><stop offset="1" stopColor="#495fa6"/>
          </linearGradient>
          <linearGradient id="scout-glass" x1="0" y1="0" x2=".8" y2="1">
            <stop stopColor="#485169"/><stop offset=".38" stopColor="#262936"/>
            <stop offset=".77" stopColor="#171a25"/><stop offset="1" stopColor="#34394e"/>
          </linearGradient>
          <linearGradient id="scout-digit" x2=".35" y2="1">
            <stop stopColor="#fffaf0"/><stop offset=".4" stopColor="#e9e8e8"/>
            <stop offset=".8" stopColor="#a2abc4"/><stop offset="1" stopColor="#657295"/>
          </linearGradient>
          <clipPath id="scout-edge"><path d="M0 0h300v161H0z"/></clipPath>
          <g id="scout-grip">
            <ellipse cx="0" cy="166" rx="20" ry="6" fill="#31394e" opacity=".16"/>
            <g fill="url(#scout-digit)" stroke="#747d94" strokeWidth=".7">
              <rect x="-18" y="149" width="13" height="20" rx="6.5" transform="rotate(8 -12 158)"/>
              <rect x="-6" y="146" width="14" height="26" rx="7"/>
              <rect x="7" y="150" width="12" height="19" rx="6" transform="rotate(-7 13 159)"/>
            </g>
          </g>
        </defs>
        <g clipPath="url(#scout-edge)">
          <g className={s.figure}>
            <path d="M78 175q5-50 62-50t79 50" fill="url(#scout-shell)" stroke="#818ba2"/>
            <g className={s.head}>
              <rect x="45" y="71" width="23" height="41" rx="11" fill="url(#scout-rim)"/>
              <rect x="231" y="68" width="22" height="43" rx="11" fill="url(#scout-rim)"/>
              <path d="M54 86C52 43 86 20 145 18c56-2 98 15 99 62 2 46-29 64-89 66-59 2-98-12-101-60Z"
                fill="url(#scout-shell)" stroke="#8d96a9" strokeWidth="1.3"/>
              <path d="M76 52c19-27 67-34 101-29" stroke="white" strokeWidth="3" strokeLinecap="round" opacity=".8"/>
              <rect x="66" y="45" width="163" height="82" rx="39" fill="url(#scout-rim)"/>
              <rect x="70" y="48" width="155" height="75" rx="35" fill="url(#scout-glass)" stroke="#343947"/>
              <path d="M84 65q14-16 45-13h36" stroke="#c6d2e9" opacity=".35" strokeLinecap="round"/>
              <g className={s.gaze}>
                <g className={s.eyes} fill="#c5e3ff">
                  <rect x="107" y="72" width="15" height="25" rx="7.5"/>
                  <rect x="170" y="72" width="15" height="25" rx="7.5"/>
                </g>
              </g>
              <circle cx="146" cy="132" r="2.5" fill="#ffc193"/>
            </g>
          </g>
        </g>
        <g className={s.hands}>
          <use href="#scout-grip" x="67"/>
          <use href="#scout-grip" x="225"/>
        </g>
      </svg>
    </button>
  );
}
