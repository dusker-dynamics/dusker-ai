"use client";

import { Controller } from "react-hook-form";
import { DatePicker } from "@/components/ui/date-picker";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  availabilityExceptionSchema,
  availabilitySchema,
} from "@repo/experts-shared/schemas";
import {
  AVAILABILITY_START,
  COMMON_TIMEZONES,
  WEEKDAYS,
} from "@repo/experts-shared/constants";
import { formatTime } from "@repo/experts-shared/format";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FormSection } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/inputs";
import { toastError, toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { formResolver } from "@/lib/forms";
import {
  addAvailabilityExceptionAction,
  removeAvailabilityExceptionAction,
  saveAvailabilityAction,
} from "@/app/(user)/profile/actions";
import type { AvailabilityRow, ExceptionRow, WeeklyHoursRow } from "@/types/profile";

type Values = z.input<typeof availabilitySchema>;
type ExceptionValues = z.input<typeof availabilityExceptionSchema>;

export function AvailabilityTab({
  availability,
  weeklyHours,
  exceptions,
}: {
  availability: AvailabilityRow | null;
  weeklyHours: WeeklyHoursRow[];
  exceptions: ExceptionRow[];
}) {
  const { pending, run } = useServerAction();

  const defaults: WeeklyHoursRow[] = WEEKDAYS.map((weekday) => {
    const existing = weeklyHours.find((row) => row.day === weekday.value);
    return (
      existing ?? {
        day: weekday.value,
        unavailable: weekday.value === 0 || weekday.value === 6,
        ranges: [{ start: "09:00", end: "17:00" }],
      }
    );
  });

  const [rows, setRows] = useState<WeeklyHoursRow[]>(defaults);

  const form = useForm<Values>({
    resolver: formResolver<Values>(availabilitySchema),
    defaultValues: {
      startAvailability: availability?.start_availability ?? "immediately",
      hoursPerWeek: availability?.hours_per_week ?? 40,
      timezone:
        availability?.timezone ??
        "(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi",
      weeklyHours: rows,
      exceptions: [],
    } as Values,
    mode: "onBlur",
  });

  const updateRow = (day: number, patch: Partial<WeeklyHoursRow>) => {
    setRows((prev) =>
      prev.map((row) => (row.day === day ? { ...row, ...patch } : row)),
    );
  };

  const onSave = async () => {
    const parsed = availabilitySchema.safeParse({
      startAvailability: form.getValues("startAvailability"),
      hoursPerWeek: form.getValues("hoursPerWeek"),
      timezone: form.getValues("timezone"),
      weeklyHours: rows,
      exceptions: [],
    });
    if (!parsed.success) {
      toastError("Check the form", parsed.error.issues[0]?.message);
      return;
    }
    const result = await run(
      () =>
        saveAvailabilityAction({
          ...parsed.data,
          weeklyHours: rows,
        }),
      { errorTitle: "Save failed" },
    );
    if (result?.ok) toastSuccess("Availability saved");
  };

  return (
    <div className="flex flex-col gap-8">
      <FormSection
        title="General availability"
        description="Set your start date, weekly hours, and timezone."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="When can you start?" required htmlFor="startAvailability">
            <Select id="startAvailability" {...form.register("startAvailability")}>
              {AVAILABILITY_START.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Hours per week"
            required
            hint="Whole hours, 1–100."
            error={form.formState.errors.hoursPerWeek?.message}
            htmlFor="hoursPerWeek"
          >
            <Input id="hoursPerWeek" type="number" min={1} max={100} {...form.register("hoursPerWeek")} />
          </Field>
          <Field label="Timezone" required className="sm:col-span-2" htmlFor="timezone">
            <Select id="timezone" {...form.register("timezone")}>
              {COMMON_TIMEZONES.map((zone) => (
                <option key={zone} value={zone}>
                  {zone}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </FormSection>

      <FormSection
        title="Weekly availability"
        description="Select the days you are available and set the hours you are generally free. This is shown to the recruiting team."
      >
        <div className="flex flex-col divide-y divide-border border-y border-border">
          {WEEKDAYS.map((weekday) => {
            const row = rows.find((r) => r.day === weekday.value);
            if (!row) return null;
            return (
              <div
                key={weekday.value}
                className="grid min-w-0 gap-2 py-3 sm:grid-cols-[9rem_minmax(0,1fr)]"
              >
                <div className="flex min-w-32 items-center gap-3">
                  <Checkbox
                    label={weekday.label}
                    checked={!row.unavailable}
                    onChange={(event) =>
                      updateRow(row.day, { unavailable: !event.target.checked })
                    }
                  />
                </div>
                {!row.unavailable ? (
                  <div className="flex min-w-0 flex-col gap-2">
                    {row.ranges.map((range, index) => (
                      <div key={index} className="flex flex-wrap items-center gap-2">
                        <Input
                          type="time"
                          value={range.start}
                          aria-label={`${weekday.label} start`}
                          className="max-w-32"
                          onChange={(event) =>
                            updateRow(row.day, {
                              ranges: row.ranges.map((r, i) =>
                                i === index ? { ...r, start: event.target.value } : r,
                              ),
                            })
                          }
                        />
                        <span aria-hidden="true" className="text-subtle-foreground">–</span>
                        <Input
                          type="time"
                          value={range.end}
                          aria-label={`${weekday.label} end`}
                          className="max-w-32"
                          onChange={(event) =>
                            updateRow(row.day, {
                              ranges: row.ranges.map((r, i) =>
                                i === index ? { ...r, end: event.target.value } : r,
                              ),
                            })
                          }
                        />
                        {row.ranges.length > 1 ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              updateRow(row.day, {
                                ranges: row.ranges.filter((_, i) => i !== index),
                              })
                            }
                          >
                            Remove
                          </Button>
                        ) : null}
                      </div>
                    ))}
                    {row.ranges.length < 3 ? (
                      <Button
                        className="self-start"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          updateRow(row.day, {
                            ranges: [...row.ranges, { start: "18:00", end: "21:00" }],
                          })
                        }
                      >
                        Add time range
                      </Button>
                    ) : null}
                  </div>
                ) : (
                  <p className="self-center text-sm text-muted-foreground">Not available</p>
                )}
              </div>
            );
          })}
        </div>
      </FormSection>

      <div className="flex">
        <Button onClick={() => void onSave()} disabled={pending}>
          {pending ? "Saving…" : "Save availability"}
        </Button>
      </div>

      <FormSection
        title="Date-specific exceptions"
        description="Block out or adjust hours for specific dates (vacations, exams, events)."
      >
        <ExceptionsEditor exceptions={exceptions} />
      </FormSection>

    </div>
  );
}

function ExceptionsEditor({ exceptions }: { exceptions: ExceptionRow[] }) {
  const { pending, run } = useServerAction();
  const [adding, setAdding] = useState(false);
  const [items, setItems] = useState(exceptions);

  const form = useForm<ExceptionValues>({
    resolver: formResolver<ExceptionValues>(availabilityExceptionSchema),
    defaultValues: { date: "", kind: "unavailable", ranges: [{ start: "09:00", end: "17:00" }], note: "" },
    mode: "onBlur",
  });

  const kind = form.watch("kind");

  const onAdd = form.handleSubmit(async (values) => {
    const result = await run(() => addAvailabilityExceptionAction(values), {
      errorTitle: "Could not add exception",
    });
    if (result?.ok && result.exception) {
      const saved = result.exception;
      setItems((prev) => [...prev.filter((item) => item.id !== saved.id && item.date !== saved.date), saved].sort((a, b) => a.date.localeCompare(b.date)));
      toastSuccess("Exception added");
      form.reset();
      setAdding(false);
    }
  });

  return (
    <div className="flex flex-col gap-3">
      {items.length === 0 && !adding ? (
        <p className="text-sm text-muted-foreground">No exceptions set.</p>
      ) : null}
      {items.map((item) => (
        <div
          key={item.id}
          className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-3"
        >
          <div>
            <p className="text-sm font-medium">
              {item.date} · {item.kind === "unavailable" ? "Unavailable all day" : "Custom hours"}
            </p>
            <p className="wrap-anywhere text-sm text-muted-foreground">
              {item.kind === "custom"
                ? item.ranges
                    .map((range) => `${formatTime(range.start)}–${formatTime(range.end)}`)
                    .join(", ")
                : item.note || "Unavailable"}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive"
            disabled={pending}
            onClick={async () => {
              const result = await run(() => removeAvailabilityExceptionAction(item.id), {
                errorTitle: "Remove failed",
              });
              if (result?.ok) setItems((prev) => prev.filter((row) => row.id !== item.id));
            }}
          >
            Remove
          </Button>
        </div>
      ))}

      {adding ? (
        <form
          onSubmit={onAdd}
          noValidate
          className="flex flex-col gap-4 rounded-control border border-border-strong bg-surface px-3.5 py-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Date" required error={form.formState.errors.date?.message} htmlFor="exceptionDate">
              <Controller control={form.control} name="date" render={({ field }) => (
                <DatePicker {...field} id="exceptionDate" label="exception date" />
              )} />
            </Field>
            <Field label="Availability on this date" htmlFor="exceptionKind">
              <Select id="exceptionKind" {...form.register("kind")}>
                <option value="unavailable">Unavailable all day</option>
                <option value="custom">Custom hours</option>
              </Select>
            </Field>
          </div>
          {kind === "custom" ? (
            <div className="flex items-center gap-2">
              <Input type="time" aria-label="Start" className="max-w-32" {...form.register("ranges.0.start")} />
              <span aria-hidden="true" className="text-subtle-foreground">–</span>
              <Input type="time" aria-label="End" className="max-w-32" {...form.register("ranges.0.end")} />
            </div>
          ) : null}
          <Field label="Note (optional)" htmlFor="exceptionNote">
            <Input id="exceptionNote" placeholder="e.g. exams" {...form.register("note")} />
          </Field>
          <div className="flex items-center gap-2">
            <Button type="submit" size="sm" disabled={pending}>
              Add exception
            </Button>
            <Button variant="ghost" size="sm" disabled={pending} onClick={() => setAdding(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <Button variant="ghost" size="sm" className="self-start" onClick={() => setAdding(true)}>
          Add exception
        </Button>
      )}
    </div>
  );
}
