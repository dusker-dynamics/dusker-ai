"use client";

import { useState } from "react";
import Image from "next/image";
import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export type CompanyMoment = {
  src: string;
  alt: string;
};

type CompanyMomentsCarouselProps = {
  moments: CompanyMoment[];
};

function MomentCard({
  moment,
  index,
  total,
  duplicate = false,
}: {
  moment: CompanyMoment;
  index: number;
  total: number;
  duplicate?: boolean;
}) {
  return (
    <article
      role={duplicate ? undefined : "group"}
      aria-label={duplicate ? undefined : `${index + 1} of ${total}`}
      className="relative aspect-[4/3] w-64 shrink-0 overflow-hidden rounded-lg border border-[#dedede] bg-[#e8e8e4] sm:w-80 lg:w-96"
    >
      <Image
        src={moment.src}
        alt={duplicate ? "" : moment.alt}
        fill
        priority={!duplicate && index === 0}
        sizes="(max-width: 640px) 256px, (max-width: 1024px) 320px, 384px"
        className="object-cover"
      />
    </article>
  );
}

export function CompanyMomentsCarousel({
  moments,
}: CompanyMomentsCarouselProps) {
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const isPaused = manuallyPaused || interactionPaused;

  if (moments.length === 0) return null;

  return (
    <section
      aria-label="Dusker AI people and events"
      className="border-b border-[#dedede] py-16 sm:py-24"
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onFocusCapture={() => setInteractionPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setInteractionPaused(false);
        }
      }}
    >
      <div className="mb-7 flex items-end justify-between gap-6 sm:mb-10">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#686466]">
            Life at Dusker
          </p>
          <h2 className="mt-4 text-3xl font-medium tracking-[-0.04em] sm:text-5xl">
            People and moments.
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setManuallyPaused((paused) => !paused)}
          aria-pressed={manuallyPaused}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#d5d5d0] bg-white px-4 font-mono text-[11px] font-medium uppercase tracking-[0.08em] hover:border-[#242124] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {manuallyPaused ? (
            <HugeiconsIcon icon={PlayIcon} size={15} aria-hidden="true" />
          ) : (
            <HugeiconsIcon icon={PauseIcon} size={15} aria-hidden="true" />
          )}
          {manuallyPaused ? "Play" : "Pause"}
        </button>
      </div>

      <div
        className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]"
        aria-live="off"
      >
        <div
          className="moments-track flex w-max will-change-transform"
          style={{ animationPlayState: isPaused ? "paused" : "running" }}
        >
          <div className="flex gap-4 px-2 sm:gap-5 sm:px-2.5">
            {moments.map((moment, index) => (
              <MomentCard
                key={`${moment.src}-${index}`}
                moment={moment}
                index={index}
                total={moments.length}
              />
            ))}
          </div>
          <div
            className="flex gap-4 px-2 sm:gap-5 sm:px-2.5"
            aria-hidden="true"
          >
            {moments.map((moment, index) => (
              <MomentCard
                key={`duplicate-${moment.src}-${index}`}
                moment={moment}
                index={index}
                total={moments.length}
                duplicate
              />
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .moments-track {
          animation: moments-scroll 34s linear infinite;
        }

        @keyframes moments-scroll {
          from {
            transform: translate3d(0, 0, 0);
          }
          to {
            transform: translate3d(-50%, 0, 0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .moments-track {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
