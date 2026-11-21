"use client";

import { Ascii } from "ascii.rest/react";
import * as cloudSea from "@/components/cloud-sea";

export default function HeroAsciiFallback({
  playing,
  fps,
  motion,
}: {
  playing: boolean;
  fps: number;
  motion: boolean;
}) {
  return (
    <Ascii
      piece={cloudSea}
      options={{ fps: playing ? fps : 0, motion }}
      aria-hidden="true"
      className="absolute inset-0"
      style={{ width: "100%", margin: 0 }}
    />
  );
}
