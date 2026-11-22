/**
 * Zod schemas shared by the user app and admin console.
 * Each schema drives both client-side form validation (react-hook-form
 * resolver) and server-side server-action validation.
 */
import { z } from "zod";
import { isDateOnly, localDateOnly } from "./date-only";
import {
  AVAILABILITY_START,
  CURRENCIES,
  LANGUAGE_PROFICIENCY,
  OPPORTUNITY_TYPES,
  PAY_UNITS,
  QUIZ_QUESTION_TYPES,
  STEP_KINDS,
} from "./constants";

/* ------------------------------------------------------------------ */
/* Auth & account                                                      */
/* ------------------------------------------------------------------ */

export const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email address");

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(72, "Maximum 72 characters")
  .regex(/[a-zA-Z]/, "Include at least one letter")
  .regex(/[0-9]/, "Include at least one number");

/** Live checklist items for the password UI — must mirror passwordSchema. */
export function passwordChecks(password: string) {
  return [
    { label: "At least 8 characters", ok: password.length >= 8 },
    { label: "Contains a letter", ok: /[a-zA-Z]/.test(password) },
    { label: "Contains a number", ok: /[0-9]/.test(password) },
  ];
}

export const signUpSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(120),
  email: emailSchema,
  password: passwordSchema,
});

/** Onboarding step 1: profile basics (phone is collected at step 2). */
export const onboardingProfileSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full legal name").max(120),
    linkedinUrl: z.union([z.literal(""), z.string().trim().url("Enter a valid URL (or leave empty)")]),
    linkedinNoAccount: z.boolean(),
    noResume: z.boolean(),
  })
  .refine(
    (data) => data.linkedinNoAccount || data.linkedinUrl !== "",
    { message: "Add your LinkedIn URL or confirm you don't have one", path: ["linkedinUrl"] },
  );

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password"),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/** E.164-ish international phone: +<country dial><subscriber number>. */
export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+[1-9]\d{7,14}$/, "Use full international format, e.g. +919876543210");

/** India-only mobile (decision #9): +91 + 10 digits starting 6-9. */
export const indianPhoneSchema = z
  .string()
  .trim()
  .regex(/^\+91[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");

export const otpSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Enter the 6-digit code");

/** Object wrappers for form resolvers (single-field forms). */
export const phoneInputSchema = z.object({ phone: indianPhoneSchema });
export const otpInputSchema = z.object({ code: otpSchema });

/* ------------------------------------------------------------------ */
/* Profile — personal info                                             */
/* ------------------------------------------------------------------ */

export const personalInfoSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full legal name").max(120),
    phone: indianPhoneSchema,
    linkedinUrl: z.union([z.literal(""), z.string().trim().url("Enter a valid URL (or leave empty)")]),
    linkedinNoAccount: z.boolean(),
  })
  .refine(
    (data) => data.linkedinNoAccount || data.linkedinUrl !== "",
    { message: "Add your LinkedIn URL or confirm you don't have one", path: ["linkedinUrl"] },
  );

export const summarySchema = z.object({
  summary: z.string().trim().max(2000, "Keep it under 2000 characters"),
});

export const avatarSchema = z.object({
  fileName: z.string().min(1),
  fileType: z.enum(["image/jpeg", "image/png", "image/gif"]),
  size: z.number().int().positive().max(2 * 1024 * 1024, "Avatar must be 2MB or smaller"),
});

/* ------------------------------------------------------------------ */
/* Profile — repeatable sections                                       */
/* ------------------------------------------------------------------ */

export const educationSchema = z.object({
  school: z.string().trim().min(2, "Enter the school name").max(160),
  degree: z.string().trim().min(2, "Enter the degree").max(160),
  startYear: z.coerce.number().int().min(1950).max(2100),
  endYear: z.coerce.number().int().min(1950).max(2100),
  major: z.string().trim().max(160).optional().default(""),
  gpa: z
    .union([z.literal(""), z.coerce.number().min(0).max(100)])
    .optional()
    .transform((v) => (v === "" || v == null ? null : v)),
}).refine((value) => value.endYear >= value.startYear, { path: ["endYear"], message: "End year must be on or after start year" });

export const workExperienceSchema = z.object({
  company: z.string().trim().min(1, "Enter the company").max(160),
  role: z.string().trim().min(2, "Enter your role").max(160),
  startYear: z.coerce.number().int().min(1950).max(2100),
  endYear: z
    .union([z.coerce.number().int().min(1950).max(2100), z.literal("")])
    .optional()
    .transform((v) => (v === "" || v == null ? null : (v as number))),
  city: z.string().trim().max(120).optional().default(""),
  country: z.string().trim().max(80).optional().default(""),
  description: z.string().trim().max(3000).optional().default(""),
}).refine((value) => value.endYear == null || value.endYear >= value.startYear, { path: ["endYear"], message: "End year must be on or after start year" });

export const projectSchema = z.object({
  name: z.string().trim().min(2, "Enter the project name").max(160),
  startYear: z.coerce.number().int().min(1950).max(2100),
  endYear: z
    .union([z.coerce.number().int().min(1950).max(2100), z.literal("")])
    .optional()
    .transform((v) => (v === "" || v == null ? null : (v as number))),
  description: z.string().trim().max(3000).optional().default(""),
}).refine((value) => value.endYear == null || value.endYear >= value.startYear, { path: ["endYear"], message: "End year must be on or after start year" });

export const publicationSchema = z.object({
  title: z.string().trim().min(2, "Enter the title").max(240),
  venue: z.string().trim().max(240).optional().default(""),
  year: z.coerce.number().int().min(1950).max(2100),
  link: z.union([z.literal(""), z.string().trim().url("Enter a valid URL")]),
  description: z.string().trim().max(2000).optional().default(""),
});

export const certificationSchema = z.object({
  name: z.string().trim().min(2, "Enter the certification name").max(240),
  issuer: z.string().trim().max(160).optional().default(""),
  year: z.coerce.number().int().min(1950).max(2100),
  link: z.union([z.literal(""), z.string().trim().url("Enter a valid URL")]),
});

export const awardSchema = z.object({
  title: z.string().trim().min(2, "Enter the award title").max(240),
  issuer: z.string().trim().max(160).optional().default(""),
  year: z.coerce.number().int().min(1950).max(2100),
  description: z.string().trim().max(2000).optional().default(""),
});

export const codingProfilesSchema = z.object({
  hackerrank: z.string().trim().max(80).optional().default(""),
  github: z.string().trim().max(80).optional().default(""),
  codechef: z.string().trim().max(80).optional().default(""),
  codeforces: z.string().trim().max(80).optional().default(""),
});

export const profileLinkSchema = z.object({
  kind: z.enum(["portfolio", "other"]),
  label: z.string().trim().max(80).optional().default(""),
  url: z.string().trim().url("Enter a valid URL"),
});

export const skillSchema = z.object({ name: z.string().trim().min(1).max(60) });
export const hobbySchema = skillSchema;

export const languageSchema = z.object({
  name: z.string().trim().min(1).max(60),
  proficiency: z.enum(LANGUAGE_PROFICIENCY.map((l) => l.value) as [string, ...string[]]),
});

/* ------------------------------------------------------------------ */
/* Profile — location & work authorization                             */
/* ------------------------------------------------------------------ */

const physicalLocationShape = {
  physicalCountry: z.string().trim().min(1, "Select the country").max(80),
  physicalState: z.string().trim().min(1, "Enter the state/region").max(120),
  physicalCity: z.string().trim().min(1, "Enter the city").max(120),
  physicalPostalCode: z.string().trim().max(20).optional().default(""),
};

export const locationDetailsSchema = z
  .object({
    country: z.string().trim().min(1, "Select the country").max(80),
    state: z.string().trim().min(1, "Enter the state/region").max(120),
    city: z.string().trim().min(1, "Enter the city").max(120),
    postalCode: z.string().trim().max(20).optional().default(""),
    physicalSame: z.boolean(),
    dateOfBirth: z
      .string()
      .refine(isDateOnly, "Enter a valid date in YYYY-MM-DD format")
      .refine((value) => value <= localDateOnly(new Date()), "Date of birth cannot be in the future"),
    attestedAuthorized: z.literal(true, { message: "You must confirm this to continue" }),
    attestedLocation: z.literal(true, { message: "You must confirm this to continue" }),
    signatureName: z
      .string()
      .trim()
      .min(2, "Type your full legal name to sign")
      .max(120),
  })
  .and(
    z.discriminatedUnion("physicalSame", [
      z.object({ physicalSame: z.literal(true) }),
      z.object({ physicalSame: z.literal(false), ...physicalLocationShape }),
    ]),
  );

/* ------------------------------------------------------------------ */
/* Profile — availability                                              */
/* ------------------------------------------------------------------ */

export const timeRangeSchema = z
  .object({
    start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM"),
    end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM"),
  })
  .refine((range) => range.start < range.end, { message: "End time must be after start time" });

export const weeklyHoursSchema = z.object({
  day: z.number().int().min(0).max(6),
  unavailable: z.boolean(),
  ranges: z.array(timeRangeSchema).max(3),
});

export const availabilityExceptionSchema = z.object({
  date: z.string().refine(isDateOnly, "Enter a valid date in YYYY-MM-DD format"),
  kind: z.enum(["unavailable", "custom"]),
  ranges: z.array(timeRangeSchema).max(3),
  note: z.string().trim().max(200).optional().default(""),
});

export const availabilitySchema = z.object({
  startAvailability: z.enum(AVAILABILITY_START.map((o) => o.value) as [string, ...string[]]),
  hoursPerWeek: z.coerce
    .number({ message: "Enter hours per week" })
    .int("Whole hours only")
    .min(1, "At least 1 hour")
    .max(100, "At most 100 hours"),
  timezone: z.string().trim().min(1, "Select your timezone").max(120),
  weeklyHours: z.array(weeklyHoursSchema).min(7).max(7),
  exceptions: z.array(availabilityExceptionSchema).max(60),
});

/* ------------------------------------------------------------------ */
/* Profile — work preferences & communications                         */
/* ------------------------------------------------------------------ */

export const workPreferencesSchema = z.object({
  domains: z.array(z.string().trim().min(1).max(80)).max(12, "Choose at most 12"),
  otherDomains: z.array(z.string().trim().min(1).max(80)).max(10),
  minCompFullTime: z
    .union([z.coerce.number().int("Whole numbers only").min(0).max(100_000_000), z.literal("")])
    .optional()
    .transform((v) => (v === "" ? null : (v as number | null))),
  minCompPartTime: z
    .union([z.coerce.number().min(0).max(100_000), z.literal("")])
    .optional()
    .transform((v) => (v === "" ? null : (v as number | null))),
});

export const communicationsSchema = z.object({
  lookingForWork: z.boolean(),
  channelEmail: z.boolean(),
  channelSms: z.boolean(),
  typeFullTime: z.boolean(),
  typePartTime: z.boolean(),
  typeReferral: z.boolean(),
  notifyJobs: z.boolean(),
  notifyUpdates: z.boolean(),
  unsubscribeAll: z.boolean(),
});

/* ------------------------------------------------------------------ */
/* Opportunities (admin)                                               */
/* ------------------------------------------------------------------ */

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const financialAmount = z.union([z.number(), z.string().trim().min(1, "Enter an amount")])
  .transform((value) => Number(value)).pipe(z.number().finite().min(0, "Must be 0 or more"));

export const opportunitySchema = z
  .object({
    title: z.string().trim().min(5, "At least 5 characters").max(140),
    slug: z
      .string()
      .trim()
      .max(160)
      .regex(slugPattern, "Lowercase letters, numbers and dashes only")
      .optional()
      .or(z.literal("")),
    type: z.enum(OPPORTUNITY_TYPES.map((t) => t.value) as [string, ...string[]]),
    currency: z.enum(CURRENCIES.map((c) => c.value) as [string, ...string[]]),
    payMin: financialAmount,
    payMax: financialAmount,
    payUnit: z.enum(PAY_UNITS.map((u) => u.value) as [string, ...string[]]),
    contractLabel: z.string().trim().max(80).optional().default("Hourly contract"),
    locationLabel: z.string().trim().max(80).optional().default("Remote"),
    countryGating: z.array(z.string().trim().min(1).max(80)).max(30),
    descriptionMd: z.string().trim().min(50, "Describe the work (at least 50 characters)").max(20000),
    requirementsMd: z.string().trim().max(20000).optional().default(""),
  })
  .refine((data) => data.payMax >= data.payMin, {
    message: "Maximum must be at least the minimum",
    path: ["payMax"],
  });

export const quizQuestionSchema = z
  .object({
    id: z.string().uuid().optional(),
    type: z.enum(QUIZ_QUESTION_TYPES.map((t) => t.value) as [string, ...string[]]),
    prompt: z.string().trim().min(5, "Write the question").max(1000),
    helperText: z.string().trim().max(500).optional().default(""),
    imagePath: z.string().trim().max(400).optional().default(""),
    options: z.array(z.string().trim().min(1, "Options cannot be empty").max(300)).max(20),
    maxLength: z
      .union([z.coerce.number().int().min(1).max(5000), z.literal("")])
      .optional()
      .transform((v) => (v === "" || v == null ? null : v)),
    required: z.boolean(),
  })
  .refine(
    (q) => !["single_choice", "multi_choice", "dropdown"].includes(q.type) || q.options.length >= 2,
    { message: "Choice questions need at least 2 options", path: ["options"] },
  )
  .refine(
    (q) => new Set(q.options.map((option) => option.toLowerCase())).size === q.options.length,
    { message: "Options must be unique", path: ["options"] },
  );

export const stepTemplateSchema = z.object({
  name: z.string().trim().min(3, "Name the step").max(120),
  kind: z.enum(STEP_KINDS.map((k) => k.value) as [string, ...string[]]),
  description: z.string().trim().max(500).optional().default(""),
  instructionsMd: z.string().trim().max(10000).optional().default(""),
  linkUrl: z.union([z.literal(""), z.string().trim().url("Enter a valid URL")]),
});

/* ------------------------------------------------------------------ */
/* Applications                                                        */
/* ------------------------------------------------------------------ */

export const answerValueSchema = z.string().trim().max(5000);

export const quizAnswersSchema = z.record(
  z.string().min(1),
  z.object({
    value: z.string().trim().max(5000),
  }),
);

export const applicationReviewSchema = z.object({
  status: z.enum(["in_review", "accepted", "rejected"]),
  note: z.string().trim().max(2000).optional().default(""),
});

/* ------------------------------------------------------------------ */
/* Admin operations                                                    */
/* ------------------------------------------------------------------ */

export const banSchema = z.object({
  userId: z.string().uuid(),
  reason: z.string().trim().min(5, "Give a short reason (audit trail)").max(1000),
});

export const unbanSchema = z.object({
  userId: z.string().uuid(),
  liftNote: z.string().trim().max(1000).optional().default(""),
});

export const earningsRecordSchema = z.object({
  userId: z.string().uuid(),
  amount: financialAmount,
  currency: z.enum(CURRENCIES.map((c) => c.value) as [string, ...string[]]),
  kind: z.enum(["earnings", "referral_bonus"]),
  description: z.string().trim().min(3, "Describe the record").max(500),
  effectiveDate: z.string().refine(isDateOnly, "Enter a valid date in YYYY-MM-DD format"),
  status: z.enum(["recorded", "paid"]),
  notes: z.string().trim().max(1000).optional().default(""),
});

export const referralRecordSchema = z.object({
  referrerId: z.string().uuid(),
  referredName: z.string().trim().min(2, "Enter the referred person's name").max(160),
  referredEmail: emailSchema,
  status: z.enum(["pending", "completed", "rejected"]),
  bonusAmount: financialAmount,
  currency: z.enum(CURRENCIES.map((c) => c.value) as [string, ...string[]]),
  notes: z.string().trim().max(1000).optional().default(""),
});

export const deletionRequestDecisionSchema = z.object({
  requestId: z.string().uuid(),
  decision: z.enum(["process", "reject"]),
  note: z.string().trim().max(1000).optional().default(""),
});
