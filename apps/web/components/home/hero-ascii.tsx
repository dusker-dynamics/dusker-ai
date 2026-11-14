"use client";

import { Ascii } from "ascii.rest/react";
import * as cloudSea from "@/components/cloud-sea";

// The cloud-sea piece, used exactly as the ascii.rest snippet: the module
// exports `meta` and a default factory, which <Ascii> accepts as a piece.
export function HeroAscii() {
  return (
    <Ascii
      piece={cloudSea}
      label="The sun sinking into a drifting sea of orange cloud at dusk"
      style={{ width: "100%", margin: 0 }}
    />
  );
}
