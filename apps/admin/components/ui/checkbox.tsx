"use client";

import { cn } from "@/lib/utils";

type CheckboxProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: React.ReactNode;
  hint?: string;
  error?: string;
};

export function Checkbox({ label, hint, error, className, id, ...props }: CheckboxProps) {
  const inputId = id ?? props.name;
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={inputId}
        className={cn(
          "flex min-h-11 items-center gap-2 text-sm text-foreground cursor-pointer md:min-h-8",
          className,
        )}
      >
        <input
          id={inputId}
          type="checkbox"
          aria-invalid={Boolean(error) || undefined}
          className="size-4 shrink-0 rounded-control border border-border-strong accent-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          {...props}
        />
        <span className="leading-snug">{label}</span>
      </label>
      {error ? (
        <p role="alert" className="text-[13px] text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="pl-7 text-[13px] text-subtle-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
