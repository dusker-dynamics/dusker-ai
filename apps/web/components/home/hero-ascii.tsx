"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Ascii } from "ascii.rest/react";
import * as cloudSea from "@/components/cloud-sea";

const motionQuery = "(prefers-reduced-motion: reduce)";
const getReducedMotion = () => window.matchMedia(motionQuery).matches;
const getServerReducedMotion = () => true;

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function HeroAscii() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );
  const [playback, setPlayback] = useState<boolean | null>(null);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const requestedPlayback = playback ?? !reducedMotion;
  const playing = requestedPlayback && visible && pageVisible;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(Boolean(entry?.isIntersecting));
    });
    if (ref.current) observer.observe(ref.current);
    const updateVisibility = () => setPageVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  return (
    <div ref={ref} className="absolute inset-0">
      <Ascii
        piece={cloudSea}
        options={{ fps: playing ? 15 : 0, motion: playback === true }}
        label="An animated coral-orange halftone sun above blue dusk clouds"
        className="absolute inset-x-0 top-1/2 -translate-y-1/2"
        style={{ width: "100%", margin: 0 }}
      />
      <button
        type="button"
        onClick={() => setPlayback(!requestedPlayback)}
        className="absolute bottom-4 right-4 inline-flex min-h-11 items-center rounded-control border border-background/30 bg-foreground/90 px-4 font-mono text-xs text-background transition-colors hover:bg-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background"
      >
        {requestedPlayback ? "Pause animation" : "Play animation"}
      </button>
    </div>
  );
}
