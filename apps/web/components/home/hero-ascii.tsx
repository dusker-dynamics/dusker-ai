"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { HeroArtwork } from "./hero-artwork";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const mobileQuery = "(max-width: 767px)";
const getMobile = () => window.matchMedia(mobileQuery).matches;
const getServerMobile = () => true;
function subscribeMobile(onChange: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function HeroAscii() {
  const reducedMotion = useReducedMotion();
  // A new system preference cancels any previous manual playback override.
  return (
    <HeroAsciiPlayer
      key={String(reducedMotion)}
      reducedMotion={reducedMotion}
    />
  );
}

function HeroAsciiPlayer({ reducedMotion }: { reducedMotion: boolean }) {
  const mobile = useSyncExternalStore(
    subscribeMobile,
    getMobile,
    getServerMobile,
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
    <div
      ref={ref}
      className="absolute inset-0"
      data-hero-playing={playing}
      data-reduced={reducedMotion}
    >
      <HeroArtwork
        enabled={!reducedMotion || playback === true}
        playing={playing}
        mobile={mobile}
        motion={playback === true}
      />
      <button
        type="button"
        onClick={() => setPlayback(!requestedPlayback)}
        aria-label={requestedPlayback ? "Pause animation" : "Play animation"}
        title={requestedPlayback ? "Pause animation" : "Play animation"}
        aria-pressed={!requestedPlayback}
        className="absolute bottom-3 right-3 inline-flex size-11 cursor-pointer items-center justify-center rounded-control border border-background/30 bg-foreground/90 text-background transition-colors hover:bg-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background motion-reduce:transition-none sm:bottom-4 sm:right-4"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d={
              requestedPlayback
                ? "M4 3h3v10H4zm5 0h3v10H9z"
                : "M4 2.5 13 8l-9 5.5Z"
            }
          />
        </svg>
      </button>
    </div>
  );
}
