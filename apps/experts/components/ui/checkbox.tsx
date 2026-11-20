"use client";

import { cn } from "@/lib/utils";

type CheckboxProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: React.ReactNode;
  hint?: string;
  error?: string;
};

export function Checkbox({
  label,
  hint,
  error,
  className,
  id,
  ...props
}: CheckboxProps) {
  const inputId = id ?? props.name;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label
        htmlFor={inputId}
        className={cn(
          "flex min-h-11 cursor-pointer items-start gap-2 py-2 text-sm text-foreground",
          className,
        )}
      >
        <input
          id={inputId}
          type="checkbox"
          className="mt-1 size-4 shrink-0 rounded-control border border-border-strong accent-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          {...props}
        />
        <span className="min-w-0 leading-6">{label}</span>
      </label>
      {error ? (
        <p role="alert" className="text-[13px] text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="pl-6 text-sm text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
