/**
 * Dusker AI brand lockup — same treatment as the marketing site header:
 * the glyph mark (forced to foreground color) + uppercase Space Grotesk
 * wordmark.
 */
export function DuskerBrand({
  name = "Dusker",
  markSize = 30,
}: {
  /** Wordmark text ("Dusker", "Dusker Experts", "Dusker Admin"). */
  name?: string;
  /** Rendered size of the glyph mark in px. */
  markSize?: number;
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/dusker-logo.png"
        alt=""
        width={markSize}
        height={markSize}
        style={{ width: markSize, height: markSize }}
        className="brightness-0"
      />
      <span className="font-wordmark text-lg font-medium uppercase tracking-[0.08em] text-foreground">
        {name}
      </span>
    </span>
  );
}
