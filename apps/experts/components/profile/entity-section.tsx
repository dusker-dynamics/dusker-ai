"use client";

import { useState } from "react";
import { profileEntityField } from "@repo/experts-shared/profile-fields";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/inputs";
import { toastError, toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { formResolver } from "@/lib/forms";
import {
  addProfileEntityAction,
  deleteProfileEntityAction,
  updateProfileEntityAction,
} from "@/app/(user)/profile/actions";

export type FieldType =
  "text" | "textarea" | "year" | "endYear" | "number" | "url" | "select";

export type FieldDescriptor = {
  name: string;
  label: string;
  type: FieldType;
  options?: ReadonlyArray<{ value: string; label: string }>;
  required?: boolean;
  hint?: string;
  placeholder?: string;
  wide?: boolean;
};

export type EntityRow = { id: string } & Record<
  string,
  string | number | boolean | null | undefined
>;

const currentYear = new Date().getFullYear();
export const YEAR_OPTIONS = Array.from(
  { length: currentYear - 1950 + 1 },
  (_, index) => {
    const year = currentYear - index;
    return { value: String(year), label: String(year) };
  },
);
export const END_YEAR_OPTIONS = [
  { value: "", label: "Present" },
  ...YEAR_OPTIONS,
];

type EntitySectionProps = {
  title: string;
  addLabel: string;
  table: string;
  schema: z.ZodTypeAny;
  fields: FieldDescriptor[];
  items: EntityRow[];
  titleOf: (item: EntityRow) => string;
  subtitleOf?: (item: EntityRow) => string;
  collapsibleEntries?: boolean;
};

type FormValues = Record<string, string | number | boolean | null | undefined>;

/**
 * Repeatable profile section (add / edit / remove entries) driven by a
 * field descriptor list + zod schema. All persistence flows through the
 * whitelisted profile entity actions.
 */
export function EntitySection({
  title,
  addLabel,
  table,
  schema,
  fields,
  items,
  titleOf,
  subtitleOf,
  collapsibleEntries = true,
}: EntitySectionProps) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <section
      id={`section-${table}`}
      className="flex scroll-mt-20 flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-[15px] font-medium">{title}</h3>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setAdding(true)}
          disabled={adding}
        >
          + {addLabel}
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        {items.length === 0 && !adding ? (
          <p className="text-[13px] text-subtle-foreground">
            Nothing added yet.
          </p>
        ) : null}
        {items.map((item) =>
          editingId === item.id ? (
            <EntityForm
              key={item.id}
              table={table}
              schema={schema}
              fields={fields}
              initial={item}
              onDone={(ok) => {
                if (ok) setEditingId(null);
              }}
              onCancel={() => setEditingId(null)}
            />
          ) : (
            <div
              key={item.id}
              className="flex items-start justify-between gap-2 rounded-control border border-border px-3.5 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{titleOf(item)}</p>
                {subtitleOf ? (
                  <p className="mt-0.5 text-[13px] text-muted-foreground">
                    {subtitleOf(item)}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingId(item.id)}
                >
                  Edit
                </Button>
                {collapsibleEntries ? (
                  <DeleteButton
                    table={table}
                    id={item.id}
                    title={titleOf(item)}
                  />
                ) : null}
              </div>
            </div>
          ),
        )}
        {adding ? (
          <EntityForm
            table={table}
            schema={schema}
            fields={fields}
            initial={null}
            onDone={(ok) => {
              if (ok) setAdding(false);
            }}
            onCancel={() => setAdding(false)}
          />
        ) : null}
      </div>
    </section>
  );
}

function DeleteButton({
  table,
  id,
  title,
}: {
  table: string;
  id: string;
  title: string;
}) {
  const { pending, run } = useServerAction();
  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-destructive"
      disabled={pending}
      onClick={async () => {
        const result = await run(() => deleteProfileEntityAction(table, id), {
          errorTitle: "Remove failed",
        });
        if (result?.ok) toastSuccess(`Removed "${title}"`);
      }}
    >
      Remove
    </Button>
  );
}

function EntityForm({
  table,
  schema,
  fields,
  initial,
  onDone,
  onCancel,
}: {
  table: string;
  schema: z.ZodTypeAny;
  fields: FieldDescriptor[];
  initial: EntityRow | null;
  onDone: (ok: boolean) => void;
  onCancel: () => void;
}) {
  const { pending, run } = useServerAction();

  const defaultValues: FormValues = {};
  for (const field of fields) {
    const value = initial ? profileEntityField(initial, field.name) as FormValues[string] : undefined;
    defaultValues[field.name] =
      value === null || value === undefined
        ? field.type === "endYear"
          ? ""
          : ""
        : value;
  }

  const form = useForm<FormValues>({
    resolver: formResolver<FormValues>(schema),
    defaultValues,
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = initial
      ? await run(() => updateProfileEntityAction(table, initial.id, values), {
          errorTitle: "Save failed",
        })
      : await run(() => addProfileEntityAction(table, values), {
          errorTitle: "Save failed",
        });
    if (result?.ok) {
      toastSuccess(initial ? "Entry updated" : "Entry added");
      onDone(true);
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-4 rounded-control border border-border-strong bg-surface px-3.5 py-4"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const error = form.formState.errors[field.name]?.message;
          return (
            <Field
              key={field.name}
              label={field.label}
              required={field.required}
              hint={field.hint}
              error={typeof error === "string" ? error : undefined}
              htmlFor={`${table}-${field.name}-${initial?.id ?? "new"}`}
              className={field.wide ? "sm:col-span-2" : undefined}
            >
              {renderControl(
                field,
                `${table}-${field.name}-${initial?.id ?? "new"}`,
                form.register,
              )}
            </Field>
          );
        })}
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Saving…" : initial ? "Save changes" : "Add"}
        </Button>
        <Button variant="ghost" size="sm" disabled={pending} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

type RegisterFn = ReturnType<typeof useForm<FormValues>>["register"];

function renderControl(
  field: FieldDescriptor,
  id: string,
  register: RegisterFn,
): React.ReactNode {
  const commonProps = {
    id,
  } as const;

  switch (field.type) {
    case "textarea":
      return (
        <Textarea
          {...commonProps}
          placeholder={field.placeholder}
          {...register(field.name)}
        />
      );
    case "year":
      return (
        <Select {...commonProps} {...register(field.name)}>
          <option value="">Select year</option>
          {(field.options ?? YEAR_OPTIONS).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      );
    case "endYear":
      return (
        <Select {...commonProps} {...register(field.name)}>
          {(field.options ?? END_YEAR_OPTIONS).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      );
    case "select":
      return (
        <Select {...commonProps} {...register(field.name)}>
          <option value="">Select an option</option>
          {(field.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      );
    case "number":
      return (
        <Input
          {...commonProps}
          type="number"
          step="any"
          placeholder={field.placeholder}
          {...register(field.name)}
        />
      );
    case "url":
      return (
        <Input
          {...commonProps}
          type="url"
          placeholder={field.placeholder ?? "https://"}
          {...register(field.name)}
        />
      );
    default:
      return (
        <Input
          {...commonProps}
          type="text"
          placeholder={field.placeholder}
          {...register(field.name)}
        />
      );
  }
}
