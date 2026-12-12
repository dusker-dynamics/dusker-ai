"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { quizQuestionSchema, stepTemplateSchema } from "@repo/experts-shared/schemas";
import { QUIZ_QUESTION_TYPES, STEP_KINDS } from "@repo/experts-shared/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChipInput } from "@/components/ui/chip-input";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/inputs";
import { toastError, toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { FormError } from "@/components/ui/form-error";
import {
  addQuestionAction,
  attachStepAction,
  createStepTemplateAction,
  deleteQuestionAction,
  detachStepAction,
  reorderStepsAction,
  updateQuestionAction,
} from "@/app/(admin)/opportunities/actions";

export type BuilderStep = {
  id: string;
  sort: number;
  step_id: string;
  template: {
    id: string;
    name: string;
    kind: string;
    description: string;
    instructions_md: string;
    link_url: string;
  } | null;
  questions: Array<{
    id: string;
    type: string;
    prompt: string;
    helper_text: string;
    options: string[];
    max_length: number | null;
    required: boolean;
  }>;
};

export type BuilderTemplate = {
  id: string;
  name: string;
  kind: string;
  is_system: boolean;
  description: string;
};

const KIND_TONES: Record<string, "neutral" | "info" | "warning" | "success"> = {
  resume: "info",
  work_authorization: "info",
  screener_quiz: "success",
  assessment: "warning",
  custom: "neutral",
};

export function StepsBuilder({
  opportunityId,
  status,
  steps,
  templates,
}: {
  opportunityId: string;
  status: string;
  steps: BuilderStep[];
  templates: BuilderTemplate[];
}) {
  const router = useRouter();
  const { pending, run, error } = useServerAction();
  const [attachId, setAttachId] = useState("");
  const [newTemplateOpen, setNewTemplateOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<
    { stepId: string; question?: BuilderStep["questions"][number] } | null
  >(null);

  const attachedIds = new Set(steps.map((step) => step.step_id));
  const available = templates.filter((template) => !attachedIds.has(template.id));

  const onAttach = async () => {
    if (!attachId) {
      toastError("Pick a step first");
      return;
    }
    const result = await run(() => attachStepAction(opportunityId, attachId), {
      errorTitle: "Could not attach",
    });
    if (result?.ok) {
      toastSuccess("Step attached");
      setAttachId("");
      router.refresh();
    }
  };

  const onDetach = async (stepRowId: string) => {
    const result = await run(() => detachStepAction(opportunityId, stepRowId), {
      errorTitle: "Could not remove",
    });
    if (result?.ok) {
      toastSuccess("Step removed");
      router.refresh();
    }
  };

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;
    const order = steps.map((step) => step.id);
    const current = order[index] ?? "";
    const swapped = order[target] ?? "";
    order[index] = swapped;
    order[target] = current;
    const result = await run(() => reorderStepsAction(opportunityId, order), {
      errorTitle: "Reorder failed",
    });
    if (result?.ok) router.refresh();
  };

  return (
    <section aria-label="Application steps" className="flex min-w-0 flex-col gap-4">
      <FormError message={error} />
      <header className="grid gap-4">
        <div>
          <h2 className="text-lg font-medium tracking-tight">Application steps</h2>
          <p className="admin-page-description">Applicants complete these steps in order. Templates can be reused across opportunities.</p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <Field label="Step template" htmlFor="attach-template" className="w-full sm:max-w-xs">
          <Select
            id="attach-template"
            value={attachId}
            onChange={(event) => setAttachId(event.target.value)}
          >
            <option value="">Attach a step…</option>
            {available.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name} ({template.kind})
              </option>
            ))}
          </Select>
          </Field>
          <Button size="sm" disabled={pending || !attachId} onClick={() => void onAttach()}>
            Attach
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setNewTemplateOpen(true)}
            title="Create a custom reusable step template"
          >
            New step template
          </Button>
        </div>
      </header>

      {steps.length === 0 ? (
        <p className="rounded-panel border border-border bg-surface-raised px-4 py-6 text-center text-sm text-muted-foreground">
          No steps attached yet. Applicants can only start once a step exists.
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {steps.map((step, index) => (
            <li
              key={step.id}
              className="flex flex-col gap-2 rounded-panel border border-border bg-surface-raised px-4 py-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-2 break-words">
                  <span className="flex size-7 items-center justify-center rounded-full bg-surface-hover text-[13px] font-medium">
                    {index + 1}
                  </span>
                  <p className="text-sm font-medium">{step.template?.name ?? "Unnamed step"}</p>
                  <Badge tone={KIND_TONES[step.template?.kind ?? ""] ?? "neutral"}>
                    {step.template?.kind ?? "custom"}
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={pending || index === 0}
                    onClick={() => void move(index, -1)}
                    aria-label={`Move ${step.template?.name ?? "step"} up`}
                  >
                    ↑
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={pending || index === steps.length - 1}
                    onClick={() => void move(index, 1)}
                    aria-label={`Move ${step.template?.name ?? "step"} down`}
                  >
                    ↓
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    disabled={pending}
                    onClick={() => void onDetach(step.id)}
                  >
                    Remove
                  </Button>
                </div>
              </div>

              <p className="text-[13px] text-muted-foreground">
                {step.template?.description || "No description."}
              </p>

              {step.template?.kind === "screener_quiz" ? <div className="flex flex-col gap-2 border-t border-border pt-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    Screening questions ({step.questions.length})
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setEditingQuestion({ stepId: step.step_id, question: undefined })
                    }
                  >
                    + Add question
                  </Button>
                </div>
                <p className="text-xs leading-5 text-muted-foreground">Edits create a new version for this opportunity only. Draft applicants must complete the revised step; submitted answers stay unchanged.</p>
                {step.questions.length === 0 ? (
                  <p className="text-[13px] text-subtle-foreground">No questions.</p>
                ) : (
                  <ul className="flex flex-col gap-1.5">
                    {step.questions.map((question) => (
                      <li
                        key={question.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border px-3 py-2"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="text-[13px] font-medium">{question.prompt}</span>
                          <span className="ml-2 text-xs text-subtle-foreground">
                            {question.type}
                            {question.required ? " · required" : " · optional"}
                          </span>
                        </span>
                        <span className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingQuestion({ stepId: step.step_id, question })}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive"
                            disabled={pending}
                            onClick={async () => {
                              const result = await run(
                                () => deleteQuestionAction(question.id, opportunityId),
                                { errorTitle: "Delete failed" },
                              );
                              if (result?.ok) {
                                toastSuccess("Question deleted");
                                router.refresh();
                              }
                            }}
                          >
                            Delete
                          </Button>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div> : null}
            </li>
          ))}
        </ol>
      )}

      <NewTemplateDialog
        open={newTemplateOpen}
        onClose={() => setNewTemplateOpen(false)}
      />

      <QuestionDialog
        key={editingQuestion ? `${editingQuestion.stepId}-${editingQuestion.question?.id ?? "new"}` : "closed"}
        target={editingQuestion}
        opportunityId={opportunityId}
        onClose={() => setEditingQuestion(null)}
      />

      <p className="text-xs text-subtle-foreground">
        Status: {status}. Steps are reusable — a user completing “Resume review” keeps that
        completion for future listings.
      </p>
    </section>
  );
}

function NewTemplateDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { pending, run, error, clearError } = useServerAction();

  type Values = z.input<typeof stepTemplateSchema>;
  const form = useForm<Values>({
    resolver: zodResolver(stepTemplateSchema),
    defaultValues: {
      name: "",
      kind: "screener_quiz",
      description: "",
      instructionsMd: "",
      linkUrl: "",
    },
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(() => createStepTemplateAction(values), {
      errorTitle: "Could not create template",
    });
    if (result?.ok) {
      toastSuccess("Step template created", "Now attach it to an opportunity.");
      form.reset();
      onClose();
      router.refresh();
    }
  });

  return (
    <Dialog busy={pending} open={open} onClose={() => { clearError(); onClose(); }} title="New step template">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <FormError message={error} />
        <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" required error={form.formState.errors.name?.message} htmlFor="templateName">
          <Input id="templateName" placeholder="e.g. LLM rubric quiz" {...form.register("name")} />
        </Field>
        <Field label="Kind" required htmlFor="templateKind">
          <Select id="templateKind" {...form.register("kind")}>
            {STEP_KINDS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
        </div>
        <Field label="Description" error={form.formState.errors.description?.message} htmlFor="templateDescription">
          <Input id="templateDescription" {...form.register("description")} />
        </Field>
        <Field label="Instructions (markdown)" error={form.formState.errors.instructionsMd?.message} htmlFor="templateInstructions">
          <Textarea id="templateInstructions" rows={4} className="font-mono text-[13px]" {...form.register("instructionsMd")} />
        </Field>
        <Field
          label="Link URL (optional)"
          error={form.formState.errors.linkUrl?.message}
          htmlFor="templateLinkUrl"
        >
          <Input id="templateLinkUrl" type="url" placeholder="https://…" {...form.register("linkUrl")} />
        </Field>
        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <Button variant="ghost" disabled={pending} onClick={() => { clearError(); onClose(); }}>Cancel</Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Creating…" : "Create template"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

type QuestionValues = z.input<typeof quizQuestionSchema>;

function QuestionDialog({
  target,
  opportunityId,
  onClose,
}: {
  target: { stepId: string; question?: BuilderStep["questions"][number] } | null;
  opportunityId: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const { pending, run, error } = useServerAction();
  const editing = Boolean(target?.question);

  const form = useForm<QuestionValues>({
    // Keep input values here: the server action validates again, and the
    // schema's null output for a blank maxLength is not a valid schema input.
    resolver: zodResolver(quizQuestionSchema, undefined, { raw: true }),
    defaultValues: {
      type: target?.question?.type ?? "single_choice",
      prompt: target?.question?.prompt ?? "",
      helperText: target?.question?.helper_text ?? "",
      options: target?.question?.options ?? [],
      maxLength: target?.question?.max_length ?? ("" as unknown as number),
      required: target?.question?.required ?? true,
    },
    mode: "onBlur",
  });

  const type = form.watch("type");
  const isChoice = ["single_choice", "multi_choice", "dropdown"].includes(String(type));

  const onSubmit = form.handleSubmit(async (values) => {
    if (!target) return;
    const result = editing && target.question
      ? await run(() => updateQuestionAction(target.question!.id, opportunityId, values), {
          errorTitle: "Save failed",
        })
      : await run(() => addQuestionAction(target.stepId, opportunityId, values), {
          errorTitle: "Could not add",
        });
    if (result?.ok) {
      toastSuccess(editing ? "Question updated" : "Question added");
      onClose();
      router.refresh();
    }
  });

  return (
    <Dialog busy={pending} open={Boolean(target)} onClose={onClose} title={editing ? "Edit question" : "Add question"}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <FormError message={error} />
        <Field label="Prompt" required error={form.formState.errors.prompt?.message} htmlFor="questionPrompt">
          <Textarea id="questionPrompt" rows={2} {...form.register("prompt")} />
        </Field>
        <Field label="Type" required htmlFor="questionType">
          <Select id="questionType" {...form.register("type")} onChange={(event) => {
            void form.register("type").onChange(event);
            form.setValue("maxLength", "" as unknown as number);
            if (!["single_choice", "multi_choice", "dropdown"].includes(event.target.value)) form.setValue("options", []);
          }}>
            {QUIZ_QUESTION_TYPES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Helper text (optional)" error={form.formState.errors.helperText?.message} htmlFor="questionHelper">
          <Input id="questionHelper" {...form.register("helperText")} />
        </Field>

        {isChoice ? (
          <Field
            label="Options"
            hint="At least two. Empty entries are rejected on save."
            error={form.formState.errors.options?.message}
          >
            <ChipInput
              value={(form.watch("options") as string[]) ?? []}
              onChange={(next) => form.setValue("options", next)}
              placeholder="Type an option and press Enter"
            />
          </Field>
        ) : null}

        {type === "long_text" ? (
          <Field
            label="Max length (characters, optional)"
            error={form.formState.errors.maxLength?.message}
            htmlFor="questionMaxLength"
          >
            <Input id="questionMaxLength" type="number" min={1} max={5000} {...form.register("maxLength")} />
          </Field>
        ) : null}

        <Checkbox label="Required to complete the step" {...form.register("required")} />

        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <Button variant="ghost" disabled={pending} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : editing ? "Save question" : "Add question"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
