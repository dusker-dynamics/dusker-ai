/**
 * Shared constants for the expert platform (user app + admin console).
 * Single source of truth for option lists, enums, and labels.
 */

export const OPPORTUNITY_TYPES = [
  { value: "project_based", label: "Project-based" },
  { value: "one_time", label: "One-time" },
] as const;

export type OpportunityType = (typeof OPPORTUNITY_TYPES)[number]["value"];

export const PAY_UNITS = [
  { value: "hour", label: "per hour" },
  { value: "task", label: "per task" },
  { value: "year", label: "per year" },
] as const;

export type PayUnit = (typeof PAY_UNITS)[number]["value"];

export const CURRENCIES = [
  { value: "USD", label: "$ USD", symbol: "$" },
  { value: "INR", label: "₹ INR", symbol: "₹" },
] as const;

export type Currency = (typeof CURRENCIES)[number]["value"];

export const OPPORTUNITY_STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "closed", label: "Closed" },
] as const;

export type OpportunityStatus = (typeof OPPORTUNITY_STATUSES)[number]["value"];

export const APPLICATION_STATUSES = [
  { value: "in_progress", label: "In progress" },
  { value: "submitted", label: "Submitted" },
  { value: "in_review", label: "In review" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "withdrawn", label: "Withdrawn" },
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]["value"];

export const STEP_KINDS = [
  { value: "resume", label: "Resume upload" },
  { value: "work_authorization", label: "Work authorization" },
  { value: "screener_quiz", label: "Screener quiz" },
  { value: "assessment", label: "Assessment (instructions + link)" },
  { value: "custom", label: "Custom confirmation" },
] as const;

export type StepKind = (typeof STEP_KINDS)[number]["value"];

export const QUIZ_QUESTION_TYPES = [
  { value: "short_text", label: "Short text" },
  { value: "long_text", label: "Long text" },
  { value: "single_choice", label: "Single choice" },
  { value: "multi_choice", label: "Multiple choice" },
  { value: "dropdown", label: "Dropdown" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
] as const;

export type QuizQuestionType = (typeof QUIZ_QUESTION_TYPES)[number]["value"];

/** Domain interests (Mercor-aligned). */
export const DOMAIN_INTERESTS = [
  "Software engineering",
  "Other engineering",
  "Medicine",
  "Law",
  "Data analysis",
  "Finance",
  "Business operations",
  "Life, Physical and Social Science",
  "Arts & Design",
  "Language and Audio",
  "Humanities",
  "Miscellaneous",
] as const;

export const HOBBY_PRESETS = [
  "Football (American)",
  "Basketball",
  "Soccer",
  "Cricket",
  "Volleyball",
  "Hockey",
  "Golf",
  "Shopping/Fashion",
  "Photography",
  "Cooking",
  "Reading",
  "Travel",
  "Music",
  "Gaming",
] as const;

export const LANGUAGE_PROFICIENCY = [
  { value: "native", label: "Native" },
  { value: "fluent", label: "Fluent" },
  { value: "conversational", label: "Conversational" },
  { value: "basic", label: "Basic" },
] as const;

export type LanguageProficiency =
  (typeof LANGUAGE_PROFICIENCY)[number]["value"];

export const AVAILABILITY_START = [
  { value: "immediately", label: "Immediately" },
  { value: "one_week", label: "Within 1 week" },
  { value: "two_weeks", label: "Within 2 weeks" },
  { value: "one_month", label: "Within 1 month" },
  { value: "flexible", label: "Flexible / not sure" },
] as const;

export type AvailabilityStart = (typeof AVAILABILITY_START)[number]["value"];

export const WEEKDAYS = [
  { value: 1, short: "M", label: "Monday" },
  { value: 2, short: "T", label: "Tuesday" },
  { value: 3, short: "W", label: "Wednesday" },
  { value: 4, short: "T", label: "Thursday" },
  { value: 5, short: "F", label: "Friday" },
  { value: 6, short: "S", label: "Saturday" },
  { value: 0, short: "S", label: "Sunday" },
] as const;

export const COMMON_TIMEZONES = [
  "(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi",
  "(UTC+00:00) London, Dublin, Lisbon",
  "(UTC+01:00) Berlin, Paris, Rome, Madrid",
  "(UTC+02:00) Athens, Cairo, Helsinki, Jerusalem",
  "(UTC+03:00) Moscow, Riyadh, Nairobi",
  "(UTC+04:00) Dubai, Abu Dhabi, Muscat",
  "(UTC+05:00) Karachi, Islamabad, Tashkent",
  "(UTC+05:45) Kathmandu",
  "(UTC+06:00) Dhaka, Almaty",
  "(UTC+07:00) Bangkok, Jakarta, Ho Chi Minh City",
  "(UTC+08:00) Singapore, Beijing, Perth",
  "(UTC+08:00) Kuala Lumpur, Manila, Taipei",
  "(UTC+09:00) Tokyo, Seoul, Osaka",
  "(UTC+10:00) Sydney, Melbourne, Brisbane",
  "(UTC+10:00) Hobart, Vladivostok",
  "(UTC+12:00) Auckland, Wellington, Fiji",
  "(UTC-05:00) New York, Toronto, Bogota, Lima",
  "(UTC-06:00) Chicago, Mexico City, Winnipeg",
  "(UTC-07:00) Denver, Phoenix, Calgary",
  "(UTC-08:00) Los Angeles, Vancouver, Tijuana",
  "(UTC-03:00) Sao Paulo, Buenos Aires, Rio de Janeiro",
  "(UTC+03:30) Tehran",
  "(UTC+04:30) Kabul",
  "(UTC+05:30) Sri Jayawardenepura",
] as const;

/** Country list for selects and gating: [name, ISO2, dial code]. */
export const COUNTRIES: ReadonlyArray<{
  name: string;
  code: string;
  dial: string;
}> = [
  { name: "India", code: "IN", dial: "+91" },
  { name: "United States", code: "US", dial: "+1" },
  { name: "United Kingdom", code: "GB", dial: "+44" },
  { name: "Canada", code: "CA", dial: "+1" },
  { name: "Australia", code: "AU", dial: "+61" },
  { name: "Germany", code: "DE", dial: "+49" },
  { name: "France", code: "FR", dial: "+33" },
  { name: "Netherlands", code: "NL", dial: "+31" },
  { name: "Spain", code: "ES", dial: "+34" },
  { name: "Italy", code: "IT", dial: "+39" },
  { name: "Portugal", code: "PT", dial: "+351" },
  { name: "Ireland", code: "IE", dial: "+353" },
  { name: "Poland", code: "PL", dial: "+48" },
  { name: "Sweden", code: "SE", dial: "+46" },
  { name: "Norway", code: "NO", dial: "+47" },
  { name: "Denmark", code: "DK", dial: "+45" },
  { name: "Finland", code: "FI", dial: "+358" },
  { name: "Switzerland", code: "CH", dial: "+41" },
  { name: "Austria", code: "AT", dial: "+43" },
  { name: "Belgium", code: "BE", dial: "+32" },
  { name: "United Arab Emirates", code: "AE", dial: "+971" },
  { name: "Saudi Arabia", code: "SA", dial: "+966" },
  { name: "Qatar", code: "QA", dial: "+974" },
  { name: "Singapore", code: "SG", dial: "+65" },
  { name: "Malaysia", code: "MY", dial: "+60" },
  { name: "Indonesia", code: "ID", dial: "+62" },
  { name: "Philippines", code: "PH", dial: "+63" },
  { name: "Thailand", code: "TH", dial: "+66" },
  { name: "Vietnam", code: "VN", dial: "+84" },
  { name: "Japan", code: "JP", dial: "+81" },
  { name: "South Korea", code: "KR", dial: "+82" },
  { name: "China", code: "CN", dial: "+86" },
  { name: "Hong Kong", code: "HK", dial: "+852" },
  { name: "New Zealand", code: "NZ", dial: "+64" },
  { name: "South Africa", code: "ZA", dial: "+27" },
  { name: "Nigeria", code: "NG", dial: "+234" },
  { name: "Kenya", code: "KE", dial: "+254" },
  { name: "Egypt", code: "EG", dial: "+20" },
  { name: "Morocco", code: "MA", dial: "+212" },
  { name: "Brazil", code: "BR", dial: "+55" },
  { name: "Argentina", code: "AR", dial: "+54" },
  { name: "Chile", code: "CL", dial: "+56" },
  { name: "Colombia", code: "CO", dial: "+57" },
  { name: "Mexico", code: "MX", dial: "+52" },
  { name: "Israel", code: "IL", dial: "+972" },
  { name: "Turkey", code: "TR", dial: "+90" },
  { name: "Pakistan", code: "PK", dial: "+92" },
  { name: "Bangladesh", code: "BD", dial: "+880" },
  { name: "Sri Lanka", code: "LK", dial: "+94" },
  { name: "Nepal", code: "NP", dial: "+977" },
];

/** SMS OTP is enabled for these dial prefixes only (Twilio Verify geo). */
export const OTP_ALLOWED_COUNTRY_CODES = ["+91"] as const;

export const DEFAULT_COUNTRY_CODE = "IN";

export const BADGES = {
  NEW_DAYS: 7,
  EARLY_APPLICATIONS_THRESHOLD: 20,
} as const;

export const RESUME_MAX_BYTES = 4 * 1024 * 1024;

/** Shared client/server metadata checks; storage independently enforces limits. */
export function resumeUploadError(file: { type: string; size: number }): string | null {
  if (file.type !== "application/pdf") return "Only PDF resumes are supported.";
  if (!Number.isSafeInteger(file.size) || file.size <= 0) return "Choose a non-empty PDF file.";
  if (file.size > RESUME_MAX_BYTES) return "Resume must be 4 MiB or smaller.";
  return null;
}
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

export const PAGE_SIZE = 24;
