"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { CheckIcon, Loading03Icon, SentIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  submitContactForm,
  type ContactFormState,
} from "@/app/company/contact/actions";
import { contactInterestOptions, type ContactInterest } from "@/config/contact";
import { siteConfig } from "@/config/site";
import catalogStyles from "@/components/datasets/datasets.module.css";

const initialState: ContactFormState = { status: "idle" };

type FieldErrorProps = {
  id: string;
  errors?: string[];
};

function FieldError({ id, errors }: FieldErrorProps) {
  if (!errors?.length) return null;

  return (
    <p id={id} className="mt-2 text-sm leading-6 text-destructive">
      {errors[0]}
    </p>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="action-button inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control bg-primary px-5 py-3 font-mono text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-wait disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none"
    >
      {pending ? (
        <HugeiconsIcon
          icon={Loading03Icon}
          size={17}
          className="animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
      ) : (
        <HugeiconsIcon icon={SentIcon} size={17} aria-hidden="true" />
      )}
      {pending ? "Checking details…" : "Check project details"}
    </button>
  );
}

const fieldClassName =
  "mt-2 min-h-12 w-full rounded-control border border-border-strong bg-background px-4 text-base text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground hover:border-muted-foreground focus:border-primary-ink focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/20 motion-reduce:transition-none";

export function ContactForm({
  initialInterest,
}: {
  initialInterest?: ContactInterest;
}) {
  const [state, formAction] = useActionState(submitContactForm, initialState);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status !== "idle") statusRef.current?.focus();
  }, [state]);

  const errors = state.fieldErrors;

  return (
    <form
      action={formAction}
      noValidate
      aria-labelledby="project-form-heading"
      className="min-w-0 overflow-hidden rounded-panel border border-border-strong bg-background"
    >
      <div
        className={`${catalogStyles.exploreCta} border-b border-border px-6 py-7 sm:px-8`}
      >
        <p className="font-mono text-xs text-muted-foreground">
          Your next AI project
        </p>
        <h2
          id="project-form-heading"
          className="mt-3 text-2xl font-medium tracking-[-0.025em]"
        >
          Tell us a little more.
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          All fields are required. Select at least one area of interest.
        </p>
      </div>
      <div className="p-6 sm:p-8">
        <div
          ref={statusRef}
          tabIndex={-1}
          role={state.status === "error" ? "alert" : "status"}
          className="focus:outline-none"
        >
          {state.message ? (
            <div
              className={`mb-8 rounded-md border px-4 py-4 text-[15px] leading-6 ${
                state.status === "error"
                  ? "border-destructive/30 bg-destructive/5 text-destructive"
                  : "border-border bg-background text-foreground"
              }`}
            >
              {state.message}
            </div>
          ) : null}
        </div>

        <div className="sr-only" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="firstName"
              className="text-sm font-medium text-foreground"
            >
              First name
            </label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              autoComplete="given-name"
              placeholder="First"
              required
              aria-invalid={Boolean(errors?.firstName)}
              aria-describedby={
                errors?.firstName ? "firstName-error" : undefined
              }
              className={fieldClassName}
            />
            <FieldError id="firstName-error" errors={errors?.firstName} />
          </div>

          <div>
            <label
              htmlFor="lastName"
              className="text-sm font-medium text-foreground"
            >
              Last name
            </label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              autoComplete="family-name"
              placeholder="Last"
              required
              aria-invalid={Boolean(errors?.lastName)}
              aria-describedby={errors?.lastName ? "lastName-error" : undefined}
              className={fieldClassName}
            />
            <FieldError id="lastName-error" errors={errors?.lastName} />
          </div>

          <div>
            <label
              htmlFor="company"
              className="text-sm font-medium text-foreground"
            >
              Company
            </label>
            <input
              id="company"
              name="company"
              type="text"
              autoComplete="organization"
              placeholder="Your company"
              required
              aria-invalid={Boolean(errors?.company)}
              aria-describedby={errors?.company ? "company-error" : undefined}
              className={fieldClassName}
            />
            <FieldError id="company-error" errors={errors?.company} />
          </div>

          <div>
            <label
              htmlFor="title"
              className="text-sm font-medium text-foreground"
            >
              Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              autoComplete="organization-title"
              placeholder="Your role"
              required
              aria-invalid={Boolean(errors?.title)}
              aria-describedby={errors?.title ? "title-error" : undefined}
              className={fieldClassName}
            />
            <FieldError id="title-error" errors={errors?.title} />
          </div>
        </div>

        <div className="mt-6">
          <label
            htmlFor="email"
            className="text-sm font-medium text-foreground"
          >
            Work email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
            aria-invalid={Boolean(errors?.email)}
            aria-describedby={errors?.email ? "email-error" : undefined}
            className={fieldClassName}
          />
          <FieldError id="email-error" errors={errors?.email} />
        </div>

        <fieldset
          className="mt-8 border-t border-border pt-6"
          aria-describedby={errors?.interests ? "interests-error" : undefined}
        >
          <legend className="text-sm font-medium text-foreground">
            What are you interested in?
          </legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {contactInterestOptions.map((interest) => (
              <label key={interest.value} className="relative cursor-pointer">
                <input
                  type="checkbox"
                  name="interests"
                  value={interest.value}
                  defaultChecked={interest.value === initialInterest}
                  className="peer sr-only"
                />
                <span className="inline-flex min-h-11 items-center rounded-control border border-border-strong bg-background py-2.5 pl-3 pr-9 text-sm text-foreground transition-colors hover:border-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 motion-reduce:transition-none">
                  {interest.label}
                </span>
                <HugeiconsIcon
                  icon={CheckIcon}
                  size={14}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 text-white peer-checked:block"
                />
              </label>
            ))}
          </div>
          <FieldError id="interests-error" errors={errors?.interests} />
        </fieldset>

        <div className="mt-8 border-t border-border pt-6">
          <label
            htmlFor="project"
            className="text-sm font-medium text-foreground"
          >
            Project brief
          </label>
          <textarea
            id="project"
            name="project"
            rows={5}
            maxLength={5000}
            placeholder="What are you building, and where can we help?"
            required
            aria-invalid={Boolean(errors?.project)}
            aria-describedby={
              errors?.project ? "project-error" : "project-help"
            }
            className={`${fieldClassName} resize-y py-4 leading-7`}
          />
          <div className="mt-2 flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
            <div>
              <FieldError id="project-error" errors={errors?.project} />
              {!errors?.project ? (
                <p
                  id="project-help"
                  className="text-sm leading-6 text-muted-foreground"
                >
                  Please do not include confidential or sensitive information.
                </p>
              ) : null}
            </div>
            <span className="shrink-0 font-mono text-sm leading-6 text-muted-foreground">
              5,000 max
            </span>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6">
          <p className="mb-4 max-w-md text-sm leading-6 text-muted-foreground">
            This form checks your details but does not send them. To reach us,
            email{" "}
            <a
              href={siteConfig.contact.emailHref}
              className="rounded-control text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {siteConfig.contact.email}
            </a>
            .
          </p>
          <SubmitButton />
        </div>
      </div>
    </form>
  );
}
