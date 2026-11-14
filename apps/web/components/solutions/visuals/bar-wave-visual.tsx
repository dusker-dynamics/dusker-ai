"use client";

import BarWaveAnimation from "@/components/pixel-perfect/bar-wave-animation";
import { WindowChrome } from "./window-chrome";
import { softMask } from "./soft-mask";

export function BarWaveVisual({ reduced }: { reduced: boolean | null }) {
  void reduced;
  return (
    <div className="relative flex min-h-[300px] flex-1 items-center justify-center overflow-hidden bg-[linear-gradient(to_bottom,#232323_0%,#161616_100%)] px-5 py-8 sm:min-h-[320px]">
      <div className="relative w-full max-w-[520px]" style={softMask}>
        <div className="overflow-hidden rounded-lg border border-white/10 bg-[#161616] shadow-[0_30px_80px_rgb(0_0_0/0.45)]">
          <WindowChrome
            dark
            title="Teleop ingestion → deployable policies"
            badge={
              <span className="flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[7px] uppercase tracking-[0.08em] text-white/70">
                <span className="size-1 rounded-full bg-[#a9d2ff]" />
                25,000+ hrs
              </span>
            }
          />

          <div className="relative h-[240px] sm:h-[320px]">
            <BarWaveAnimation barFill="#2b2b2b" barStroke="#6e6a6b" />
            {/* Soft edges so the art melts into the dark console */}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#161616_0%,transparent_18%,transparent_82%,#161616_100%)]" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-[linear-gradient(to_top,#161616,transparent)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
