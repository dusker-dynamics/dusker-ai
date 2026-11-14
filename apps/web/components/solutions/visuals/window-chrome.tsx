import type { ReactNode } from "react";

// Browser-style window header shared by the service mockups.
export function WindowChrome({
  title,
  badge,
  dark = false,
}: {
  title: string;
  badge?: ReactNode;
  dark?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 border-b px-4 py-2.5 ${
        dark ? "border-white/10 bg-white/5" : "border-[#edede8] bg-[#fbfbf8]"
      }`}
    >
      <span className="flex shrink-0 gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`size-1.5 rounded-full ${
              dark ? "bg-white/25" : "bg-[#d8d8d1]"
            }`}
          />
        ))}
      </span>
      <p
        className={`mx-auto truncate font-mono text-[8px] uppercase tracking-[0.12em] ${
          dark ? "text-white/60" : "text-[#8a8587]"
        }`}
      >
        {title}
      </p>
      {badge}
    </div>
  );
}
