export const siteConfig = {
  name: "Dusker Admin",
  description: "Internal console for Dusker Experts.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3002",
  supportEmail: "support@dusker.ai",
} as const;
