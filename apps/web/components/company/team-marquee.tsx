"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./team-marquee.module.css";

const photos = [
  {
    src: "team-moment-01",
    alt: "Dusker team gathered on the steps for a group photograph",
    width: 1200,
    height: 675,
  },
  {
    src: "team-moment-02",
    alt: "Another moment from the Dusker team gathering",
    width: 1200,
    height: 675,
  },
  {
    src: "team-moment-03",
    alt: "The team standing together outside a building",
    width: 1200,
    height: 675,
  },
  {
    src: "team-moment-04",
    alt: "A group gathering outdoors with children and families",
    width: 1200,
    height: 900,
  },
  {
    src: "team-moment-05",
    alt: "A wide group photograph from the team gathering",
    width: 1200,
    height: 675,
  },
] as const;

export function TeamMarquee() {
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(Boolean(entry?.isIntersecting)),
    );
    if (ref.current) observer.observe(ref.current);
    const update = () => setPageVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <section
      ref={ref}
      aria-labelledby="team-heading"
      className={styles.marquee}
    >
      <div className="mb-6 flex items-end justify-between gap-5">
        <div>
          <p className="font-mono text-xs text-muted-foreground">
            Life at Dusker
          </p>
          <h2
            id="team-heading"
            className="mt-4 text-balance text-[28px] font-medium leading-tight tracking-[-0.035em] sm:text-[32px]"
          >
            People behind the progress.
          </h2>
        </div>
        <button
          type="button"
          aria-label={paused ? "Play team photos" : "Pause team photos"}
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
          className={`${styles.control} inline-flex min-h-11 shrink-0 items-center gap-2 rounded-control border border-border bg-background px-3 font-mono text-xs hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring`}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
          >
            {paused ? (
              <path d="M5 3.2v9.6L12 8z" />
            ) : (
              <path d="M4 3h3v10H4zm5 0h3v10H9z" />
            )}
          </svg>
          <span className="hidden sm:inline">{paused ? "Play" : "Pause"}</span>
        </button>
      </div>
      <div
        className={styles.viewport}
        role="region"
        aria-label="Team photo gallery"
        tabIndex={0}
      >
        <div
          className={styles.track}
          style={{
            animationPlayState:
              paused || !visible || !pageVisible ? "paused" : "running",
          }}
        >
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className={styles.group}
              aria-hidden={copy === 1 ? true : undefined}
            >
              {photos.map((photo, index) => (
                <div
                  key={photo.src}
                  className={styles.photo}
                  style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
                >
                  <picture className="block h-full">
                    <source
                      media="(max-width: 639px)"
                      srcSet={`/about/team/${photo.src}-mobile.webp`}
                    />
                    <Image
                      src={`/about/team/${photo.src}.webp`}
                      alt={copy === 1 ? "" : photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading={copy === 0 && index === 0 ? "eager" : "lazy"}
                      fetchPriority={
                        copy === 0 && index === 0 ? "high" : "auto"
                      }
                      sizes="(min-width: 1024px) 534px, (min-width: 640px) 450px, 340px"
                      className="h-full w-full object-cover"
                    />
                  </picture>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-4 text-xs leading-6 text-muted-foreground">
        Shared moments from our team and community.
      </p>
    </section>
  );
}
