"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/shadcn/tabs";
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
  const router = useRouter();
  const tab = initialTab;
  const tabStrip = useRef<HTMLDivElement>(null);
  const tabList = useRef<HTMLDivElement>(null);
  const selectedTab = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const strip = tabStrip.current;
    const selected = selectedTab.current;
    if (!strip || !selected) return;

    const revealTab = () => {
      const bounds = strip.getBoundingClientRect();
      const item = selected.getBoundingClientRect();
      if (item.left < bounds.left) strip.scrollLeft += item.left - bounds.left;
      else if (item.right > bounds.right) strip.scrollLeft += item.right - bounds.right;
    };
    revealTab();
    const observer = new ResizeObserver(revealTab);
    observer.observe(strip);
    if (tabList.current) observer.observe(tabList.current);
    return () => observer.disconnect();
  }, [tab]);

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
    <div className="page-container max-w-5xl">
      <header className="flex flex-col gap-2">
        <h1 className="page-heading">Your profile</h1>
        <p className="text-sm text-muted-foreground">
          Manage your resume, work preferences, and account settings.
        </p>
      </header>

      <Tabs
        value={tab}
        onValueChange={(value) =>
          router.push(`/profile?tab=${value}`, { scroll: false })
        }
        className="w-full min-w-0 flex-col gap-8"
      >
        <div ref={tabStrip} className="max-w-full overflow-x-auto border-b border-border pb-2">
          <TabsList
            ref={tabList}
            variant="line"
            aria-label="Profile settings"
            activateOnFocus={false}
            className="h-auto! gap-2 p-0"
          >
            {PROFILE_TABS.map((item) => (
              <TabsTrigger
                key={item.value}
                ref={item.value === tab ? selectedTab : undefined}
                value={item.value}
                className="min-h-11 shrink-0 px-3 text-sm"
              >
                {item.value === "location" ? "Location" : item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent key={tab} value={tab} className={`w-full min-w-0 text-sm ${tab === "resume" ? "" : "max-w-3xl"}`}>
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
