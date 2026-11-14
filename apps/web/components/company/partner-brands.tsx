import type { Metadata } from "next";
import Image from "next/image";

// Partner brand logos — the assets are designed for dark backgrounds (white
// wordmarks), so they render on the dark band. Databricks ships with an
// opaque dark background that mix-blend-screen dissolves. Add future partner
// logos to this array as dark-background variants.
const partnerBrands = [
  {
    name: "Databricks",
    src: "/brand/databricks.png",
    width: 569,
    height: 88,
    className: "h-6 mix-blend-screen",
  },
  {
    name: "Shaip",
    src: "/brand/shaip.png",
    width: 329,
    height: 118,
    className: "h-7",
  },
  {
    name: "SuperAnnotate",
    src: "/brand/superannotate.png",
    width: 393,
    height: 80,
    className: "h-7",
  },
  {
    name: "Sureform",
    src: "/brand/sureform.png",
    width: 384,
    height: 49,
    className: "h-5",
  },
] as const;

// Progressive blur layers for the marquee edges — mirrors the treatment of
// the shared ProgressiveBlur component, rotated for horizontal edges.
const marqueeEdgeLayers = [
  { blur: 1, size: "100%", stop: 82 },
  { blur: 2, size: "78%", stop: 72 },
  { blur: 4, size: "56%", stop: 60 },
  { blur: 8, size: "34%", stop: 48 },
] as const;

function MarqueeEdgeBlur({ side }: { side: "left" | "right" }) {
  const isLeft = side === "left";
  const gradientDirection = isLeft ? "right" : "left";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 z-10 w-20 sm:w-28 ${
        isLeft ? "left-0" : "right-0"
      }`}
    >
      {marqueeEdgeLayers.map((layer) => (
        <div
          key={layer.blur}
          className={`absolute inset-y-0 ${isLeft ? "left-0" : "right-0"}`}
          style={{
            width: layer.size,
            backdropFilter: `blur(${layer.blur}px)`,
            WebkitBackdropFilter: `blur(${layer.blur}px)`,
            maskImage: `linear-gradient(to ${gradientDirection}, black 0%, black ${layer.stop}%, transparent 100%)`,
            WebkitMaskImage: `linear-gradient(to ${gradientDirection}, black 0%, black ${layer.stop}%, transparent 100%)`,
          }}
        />
      ))}
      <div
        className={`absolute inset-y-0 ${isLeft ? "left-0" : "right-0"} w-1/2`}
        style={{
          background: `linear-gradient(to ${gradientDirection}, #151515 0%, transparent 100%)`,
        }}
      />
    </div>
  );
}

export function PartnerBrandsMarquee() {
  return (
    <div className="relative flex-1 overflow-hidden" data-testid="marquee">
      <div className="flex w-max animate-[partner-marquee_36s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none">
        {[false, true].map((isDuplicate) => (
          <ul
            key={isDuplicate ? "duplicate" : "primary"}
            aria-hidden={isDuplicate || undefined}
            className="flex items-center gap-14 pr-14 sm:gap-20 sm:pr-20"
          >
            {partnerBrands.map((brand) => (
              <li key={brand.name} className="flex shrink-0 items-center">
                <Image
                  src={brand.src}
                  alt={isDuplicate ? "" : brand.name}
                  width={brand.width}
                  height={brand.height}
                  className={`w-auto ${brand.className}`}
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
      <MarqueeEdgeBlur side="left" />
      <MarqueeEdgeBlur side="right" />
    </div>
  );
}
