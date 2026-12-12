"use client";

import { cn } from "@/lib/utils";
import { createContext, useContext, useId } from "react";
import {
  Field as ShadcnField,
  FieldLabel,
  FieldDescription,
  FieldError,
} from "@/components/ui/shadcn/field";

const FieldContext = createContext<{
  id?: string;
  describedBy?: string;
  invalid?: boolean;
  required?: boolean;
}>({});
export const useFieldControl = () => useContext(FieldContext);

type FieldProps = {
  label: string;
  hint?: string;
  required?: boolean;
  error?: string;
  htmlFor?: string;
  className?: string;
  children: React.ReactNode;
};

/**
 * Label + control + hint + error wiring for react-hook-form fields.
 * Mirrors Mercor: label above, fine helper text below, error inline.
 */
export function Field({
  label,
  hint,
  required,
  error,
  htmlFor,
  className,
  children,
}: FieldProps) {
  const generatedId = useId();
  const id = htmlFor ?? generatedId;
  const descriptionId = `${id}-description`;
  return (
    <ShadcnField
      data-invalid={Boolean(error)}
      className={cn("gap-2", className)}
    >
      <FieldLabel htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
        {required ? (
          <span aria-hidden="true" className="text-destructive">
            {" "}
            *
          </span>
        ) : null}
      </FieldLabel>
      <FieldContext.Provider
        value={{
          id,
          describedBy: error || hint ? descriptionId : undefined,
          invalid: Boolean(error),
          required,
        }}
      >
        {children}
      </FieldContext.Provider>
      {error ? (
        <FieldError
          id={descriptionId}
          role="alert"
          className="text-sm text-destructive"
        >
          {error}
        </FieldError>
      ) : hint ? (
        <FieldDescription
          id={descriptionId}
          className="text-sm text-muted-foreground"
        >
          {hint}
        </FieldDescription>
      ) : null}
    </ShadcnField>
  );
}

export function FormSection({
  id,
  title,
  description,
  children,
  actions,
}: {
  id?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <section id={id} className="flex min-w-0 scroll-mt-20 flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
          {description ? (
            <p className="max-w-prose text-sm text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}
