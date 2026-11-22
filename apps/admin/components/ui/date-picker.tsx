"use client";

import { DatePicker as SharedDatePicker, type DatePickerProps } from "@repo/ui/date-picker";
import { useFieldControl } from "./field";

export function DatePicker(props: DatePickerProps) {
  const field = useFieldControl();
  return <SharedDatePicker id={field.id} aria-describedby={field.describedBy}
    aria-invalid={field.invalid || undefined} required={field.required} {...props} />;
}
