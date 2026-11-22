"use client";

// Adapted from shadcn/ui's current base-lyra Calendar (MIT).
// https://ui.shadcn.com/docs/components/base/calendar
import * as React from "react";
import { DayPicker, getDefaultClassNames, type DayButton } from "react-day-picker";
import { Button } from "@base-ui/react/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon, ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

const cn = (...inputs: Parameters<typeof clsx>) => twMerge(clsx(inputs));

export function Calendar({ className, classNames, components, showOutsideDays = true, ...props }: React.ComponentProps<typeof DayPicker>) {
  const defaults = getDefaultClassNames();
  const navigationButton = "inline-flex size-10 items-center justify-center rounded-control text-foreground hover:bg-muted disabled:opacity-40";
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("group/calendar w-fit bg-popover p-3 [--cell-size:2.5rem] sm:[--cell-size:2.75rem]", className)}
      classNames={{
        root: cn("w-fit", defaults.root),
        months: cn("relative flex flex-col gap-4 sm:flex-row", defaults.months),
        month: cn("flex w-full flex-col gap-3", defaults.month),
        nav: cn("absolute inset-x-0 top-0 flex items-center justify-between", defaults.nav),
        button_previous: cn(navigationButton, defaults.button_previous),
        button_next: cn(navigationButton, defaults.button_next),
        month_caption: cn("flex h-10 items-center justify-center px-10", defaults.month_caption),
        dropdowns: cn("flex h-10 items-center justify-center gap-1 text-sm font-medium", defaults.dropdowns),
        dropdown_root: cn("relative rounded-control focus-within:ring-2 focus-within:ring-ring", defaults.dropdown_root),
        dropdown: cn("absolute inset-0 cursor-pointer bg-popover opacity-0", defaults.dropdown),
        caption_label: cn("flex items-center gap-1 px-1 text-sm font-medium", defaults.caption_label),
        month_grid: cn("w-full border-collapse", defaults.month_grid),
        weekdays: cn("flex", defaults.weekdays),
        weekday: cn("flex-1 pb-1 text-center text-xs font-normal text-muted-foreground", defaults.weekday),
        week: cn("mt-1 flex w-full", defaults.week),
        day: cn("group/day relative size-(--cell-size) p-0 text-center", defaults.day),
        today: cn("rounded-control bg-muted", defaults.today),
        outside: cn("text-muted-foreground", defaults.outside),
        disabled: cn("text-muted-foreground opacity-40", defaults.disabled),
        hidden: cn("invisible", defaults.hidden),
        range_start: "rounded-l-control bg-muted",
        range_end: "rounded-r-control bg-muted",
        range_middle: "bg-muted",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className }) => (
          <HugeiconsIcon icon={orientation === "left" ? ArrowLeft01Icon : orientation === "right" ? ArrowRight01Icon : ArrowDown01Icon}
            className={cn("size-4", className)} aria-hidden="true" />
        ),
        DayButton: CalendarDayButton,
        ...components,
      }}
      {...props}
    />
  );
}

function CalendarDayButton({ className, day, modifiers, ...props }: React.ComponentProps<typeof DayButton>) {
  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => { if (modifiers.focused) ref.current?.focus(); }, [modifiers.focused]);
  return (
    <Button ref={ref} type="button" data-day={day.date.toLocaleDateString("en-CA")}
      data-selected={modifiers.selected || undefined}
      className={cn("flex size-(--cell-size) items-center justify-center rounded-control text-sm font-normal hover:bg-muted focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground", className)}
      {...props} />
  );
}
