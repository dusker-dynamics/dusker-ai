"use client";

import { useEffect } from "react";
import { mountToaster } from "gooey-toast";
import "gooey-toast/styles.css";

/** Mounts the gooey-toaster once with platform-wide defaults. */
export function Toaster() {
  useEffect(() => {
    mountToaster({
      position: "top-right",
      offset: { top: 16, right: 20 },
      options: {
        duration: 5000,
        roundness: 12,
        fill: "#242422",
      },
    });
  }, []);

  return null;
}
