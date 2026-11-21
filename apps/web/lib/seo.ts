import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getAbsoluteUrl } from "@/lib/site";

type PageMetadataOptions = {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  article?: {
    author: string;
    publishedAt: string;
    updatedAt?: string;
    category: string;
    tags: string[];
  };
};

const xProfile = siteConfig.socialLinks.find((link) => link.id === "x");
const twitterSite = xProfile
  ? `@${new URL(xProfile.href).pathname.split("/").filter(Boolean)[0]}`
  : undefined;

export function getSocialImage(image?: string, alt: string = siteConfig.name) {
  const imageUrl = image ? new URL(getAbsoluteUrl(image)) : undefined;

  // Social crawlers do not support SVG or newer formats such as AVIF.
  if (imageUrl && /\.(?:jpe?g|png|gif|webp)$/i.test(imageUrl.pathname)) {
    return { url: imageUrl.href, alt };
  }

  return {
    url: getAbsoluteUrl("/og-image.png?v=20261121-benchmarks"),
    width: 1200,
    height: 630,
    alt,
  };
}

export function createPageMetadata({
  title = siteConfig.title,
  description = siteConfig.description,
  path,
  image,
  article,
}: PageMetadataOptions = {}): Metadata {
  const pageTitle = title === siteConfig.name ? title : `${title} · ${siteConfig.name}`;
  const url = path === undefined ? undefined : getAbsoluteUrl(path);
  const socialImage = getSocialImage(image, title);

  return {
    title: { absolute: pageTitle },
    description,
    ...(url ? { alternates: { canonical: url } } : {}),
    ...(article ? { authors: [{ name: article.author }] } : {}),
    openGraph: {
      title: pageTitle,
      description,
      url,
      siteName: siteConfig.name,
      locale: "en_US",
      images: [socialImage],
      ...(article
        ? {
            type: "article",
            publishedTime: article.publishedAt,
            modifiedTime: article.updatedAt,
            authors: [article.author],
            section: article.category,
            tags: article.tags,
          }
        : { type: "website" }),
    },
    twitter: {
      card: "summary_large_image",
      site: twitterSite,
      title: pageTitle,
      description,
      images: [socialImage],
    },
  };
}
