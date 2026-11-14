"use client";

import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Ascii } from "ascii.rest/react";
import * as cloudSea from "@/components/cloud-sea";

export function HeroAscii() {
  const reducedMotion = useReducedMotion();
  const [playback, setPlayback] = useState<boolean | null>(null);
  const playing = playback ?? !reducedMotion;

  return (
    <div className="absolute inset-0">
      <Ascii
        piece={cloudSea}
        options={{ fps: playing ? 15 : 0, motion: playback === true }}
        label="An animated halftone sun above a drifting sea of clouds"
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 grayscale"
        style={{ width: "100%", margin: 0 }}
      />
      <button
        type="button"
        onClick={() => setPlayback(!playing)}
        className="absolute bottom-4 right-4 inline-flex min-h-11 items-center rounded-control border border-background/30 bg-foreground/90 px-4 font-mono text-xs text-background transition-colors hover:bg-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background"
      >
        {playing ? "Pause animation" : "Play animation"}
      </button>
    </div>
  );
}
