import {
  normalizeMetadata,
  type MetadataInput,
  type MetadataRobotsIntent,
} from "@repo/ui/metadata";
import type { Metadata } from "next";

const SITE_NAME = "Dusker AI";
const SITE_LOCALE = "en_US";

type SiteMetadataInput = MetadataInput &
  Readonly<{
    canonicalPath: string;
  }>;

type StaticRouteMetadataInput = SiteMetadataInput &
  Readonly<{
    robots: MetadataRobotsIntent;
    sitemapEligible: boolean;
  }>;

export const staticRouteMetadata = Object.freeze({
  "/": {
    title: "Dusker AI | Engineering Intelligence",
    description:
      "Dusker AI benchmarks, evaluates, trains, and helps prepare AI agents for reliable production use.",
    canonicalPath: "/",
    robots: { index: true, follow: true },
    sitemapEligible: true,
  },
  "/solutions": {
    title: "Solutions | Dusker AI",
    description:
      "Review Dusker AI services for benchmarking, evaluating, training, and preparing production AI agents.",
    canonicalPath: "/solutions",
    robots: { index: true, follow: true },
    sitemapEligible: true,
  },
  "/datasets": {
    title: "Datasets | Dusker AI",
    description:
      "Explore Dusker AI evaluation datasets, benchmark suites, and synthetic data practices for production AI agents.",
    canonicalPath: "/datasets",
    robots: { index: true, follow: true },
    sitemapEligible: true,
  },
  "/research": {
    title: "Research & Benchmarks | Dusker AI",
    description:
      "Read Dusker AI research notes and benchmark studies on evaluating, training, and shipping dependable AI systems.",
    canonicalPath: "/research",
    robots: { index: true, follow: true },
    sitemapEligible: true,
  },
  "/blogs": {
    title: "Articles | Dusker AI",
    description:
      "Browse publication-gated Dusker AI articles and clearly labeled editorial previews.",
    canonicalPath: "/blogs",
    robots: { index: true, follow: true },
    sitemapEligible: true,
  },
  "/experts": {
    title: "Expert participation and opportunities | Dusker AI",
    description:
      "Review Dusker AI expert participation information, coming-soon opportunity categories, and conditional external handoff guidance.",
    canonicalPath: "/experts",
    robots: { index: true, follow: true },
    sitemapEligible: true,
  },
  "/company/about": {
    title: "About | Dusker AI",
    description:
      "Learn how Dusker AI benchmarks, evaluates, trains, and helps prepare production AI agents.",
    canonicalPath: "/company/about",
    robots: { index: true, follow: true },
    sitemapEligible: true,
  },
  "/company/contact": {
    title: "Contact | Dusker AI",
    description:
      "Choose the appropriate Dusker AI contact journey or use a verified company channel.",
    canonicalPath: "/company/contact",
    robots: { index: true, follow: true },
    sitemapEligible: true,
  },
  "/company/careers": {
    title: "Careers | Dusker AI",
    description:
      "Explore verified Dusker AI core-team roles or learn about independent expert participation.",
    canonicalPath: "/company/careers",
    robots: { index: true, follow: true },
    sitemapEligible: true,
  },
  "/talk-to-us": {
    title: "Talk to us | Dusker AI",
    description:
      "Share your AI agent evaluation need through Dusker AI's local inquiry demonstration; no real inquiry is delivered.",
    canonicalPath: "/talk-to-us",
    robots: { index: true, follow: true },
    sitemapEligible: true,
  },
  "/privacy": {
    title: "Privacy draft | Dusker AI",
    description:
      "An unapproved draft destination reserved for the future Dusker AI privacy notice.",
    canonicalPath: "/privacy",
    robots: { index: false, follow: false },
    sitemapEligible: false,
  },
  "/terms": {
    title: "Terms draft | Dusker AI",
    description:
      "An unapproved draft destination reserved for the future Dusker AI terms of use.",
    canonicalPath: "/terms",
    robots: { index: false, follow: false },
    sitemapEligible: false,
  },
  "/cookies": {
    title: "Cookies draft | Dusker AI",
    description:
      "An unapproved draft destination reserved for the future Dusker AI cookie notice.",
    canonicalPath: "/cookies",
    robots: { index: false, follow: false },
    sitemapEligible: false,
  },
} as const satisfies Readonly<
  Record<`/${string}`, StaticRouteMetadataInput>
>);

export type StaticRoutePath = keyof typeof staticRouteMetadata;

export function createSiteMetadata(input: SiteMetadataInput): Metadata {
  const normalized = normalizeMetadata(input);
  const canonicalPath = normalized.canonicalPath;

  if (!canonicalPath) {
    throw new Error("Site metadata requires a canonical path");
  }

  return {
    title: {
      absolute: normalized.title,
    },
    description: normalized.description,
    alternates: {
      canonical: canonicalPath,
    },
    robots: normalized.robots,
    openGraph: {
      type: "website",
      url: canonicalPath,
      title: normalized.title,
      description: normalized.description,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      ...(normalized.image
        ? {
            images: [
              {
                url: normalized.image.path,
                alt: normalized.image.alt,
              },
            ],
          }
        : {}),
    },
  };
}

export function createStaticRouteMetadata(path: StaticRoutePath): Metadata {
  const metadata = staticRouteMetadata[path];

  return createSiteMetadata({
    title: metadata.title,
    description: metadata.description,
    canonicalPath: metadata.canonicalPath,
    robots: metadata.robots,
  });
}

export function createUnavailableMetadata(
  input: Omit<SiteMetadataInput, "robots">,
): Metadata {
  return createSiteMetadata({
    ...input,
    robots: {
      index: false,
      follow: false,
    },
  });
}

export function getIndexableStaticPaths(): readonly StaticRoutePath[] {
  return Object.freeze(
    (Object.entries(staticRouteMetadata) as ReadonlyArray<
      readonly [StaticRoutePath, StaticRouteMetadataInput]
    >).flatMap(([path, metadata]) =>
      metadata.sitemapEligible &&
      metadata.robots.index &&
      metadata.robots.follow
        ? [path]
        : [],
    ),
  );
}
