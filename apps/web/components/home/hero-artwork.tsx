"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { SkyWorkerMessage } from "./sky.worker";

const Fallback = dynamic(() => import("./hero-ascii-fallback"), { ssr: false });

export function HeroArtwork({
  enabled,
  playing,
  mobile,
  motion,
}: {
  enabled: boolean;
  playing: boolean;
  mobile: boolean;
  motion: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const worker = useRef<Worker | null>(null);
  const settings = useRef({ playing, fps: mobile ? 10 : 15 });
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    settings.current = { playing, fps: mobile ? 10 : 15 };
    worker.current?.postMessage({
      type: "playback",
      ...settings.current,
    } satisfies SkyWorkerMessage);
  }, [playing, mobile]);

  useEffect(() => {
    if (!enabled || !host.current || fallback) return;
    if (
      !HTMLCanvasElement.prototype.transferControlToOffscreen ||
      !window.Worker
    ) {
      setFallback(true);
      return;
    }
    const container = host.current;
    const canvas = document.createElement("canvas");
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;opacity:0";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);
    let renderer: Worker | undefined;
    try {
      renderer = new Worker(new URL("./sky.worker.ts", import.meta.url), {
        type: "module",
      });
      const offscreen = canvas.transferControlToOffscreen();
      const width = () =>
        container.clientWidth * Math.min(window.devicePixelRatio || 1, 2);
      renderer.postMessage(
        {
          type: "init",
          canvas: offscreen,
          width: width(),
          ...settings.current,
        } satisfies SkyWorkerMessage,
        [offscreen],
      );
      renderer.onmessage = () => {
        canvas.style.opacity = "1";
      };
      renderer.onerror = () => {
        renderer?.terminate();
        setFallback(true);
      };
      worker.current = renderer;
      const observer = new ResizeObserver(() => {
        renderer?.postMessage({
          type: "resize",
          width: width(),
        } satisfies SkyWorkerMessage);
      });
      observer.observe(container);
      return () => {
        observer.disconnect();
        renderer?.terminate();
        worker.current = null;
        canvas.remove();
      };
    } catch {
      renderer?.terminate();
      canvas.remove();
      setFallback(true);
    }
  }, [enabled, fallback]);

  return (
    <div
      ref={host}
      className="absolute right-0 top-1/2 aspect-[2/1] h-full min-w-full -translate-y-1/2 sm:h-auto sm:w-full"
      role="img"
      aria-label="An animated coral-orange halftone sun above blue dusk clouds"
    >
      <picture>
        <source
          media="(max-width: 767px)"
          srcSet="/images/hero-clouds-mobile.webp"
        />
        <Image
          src="/images/hero-clouds.webp"
          loading="eager"
          fetchPriority="high"
          alt=""
          fill
          sizes="(min-width: 1320px) 1240px, 100vw"
          className="object-contain"
        />
      </picture>
      {enabled && fallback && (
        <Fallback playing={playing} fps={mobile ? 10 : 15} motion={motion} />
      )}
    </div>
  );
}
