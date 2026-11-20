"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type PhoneInputProps = {
  /** E.164 value (+91XXXXXXXXXX) — partial values allowed while typing. */
  value: string;
  onValueChange: (value: string) => void;
  id?: string;
  name?: string;
  disabled?: boolean;
  onBlur?: () => void;
  placeholder?: string;
  className?: string;
  invalid?: boolean;
} & Pick<
  React.InputHTMLAttributes<HTMLInputElement>,
  "autoComplete" | "autoFocus"
>;

/** Digits to show inside the national field for a stored E.164 value. */
function displayDigits(value: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith("+91")) {
    return trimmed.slice(3).replace(/\D/g, "").slice(0, 10);
  }
  const digits = trimmed.replace(/\D/g, "");
  return digits.length > 10 && digits.startsWith("91")
    ? digits.slice(2, 12)
    : digits.slice(0, 10);
}

/** Normalize whatever the national field received into 10 local digits. */
function digitsFromInput(input: string): string {
  const digits = input.replace(/\D/g, "");
  return digits.length > 10 && digits.startsWith("91")
    ? digits.slice(2, 12)
    : digits.slice(0, 10);
}

/**
 * Indian mobile input group: fixed "+91" prefix box + digits-only field.
 * The form state always holds E.164 (+91…); the user only types 10 digits.
 */
export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
  function PhoneInput(
    {
      value,
      onValueChange,
      id,
      name,
      disabled,
      onBlur,
      placeholder = "9876543210",
      className,
      invalid,
      ...rest
    }: PhoneInputProps,
    ref,
  ) {
    const digits = displayDigits(value);

    return (
      <div
        className={cn(
          "flex h-11 w-full items-stretch overflow-hidden rounded-control border bg-surface-raised text-foreground",
          "focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-ring",
          invalid ? "border-destructive" : "border-input",
          disabled && "cursor-not-allowed bg-muted",
          className,
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "grid select-none place-items-center border-r bg-surface px-3 text-sm text-muted-foreground",
            invalid ? "border-destructive/50" : "border-input",
          )}
        >
          +91
        </span>
        <input
          ref={ref}
          id={id}
          name={name}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder={placeholder}
          className="w-full min-w-0 bg-transparent px-3 text-sm outline-none placeholder:text-subtle-foreground disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
          value={digits}
          disabled={disabled}
          onBlur={onBlur}
          onChange={(event) => {
            const next = digitsFromInput(event.target.value);
            onValueChange(next ? `+91${next}` : "");
          }}
          {...rest}
        />
      </div>
    );
  },
);
