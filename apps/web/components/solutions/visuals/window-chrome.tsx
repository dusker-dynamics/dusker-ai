import type { ReactNode } from "react";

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
    <div className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b pb-5 ${
      dark ? "border-primary-foreground/20 text-primary-foreground" : "border-border text-foreground"
    }`}>
      <p className="min-w-0 text-lg font-medium leading-7 tracking-[-0.02em]">{title}</p>
      {badge ? (
        <span className={`font-mono text-xs uppercase tracking-[0.06em] ${
          dark ? "text-primary-foreground/70" : "text-muted-foreground"
        }`}>
          {badge}
        </span>
      ) : null}
    </div>
  );
}
