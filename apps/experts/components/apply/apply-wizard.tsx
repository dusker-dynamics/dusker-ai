"use client";
import { decodeChoices, encodeChoices } from "@repo/experts-shared/answers";

import { DatePicker } from "@/components/ui/date-picker";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Markdown } from "@/components/ui/markdown";
import { Badge, EmptyState, Progress } from "@/components/ui/primitives";
import { Button, buttonClass } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input, Select, Textarea } from "@/components/ui/inputs";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import {
  completeStepAction,
  submitApplicationAction,
} from "@/app/(user)/apply/actions";

export type WizardStep = {
  rowId: string;
  sort: number;
  step: {
    id: string;
    name: string;
    kind: string;
    description: string;
    instructionsMd: string;
    linkUrl: string;
  } | null;
  questions: Array<{
    id: string;
    type: string;
    prompt: string;
    helperText: string;
    options: string[];
    maxLength: number | null;
    required: boolean;
  }>;
};

export type WizardProps = {
  opportunity: {
    id: string;
    title: string;
    slug: string;
    currency: string;
    pay_min: number;
    pay_max: number;
    pay_unit: string;
    location_label: string;
  };
  applicationId: string;
  steps: WizardStep[];
  completions: Record<string, Record<string, unknown>>;
  activeResume: { id: string; original_name: string } | null;
  locationSummary: string;
  timezone: string | null;
  availabilityHours: number | null;
  phoneVerified: boolean;
  onboardingComplete: boolean;
};

export function ApplyWizard(props: WizardProps) {
  const router = useRouter();
  const { pending, run, error: actionError } = useServerAction();
  const [savedCompletions, setSavedCompletions] = useState<Record<string, Record<string, unknown>>>({});
  const completions = useMemo(() => ({ ...props.completions, ...savedCompletions }), [props.completions, savedCompletions]);

  const completedIds = useMemo(
    () => new Set(props.steps.flatMap((row) => row.step && completions[row.step.id] ? [row.step.id] : [])),
    [completions, props.steps],
  );
  const allDone = props.steps.every(
    (step) => step.step && completedIds.has(step.step.id),
  );

  const firstIncomplete = Math.max(
    0,
    props.steps.findIndex((step) => !step.step || !completedIds.has(step.step.id)),
  );
  const [index, setIndex] = useState(firstIncomplete);
  const [submitting, setSubmitting] = useState(false);
  const [lastAction, setLastAction] = useState<"step" | "submit">("step");
  const [submitted, setSubmitted] = useState(false);
  const ready = allDone && props.phoneVerified && props.onboardingComplete;

  const current = props.steps[index];
  const currentTemplate = current?.step;

  const onComplete = async (payload: Record<string, unknown>) => {
    if (!currentTemplate) return;
    setLastAction("step");
    const result = await run(
      () => completeStepAction(props.opportunity.id, currentTemplate.id, payload),
      { errorTitle: "Could not save this step" },
    );
    if (result?.ok) {
      setSavedCompletions(previous => ({ ...previous, [currentTemplate.id]: payload }));
      toastSuccess("Step saved", "It stays complete for future applications too.");
      router.refresh();
      if (index < props.steps.length - 1) setIndex(index + 1);
    }
  };

  const onSubmit = async () => {
    if (!ready || pending || submitting || submitted) return;
    setLastAction("submit");
    setSubmitting(true);
    const result = await run(() => submitApplicationAction(props.opportunity.id), {
      errorTitle: "Submit failed",
    });
    setSubmitting(false);
    if (result?.ok) {
      toastSuccess("Application submitted");
      setSubmitted(true);
      router.replace(`/applications/${props.applicationId}`);
      router.refresh();
    }
  };

  if (props.steps.length === 0 || !currentTemplate) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col px-5 py-8 sm:px-8">
        <EmptyState
          title="This application has no steps yet"
          description="The recruiting team hasn't finished setting it up. Check back soon."
          action={
            <Link href="/explore" className={buttonClass("primary", "sm")}>
              Back to explore
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="page-container max-w-3xl">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[13px] text-muted-foreground">Applying to</p>
            <h1 className="text-xl font-medium tracking-[-0.02em]">{props.opportunity.title}</h1>
          </div>
          <Button variant="ghost" size="sm" disabled={pending || submitting} onClick={() => router.push("/home")}>
            Exit application
          </Button>
        </div>
        <Progress value={(completedIds.size / Math.max(1, props.steps.length)) * 100} />
        <p className="text-[13px] text-muted-foreground">
          {completedIds.size} of {props.steps.length} steps complete
          {ready && !submitted ? " — ready to submit" : ""}
        </p>
      </header>

      {!props.phoneVerified ? (
        <p className="rounded-control border border-warning/50 bg-warning/5 px-3.5 py-3 text-[13px] text-muted-foreground">
          Your phone isn't verified yet — you can complete steps now, but{" "}
          <Link href={`/onboarding/phone?${new URLSearchParams({ next: `/apply/${props.opportunity.id}` })}`} className="underline underline-offset-2">
            verify your phone
          </Link>{" "}
          before submitting.
        </p>
      ) : null}
      {!props.onboardingComplete ? <p className="rounded-control border border-border p-3 text-sm">You can prepare this draft now. <Link className="underline" href={`/onboarding?${new URLSearchParams({ next: `/apply/${props.opportunity.id}` })}`}>Complete your profile setup</Link> before submitting.</p> : null}

      {lastAction === "step" && actionError ? <p role="alert" className="rounded-control border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{actionError}</p> : null}

      {/* Step rail */}
      <ol className="flex flex-wrap gap-2" aria-label="Application steps">
        {props.steps.map((step, i) => {
          const done = step.step ? completedIds.has(step.step.id) : false;
          return (
            <li key={step.rowId}>
              <button
                type="button"
                disabled={pending || submitting}
                onClick={() => setIndex(i)}
                aria-current={i === index ? "step" : undefined}
                className={
                  i === index
                    ? "flex min-h-11 items-center gap-2 rounded-control border border-border-strong bg-surface-hover px-3 py-2 text-sm font-medium"
                    : done
                      ? "flex min-h-11 items-center gap-2 rounded-control border border-border px-3 py-2 text-sm text-muted-foreground hover:bg-surface-hover"
                      : "flex min-h-11 items-center gap-2 rounded-control border border-border px-3 py-2 text-sm text-muted-foreground hover:bg-surface-hover"
                }
              >
                <span aria-hidden="true">{done ? "✓" : i + 1}</span>
                {step.step?.name ?? "Step"}
              </button>
            </li>
          );
        })}
      </ol>

      <section className="rounded-panel border border-border bg-surface-raised p-4 sm:p-6">
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <Badge tone="neutral">Step {index + 1}</Badge>
            <h2 className="text-lg font-medium tracking-[-0.01em]">{currentTemplate.name}</h2>
          </div>
          {currentTemplate.description ? (
            <p className="mt-1 text-sm text-muted-foreground">{currentTemplate.description}</p>
          ) : null}
        </div>

        {completedIds.has(currentTemplate.id) ? (
          <div className="flex flex-col gap-4">
            <p className="flex items-center gap-2 text-sm">
              <Badge tone="success">Complete</Badge>
              <span className="text-muted-foreground">Already saved — you can redo it below.</span>
            </p>
            <StepBody
              key={currentTemplate.id}
              step={current}
              existingPayload={completions[currentTemplate.id] ?? {}}
              props={props}
              onComplete={onComplete}
              pending={pending}
              redo
            />
          </div>
        ) : (
          <StepBody
            key={currentTemplate.id}
            step={current}
            existingPayload={completions[currentTemplate.id] ?? {}}
            props={props}
            onComplete={onComplete}
            pending={pending}
          />
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          disabled={index === 0 || pending}
          onClick={() => setIndex(index - 1)}
        >
          ← Previous
        </Button>
        {allDone ? (
          <Button
            size="lg"
            disabled={submitting || pending || submitted || !ready}
            onClick={() => void onSubmit()}
          >
            {submitting ? "Submitting…" : "Submit application"}
          </Button>
        ) : (
          <Button
            variant="secondary"
            disabled={index === props.steps.length - 1 || pending}
            onClick={() => setIndex(index + 1)}
          >
            Next step →
          </Button>
        )}
      </div>

      <div role="status" className="text-sm text-muted-foreground">
        {submitting ? "Submitting your application…" : submitted ? "Application submitted." :
          lastAction === "submit" && actionError ? (
            <p className="rounded-control border border-destructive/30 bg-destructive/5 p-3 text-destructive">
              {actionError} <Link href="/home" className="underline underline-offset-2">Go to Home</Link>
            </p>
          ) : allDone && !ready ? "Complete the prerequisites above before submitting." : null}
      </div>

      <p className="text-xs text-subtle-foreground">
        Confirm each step to save your changes. Completed steps are reused across your applications.
      </p>
    </div>
  );
}

function StepBody({
  step,
  existingPayload,
  props,
  onComplete,
  pending,
  redo = false,
}: {
  step: WizardStep;
  existingPayload: Record<string, unknown>;
  props: WizardProps;
  onComplete: (payload: Record<string, unknown>) => Promise<void>;
  pending: boolean;
  redo?: boolean;
}) {
  const template = step.step;
  if (!template) return null;

  switch (template.kind) {
    case "resume":
      return (
        <ResumeStep
          activeResume={props.activeResume}
          existing={existingPayload}
          onComplete={onComplete}
          pending={pending}
          redo={redo}
        />
      );
    case "work_authorization":
      return (
        <WorkAuthStep
          summary={props.locationSummary}
          existing={existingPayload}
          onComplete={onComplete}
          pending={pending}
          redo={redo}
        />
      );
    case "screener_quiz":
      return (
        <QuizStep
          questions={step.questions}
          existing={existingPayload}
          onComplete={onComplete}
          pending={pending}
          redo={redo}
        />
      );
    case "assessment":
      return (
        <ConfirmStep
          title="Assessment"
          description={template.description}
          instructionsMd={template.instructionsMd}
          linkUrl={template.linkUrl}
          confirmLabel="I've completed (or will complete) this assessment"
          existing={existingPayload}
          onComplete={onComplete}
          pending={pending}
          redo={redo}
        />
      );
    default:
      return (
        <ConfirmStep
          title="Confirmation"
          description={template.description}
          instructionsMd={template.instructionsMd}
          linkUrl={template.linkUrl}
          confirmLabel="I confirm I've done this"
          existing={existingPayload}
          onComplete={onComplete}
          pending={pending}
          redo={redo}
        />
      );
  }
}

function ResumeStep({
  activeResume,
  existing,
  onComplete,
  pending,
  redo,
}: {
  activeResume: { id: string; original_name: string } | null;
  existing: Record<string, unknown>;
  onComplete: (payload: Record<string, unknown>) => Promise<void>;
  pending: boolean;
  redo: boolean;
}) {
  const router = useRouter();
  const [confirmed, setConfirmed] = useState(
    Boolean(existing.resumeId) || (!redo && Boolean(activeResume)),
  );

  if (!activeResume) {
    return (
      <EmptyState
        title="No active resume"
        description="Upload a resume in your profile — it's reused for every application."
        action={
          <Link href="/profile?tab=resume" className={buttonClass("primary", "sm")}>
            Upload resume
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border bg-surface px-3.5 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{activeResume.original_name}</p>
          <p className="text-[13px] text-muted-foreground">Your active resume — reused as-is.</p>
        </div>
        <a
          href={`/api/resumes/${activeResume.id}`}
          target="_blank"
          rel="noreferrer"
          className={buttonClass("secondary", "sm")}
        >
          View
        </a>
      </div>
      <Checkbox
        label="This resume is current and I confirm it for this application"
        checked={confirmed}
        onChange={(event) => setConfirmed(event.target.checked)}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          disabled={pending || !confirmed}
          onClick={() =>
            void onComplete({ resumeId: activeResume.id, resumeName: activeResume.original_name })
          }
        >
          {pending ? "Saving…" : redo ? "Re-confirm resume" : "Confirm & continue"}
        </Button>
        <Button variant="ghost" onClick={() => router.push("/profile?tab=resume")}>
          Replace resume
        </Button>
      </div>
    </div>
  );
}

function WorkAuthStep({
  summary,
  existing,
  onComplete,
  pending,
  redo,
}: {
  summary: string;
  existing: Record<string, unknown>;
  onComplete: (payload: Record<string, unknown>) => Promise<void>;
  pending: boolean;
  redo: boolean;
}) {
  const [attested, setAttested] = useState(Boolean(existing.attested) && !redo ? true : false);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-control border border-border bg-surface px-3.5 py-3">
        <p className="text-sm font-medium">Your on-file location & authorization</p>
        <p className="text-[13px] text-muted-foreground">{summary}</p>
      </div>
      <Checkbox
        label="I confirm the information above is accurate and I'm legally authorized to work on these projects"
        checked={attested}
        onChange={(event) => setAttested(event.target.checked)}
      />
      <Button
        disabled={pending || !attested}
        onClick={() => void onComplete({ attested: true, summary })}
      >
        {pending ? "Saving…" : redo ? "Re-attest" : "Attest & continue"}
      </Button>
      <Link href="/profile?tab=location" className="text-[13px] underline-offset-2 hover:underline">
        Edit location details →
      </Link>
    </div>
  );
}

function QuizStep({
  questions,
  existing,
  onComplete,
  pending,
  redo,
}: {
  questions: WizardStep["questions"];
  existing: Record<string, unknown>;
  onComplete: (payload: Record<string, unknown>) => Promise<void>;
  pending: boolean;
  redo: boolean;
}) {
  const previousAnswers = (existing.answers as Record<string, string> | undefined) ?? {};
  const [answers, setAnswers] = useState<Record<string, string>>(previousAnswers);
  const [error, setError] = useState<string | null>(null);

  const setValue = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const toggleChoice = (questionId: string, option: string) => {
    setAnswers((prev) => {
      const current = prev[questionId] ?? "";
      const selected = decodeChoices(current);
      const next = selected.includes(option)
        ? selected.filter((item) => item !== option)
        : [...selected, option];
      return { ...prev, [questionId]: encodeChoices(next) };
    });
  };

  const submit = async () => {
    for (const question of questions) {
      const value = answers[question.id] ?? "";
      if (question.required && !value.trim()) {
        setError("Please answer every required question.");
        return;
      }
      const limit = question.maxLength ?? 5000;
      if (value.trim().length > limit) {
        setError(`Answers must be ${limit} characters or fewer.`);
        return;
      }
    }
    setError(null);
    await onComplete({ answers });
  };

  if (questions.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          This step has no questions — confirm it to continue.
        </p>
        <Button disabled={pending} onClick={() => void onComplete({ answers: {} })}>
          {pending ? "Saving…" : "Confirm & continue"}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {questions.map((question, qIndex) => {
        const value = answers[question.id] ?? "";
        const multi = decodeChoices(value);
        return (
          <div key={question.id} className="flex flex-col gap-2">
            <label htmlFor={`question-${question.id}`} id={`question-label-${question.id}`} className="text-sm font-medium">
              {qIndex + 1}. {question.prompt}
              {question.required ? <span className="text-destructive"> *</span> : null}
            </label>
            {question.helperText ? (
              <p className="text-[13px] text-muted-foreground">{question.helperText}</p>
            ) : null}

            {question.type === "short_text" ? (
              <Input
                id={`question-${question.id}`}
                value={value}
                maxLength={question.maxLength ?? 5000}
                placeholder="Your answer"
                onChange={(event) => setValue(question.id, event.target.value)}
              />
            ) : null}

            {question.type === "long_text" ? (
              <Textarea
                id={`question-${question.id}`}
                rows={4}
                value={value}
                maxLength={question.maxLength ?? 5000}
                placeholder="Your answer"
                onChange={(event) => setValue(question.id, event.target.value)}
              />
            ) : null}

            {question.type === "number" ? (
              <Input
                id={`question-${question.id}`}
                type="number"
                value={value}
                placeholder="0"
                onChange={(event) => setValue(question.id, event.target.value)}
              />
            ) : null}

            {question.type === "date" ? (
              <DatePicker
                id={`question-${question.id}`}
                label={question.prompt}
                value={value}
                onChange={(date) => setValue(question.id, date)}
              />
            ) : null}

            {question.type === "single_choice" || question.type === "dropdown" ? (
              question.type === "dropdown" ? (
                <Select
                  id={`question-${question.id}`}
                  value={value}
                  onChange={(event) => setValue(question.id, event.target.value)}
                >
                  <option value="">Select…</option>
                  {question.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              ) : (
                <div className="flex flex-col gap-1.5" role="radiogroup" aria-label={question.prompt}>
                  {question.options.map((option) => (
                    <label
                      key={option}
                      className="flex min-h-11 cursor-pointer items-center gap-3 rounded-control border border-border px-3 py-2 text-sm hover:bg-surface-hover"
                    >
                      <input
                        type="radio"
                        name={question.id}
                        checked={value === option}
                        onChange={() => setValue(question.id, option)}
                        className="accent-[var(--color-foreground)]"
                      />
                      {option}
                    </label>
                  ))}
                </div>
              )
            ) : null}

            {question.type === "multi_choice" ? (
              <div className="flex flex-col gap-1.5" aria-label={question.prompt}>
                {question.options.map((option) => (
                  <label
                    key={option}
                    className="flex min-h-11 cursor-pointer items-center gap-3 rounded-control border border-border px-3 py-2 text-sm hover:bg-surface-hover"
                  >
                    <input
                      type="checkbox"
                      checked={multi.includes(option)}
                      onChange={() => toggleChoice(question.id, option)}
                      className="size-4 accent-[var(--color-foreground)]"
                    />
                    {option}
                  </label>
                ))}
              </div>
            ) : null}
          </div>
        );
      })}

      {error ? (
        <p role="alert" className="text-[13px] text-destructive">
          {error}
        </p>
      ) : null}

      <div>
        <Button disabled={pending} onClick={() => void submit()}>
          {pending ? "Saving…" : redo ? "Save answers" : "Save & continue"}
        </Button>
      </div>
    </div>
  );
}

function ConfirmStep({
  title,
  description,
  instructionsMd,
  linkUrl,
  confirmLabel,
  existing,
  onComplete,
  pending,
  redo,
}: {
  title: string;
  description: string;
  instructionsMd: string;
  linkUrl: string;
  confirmLabel: string;
  existing: Record<string, unknown>;
  onComplete: (payload: Record<string, unknown>) => Promise<void>;
  pending: boolean;
  redo: boolean;
}) {
  const [confirmed, setConfirmed] = useState(Boolean(existing.confirmed) && !redo ? true : false);

  return (
    <div className="flex flex-col gap-4">
      {instructionsMd ? (
        <Markdown>{instructionsMd}</Markdown>
      ) : (
        <p className="text-sm text-muted-foreground">{description || `Complete the ${title.toLowerCase()} and confirm below.`}</p>
      )}
      {linkUrl ? (
        <a href={linkUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "sm") + " self-start"}>
          Open {title.toLowerCase()} ↗
        </a>
      ) : null}
      <Checkbox
        label={confirmLabel}
        checked={confirmed}
        onChange={(event) => setConfirmed(event.target.checked)}
      />
      <Button disabled={pending || !confirmed} onClick={() => void onComplete({ confirmed: true })}>
        {pending ? "Saving…" : redo ? "Re-confirm" : "Confirm & continue"}
      </Button>
    </div>
  );
}
