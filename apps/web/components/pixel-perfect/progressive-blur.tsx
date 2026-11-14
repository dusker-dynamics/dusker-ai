const blurLayers = [
  {
    blur: 1,
    height: "100%",
    mask: "linear-gradient(to bottom, transparent 0%, black 18%, black 100%)",
  },
  {
    blur: 2,
    height: "78%",
    mask: "linear-gradient(to bottom, transparent 0%, black 28%, black 100%)",
  },
  {
    blur: 4,
    height: "56%",
    mask: "linear-gradient(to bottom, transparent 0%, black 40%, black 100%)",
  },
  {
    blur: 8,
    height: "34%",
    mask: "linear-gradient(to bottom, transparent 0%, black 52%, black 100%)",
  },
];

export default function ProgressiveBlur({
  height = 128,
  className = "",
  fade = true,
}: {
  height?: number;
  className?: string;
  fade?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 ${className}`}
      style={{ height }}
    >
      {blurLayers.map((layer) => (
        <div
          key={layer.blur}
          className="absolute inset-x-0 bottom-0"
          style={{
            height: layer.height,
            backdropFilter: `blur(${layer.blur}px)`,
            WebkitBackdropFilter: `blur(${layer.blur}px)`,
            maskImage: layer.mask,
            WebkitMaskImage: layer.mask,
          }}
        />
      ))}
      {fade ? (
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_bottom,transparent,#ffffff)]" />
      ) : null}
    </div>
  );
}
