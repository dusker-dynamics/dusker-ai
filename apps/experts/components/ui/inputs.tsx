"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useFieldControl } from "./field";
import { Input as ShadcnInput } from "./shadcn/input";
import { Textarea as ShadcnTextarea } from "./shadcn/textarea";
import { NativeSelect } from "./shadcn/native-select";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "./shadcn/input-group";

type InputProps = React.ComponentProps<"input">;

export function Input({ className, type, ...props }: InputProps) {
  const field = useFieldControl();
  const accessibility = {
    id: field.id,
    "aria-describedby": field.describedBy,
    "aria-invalid": field.invalid || undefined,
    required: field.required,
  };
  if (type === "password")
    return (
      <PasswordInput {...accessibility} {...props} className={className} />
    );
  return (
    <ShadcnInput
      {...accessibility}
      type={type}
      className={cn("h-11 px-3 text-base shadow-none md:text-sm", className)}
      {...props}
    />
  );
}

function PasswordInput({ className, ...props }: InputProps) {
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
      <InputGroup
        className={cn("h-11 rounded-control bg-surface-raised", className)}
      >
        <InputGroupInput
          {...props}
          type={visible ? "text" : "password"}
          className="h-full min-w-0 px-3 text-base md:text-sm"
          onKeyUp={(event) => {
            setCapsLock(event.getModifierState("CapsLock"));
            props.onKeyUp?.(event);
          }}
          onBlur={(event) => {
            setCapsLock(false);
            props.onBlur?.(event);
          }}
        />
        <InputGroupAddon align="inline-end" className="pr-0">
          <InputGroupButton
            className="size-11 rounded-control"
            size="icon-sm"
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            disabled={props.disabled}
            onClick={() => setVisible((value) => !value)}
          >
            <HugeiconsIcon
              icon={visible ? ViewOffSlashIcon : ViewIcon}
              size={18}
              aria-hidden="true"
            />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {capsLock ? (
        <p role="status" className="text-xs text-warning">
          Caps Lock is on.
        </p>
      ) : null}
    </div>
  );
}

export function Textarea({
  className,
  rows = 4,
  ...props
}: React.ComponentProps<"textarea">) {
  const field = useFieldControl();
  return (
    <ShadcnTextarea
      id={field.id}
      aria-describedby={field.describedBy}
      aria-invalid={field.invalid || undefined}
      required={field.required}
      rows={rows}
      className={cn(
        "px-3 py-3 text-base leading-relaxed shadow-none md:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  size: _size,
  ...props
}: React.ComponentProps<"select">) {
  const field = useFieldControl();
  return (
    <NativeSelect
      id={field.id}
      aria-describedby={field.describedBy}
      aria-invalid={field.invalid || undefined}
      required={field.required}
      className={cn("w-full", className)}
      {...props}
    >
      {children}
    </NativeSelect>
  );
}
