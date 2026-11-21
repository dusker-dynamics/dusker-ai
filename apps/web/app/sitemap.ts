import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/lib/blog";
import { careerPositions } from "@/lib/careers";
import { getAbsoluteUrl } from "@/lib/site";

const staticRoutes = [
  { path: "/", changeFrequency: "monthly", priority: 1 },
  { path: "/solutions", changeFrequency: "monthly", priority: 0.8 },
  { path: "/datasets", changeFrequency: "monthly", priority: 0.7 },
  { path: "/research", changeFrequency: "weekly", priority: 0.8 },
  { path: "/benchmarks", changeFrequency: "monthly", priority: 0.8 },
  { path: "/research/methodology", changeFrequency: "monthly", priority: 0.6 },
  { path: "/blogs", changeFrequency: "weekly", priority: 0.9 },
  { path: "/experts", changeFrequency: "monthly", priority: 0.7 },
  { path: "/company/about", changeFrequency: "yearly", priority: 0.6 },
  { path: "/company/careers", changeFrequency: "weekly", priority: 0.6 },
  { path: "/company/contact", changeFrequency: "yearly", priority: 0.5 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms-of-service", changeFrequency: "yearly", priority: 0.3 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: getAbsoluteUrl(route.path),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const articles: MetadataRoute.Sitemap = getPublishedPosts().map((post) => ({
    url: getAbsoluteUrl(post.url),
    lastModified: new Date(
      `${post.data.updatedAt ?? post.data.publishedAt}T00:00:00Z`,
    ),
    changeFrequency: "monthly",
    priority: 0.7,
    images: post.data.image ? [getAbsoluteUrl(post.data.image)] : undefined,
  }));

  const careers: MetadataRoute.Sitemap = careerPositions.map((position) => ({
    url: getAbsoluteUrl(`/company/careers/${position.slug}`),
    lastModified: new Date(`${position.postedAt}T00:00:00Z`),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...pages, ...articles, ...careers];
}
