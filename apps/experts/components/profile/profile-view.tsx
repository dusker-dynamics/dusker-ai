"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ResumeTab, type ProfileBundleInput } from "./resume-tab";
import { LocationTab } from "./location-tab";
import { AvailabilityTab } from "./availability-tab";
import { PreferencesTab } from "./preferences-tab";
import { CommunicationsTab } from "./communications-tab";
import { AccountTab } from "./account-tab";
import {
  PROFILE_TABS,
  type ProfileTab,
  type ProfileBundle,
} from "@/types/profile";

export function ProfileView({
  bundle,
  initialTab = "resume",
  justVerified = false,
}: {
  bundle: ProfileBundle;
  initialTab?: ProfileTab;
  justVerified?: boolean;
}) {
  const [tab, setTab] = useState<ProfileTab>(initialTab);

  const resumeBundle: ProfileBundleInput = {
    profile: bundle.profile,
    resumes: bundle.resumes,
    education: bundle.education,
    work_experience: bundle.work_experience,
    projects: bundle.projects,
    publications: bundle.publications,
    certifications: bundle.certifications,
    awards: bundle.awards,
    coding_profiles: bundle.coding_profiles,
    profile_links: bundle.profile_links,
    skills: bundle.skills,
    languages: bundle.languages,
    hobbies: bundle.hobbies,
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-5 py-8 sm:px-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-[-0.02em]">
          Your profile
        </h1>
        <p className="text-sm text-muted-foreground">
          One reusable profile for every application. Complete it once, apply
          everywhere.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Profile sections"
        className="flex gap-1 overflow-x-auto border-b border-border"
      >
        {PROFILE_TABS.map((item, index) => (
          <button
            key={item.value}
            id={`profile-tab-${item.value}`}
            role="tab"
            type="button"
            aria-selected={tab === item.value}
            aria-controls={`profile-panel-${item.value}`}
            tabIndex={tab === item.value ? 0 : -1}
            onClick={() => setTab(item.value)}
            onKeyDown={(event) => {
              let nextIndex: number | null = null;
              if (event.key === "ArrowRight")
                nextIndex = (index + 1) % PROFILE_TABS.length;
              if (event.key === "ArrowLeft")
                nextIndex =
                  (index - 1 + PROFILE_TABS.length) % PROFILE_TABS.length;
              if (event.key === "Home") nextIndex = 0;
              if (event.key === "End") nextIndex = PROFILE_TABS.length - 1;
              if (nextIndex == null) return;
              event.preventDefault();
              const next = PROFILE_TABS[nextIndex];
              if (!next) return;
              setTab(next.value);
              document.getElementById(`profile-tab-${next.value}`)?.focus();
            }}
            className={cn(
              "whitespace-nowrap border-b-2 px-3 pb-2.5 pt-1.5 text-sm transition-colors",
              tab === item.value
                ? "border-foreground font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div
        id={`profile-panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`profile-tab-${tab}`}
        tabIndex={0}
        className="min-w-0 outline-none"
      >
        {tab === "resume" ? <ResumeTab bundle={resumeBundle} /> : null}
        {tab === "location" ? (
          <LocationTab location={bundle.location_details} />
        ) : null}
        {tab === "availability" ? (
          <AvailabilityTab
            availability={bundle.availability}
            weeklyHours={bundle.availability_hours}
            exceptions={bundle.availability_exceptions}
          />
        ) : null}
        {tab === "work-preferences" ? (
          <PreferencesTab preferences={bundle.work_preferences} />
        ) : null}
        {tab === "communications" ? (
          <CommunicationsTab prefs={bundle.communication_prefs} />
        ) : null}
        {tab === "account" ? (
          <AccountTab
            profile={bundle.profile}
            pendingDeletion={bundle.deletion_request}
            justVerified={justVerified}
          />
        ) : null}
      </div>
    </div>
  );
}
