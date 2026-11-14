import type { NavigationItem } from "./navigation";

export type ApprovedSocialDestination = Readonly<{
  name: "LinkedIn" | "X" | "GitHub";
  href: `https://${string}`;
  domain: string;
}>;

type ApprovedContactDestination = Readonly<{
  label: "info@dusker.ai";
  href: "mailto:info@dusker.ai";
}>;

export type ExpertPlatformDestination = Readonly<{
  href: "https://expert.dusker.ai";
  domain: "expert.dusker.ai";
  readiness: "needs verification" | "verified";
}>;

function approveContactDestination(
  destination: ApprovedContactDestination,
): ApprovedContactDestination {
  const url = new URL(destination.href);

  if (
    url.protocol !== "mailto:" ||
    url.pathname !== destination.label ||
    url.search !== "" ||
    url.hash !== ""
  ) {
    throw new Error("Unapproved contact destination");
  }

  return Object.freeze(destination);
}

function approveSocialDestination(
  destination: ApprovedSocialDestination,
): ApprovedSocialDestination {
  const url = new URL(destination.href);

  if (
    url.protocol !== "https:" ||
    url.username !== "" ||
    url.password !== "" ||
    url.hostname !== destination.domain
  ) {
    throw new Error(`Unapproved social destination: ${destination.name}`);
  }

  return Object.freeze(destination);
}

function approveExpertPlatformDestination(
  destination: ExpertPlatformDestination,
): ExpertPlatformDestination {
  const url = new URL(destination.href);

  if (
    url.protocol !== "https:" ||
    url.username !== "" ||
    url.password !== "" ||
    url.hostname !== destination.domain ||
    url.port !== "" ||
    url.pathname !== "/" ||
    url.search !== "" ||
    url.hash !== ""
  ) {
    throw new Error("Unapproved expert-platform destination");
  }

  return Object.freeze(destination);
}

const expertPlatformDestination = approveExpertPlatformDestination({
  href: "https://expert.dusker.ai",
  domain: "expert.dusker.ai",
  readiness: "needs verification",
});

export function getVerifiedExpertPlatformDestination():
  ExpertPlatformDestination | undefined {
  return expertPlatformDestination.readiness === "verified"
    ? expertPlatformDestination
    : undefined;
}

export const contactDestination = approveContactDestination({
  label: "info@dusker.ai",
  href: "mailto:info@dusker.ai",
});

export const socialDestinations: readonly ApprovedSocialDestination[] =
  Object.freeze([
    approveSocialDestination({
      name: "LinkedIn",
      href: "https://linkedin.com/company/dusker-ai",
      domain: "linkedin.com",
    }),
    approveSocialDestination({
      name: "X",
      href: "https://x.com/DuskerAI",
      domain: "x.com",
    }),
    approveSocialDestination({
      name: "GitHub",
      href: "https://github.com/DuskerAI",
      domain: "github.com",
    }),
  ]);

export const legalDestinations = Object.freeze([
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Cookies", href: "/cookies" },
] as const satisfies readonly NavigationItem[]);
