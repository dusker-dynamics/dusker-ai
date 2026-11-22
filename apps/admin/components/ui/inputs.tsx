"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ViewIcon, ViewOffSlashIcon, ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useFieldControl } from "./field";
import { Input as ShadcnInput } from "./shadcn/input";

const baseControl = "w-full min-w-0 rounded-control border border-input bg-surface-raised text-foreground placeholder:text-muted-foreground focus-visible:border-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive";
export function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  const field = useFieldControl();
  const [visible, setVisible] = useState(false);
  const input = <ShadcnInput id={field.id} aria-describedby={field.describedBy} aria-invalid={field.invalid || undefined} required={field.required} type={type === "password" && visible ? "text" : type} className={cn(baseControl, "h-11 px-3 text-base shadow-none md:text-sm", type === "password" && "pr-12", className)} {...props} />;
  if (type !== "password") return input;
  return <div className="relative w-full min-w-0">{input}<button type="button" disabled={props.disabled} aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} onClick={() => setVisible(value => !value)} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-control text-muted-foreground hover:text-foreground"><HugeiconsIcon icon={visible ? ViewOffSlashIcon : ViewIcon} size={18} aria-hidden="true" /></button></div>;
}
export function Textarea({ className, rows = 4, ...props }: React.ComponentProps<"textarea">) {
  const field = useFieldControl();
  return <textarea id={field.id} aria-describedby={field.describedBy} aria-invalid={field.invalid || undefined} required={field.required} rows={rows} className={cn(baseControl, "px-3 py-2 text-base leading-6 md:text-sm", className)} {...props} />;
}
export function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  const field = useFieldControl();
  return <div className={cn("relative w-full min-w-0", className)}><select id={field.id} aria-describedby={field.describedBy} aria-invalid={field.invalid || undefined} required={field.required} className={cn(baseControl, "h-11 appearance-none pl-3 pr-9 text-base md:h-10 md:text-sm")} {...props}>{children}</select><HugeiconsIcon icon={ArrowDown01Icon} size={16} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" /></div>;
}
