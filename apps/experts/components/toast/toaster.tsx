"use client";

import { useEffect } from "react";
import { mountToaster } from "gooey-toast";
import "gooey-toast/styles.css";

export function Toaster() {
  useEffect(() => {
    mountToaster({
      position: "top-right",
      offset: { top: 16, right: 16 },
      options: { duration: 5000, roundness: 8, fill: "#242422" },
    });
  }, []);
  return null;
}
