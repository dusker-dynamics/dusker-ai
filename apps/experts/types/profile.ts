import type { EntityRow } from "@/components/profile/entity-section";

export type ProfileRow = {
  id: string;
  email: string;
  full_name: string;
  avatar_path: string | null;
  phone: string | null;
  phone_verified_at: string | null;
  linkedin_url: string | null;
  linkedin_no_account: boolean | null;
  linkedin_verified_at: string | null;
  summary: string | null;
  email_verified_at: string | null;
  onboarding_step: number | null;
  onboarding_completed_at: string | null;
  has_no_resume: boolean | null;
  role: string;
  status: string;
};

export type ResumeRow = {
  id: string;
  original_name: string;
  size_bytes: number;
  is_active: boolean;
  uploaded_at: string;
  path: string;
};

export type LocationRow = {
  country: string;
  state: string;
  city: string;
  postal_code: string;
  physical_same: boolean;
  physical_country: string;
  physical_state: string;
  physical_city: string;
  physical_postal_code: string;
  date_of_birth: string | null;
  attested_authorized: boolean;
  attested_location: boolean;
  signature_name: string;
  signature_signed_at: string | null;
  work_auth_verified_at: string | null;
};

export type AvailabilityRow = {
  start_availability: string;
  hours_per_week: number;
  timezone: string;
};

export type WeeklyHoursRow = {
  day: number;
  unavailable: boolean;
  ranges: Array<{ start: string; end: string }>;
};

export type ExceptionRow = {
  id: string;
  date: string;
  kind: string;
  ranges: Array<{ start: string; end: string }>;
  note: string;
};

export type WorkPreferencesRow = {
  domains: string[];
  other_domains: string[];
  min_comp_full_time: number | null;
  min_comp_part_time: number | null;
};

export type CommunicationPrefsRow = {
  looking_for_work: boolean;
  channel_email: boolean;
  channel_sms: boolean;
  type_full_time: boolean;
  type_part_time: boolean;
  type_referral: boolean;
  notify_jobs: boolean;
  notify_updates: boolean;
  unsubscribe_all: boolean;
};

export type ProfileBundle = {
  profile: ProfileRow;
  resumes: ResumeRow[];
  education: EntityRow[];
  work_experience: EntityRow[];
  projects: EntityRow[];
  publications: EntityRow[];
  certifications: EntityRow[];
  awards: EntityRow[];
  coding_profiles: EntityRow[];
  profile_links: EntityRow[];
  skills: EntityRow[];
  languages: EntityRow[];
  hobbies: EntityRow[];
  location_details: LocationRow | null;
  availability: AvailabilityRow | null;
  availability_hours: WeeklyHoursRow[];
  availability_exceptions: ExceptionRow[];
  work_preferences: WorkPreferencesRow | null;
  communication_prefs: CommunicationPrefsRow | null;
  deletion_request: { id: string; reason: string | null } | null;
};

export const PROFILE_TABS = [
  { value: "resume", label: "Resume" },
  { value: "location", label: "Location & work authorization" },
  { value: "availability", label: "Availability" },
  { value: "work-preferences", label: "Work preferences" },
  { value: "communications", label: "Communications" },
  { value: "account", label: "Account" },
] as const;

export type ProfileTab = (typeof PROFILE_TABS)[number]["value"];
