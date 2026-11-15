/**
 * Site configuration for the expert platform user app.
 */
export const siteConfig = {
  name: "Dusker Experts",
  shortName: "Experts",
  description:
    "Dusker Experts is where verified specialists discover and apply to curated AI work opportunities.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001",
  supportEmail: "support@dusker.ai",
  company: "Dusker AI",
} as const;

export type SiteConfig = typeof siteConfig;
