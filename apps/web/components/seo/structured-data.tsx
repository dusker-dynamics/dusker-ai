import { siteConfig } from "@/config/site";
import type { BlogPost } from "@/lib/blog";
import { getSocialImage } from "@/lib/seo";
import { getAbsoluteUrl } from "@/lib/site";

function StructuredData({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (character) => {
    return `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`;
  });

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

export function SiteStructuredData() {
  const url = getAbsoluteUrl("/");
  const organizationId = `${url}#organization`;

  return (
    <StructuredData
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": organizationId,
            name: siteConfig.name,
            url,
            description: siteConfig.description,
            email: siteConfig.contact.email,
            logo: {
              "@type": "ImageObject",
              url: getAbsoluteUrl("/icon.svg"),
              width: 416,
              height: 416,
            },
            sameAs: siteConfig.socialLinks.map((link) => link.href),
          },
          {
            "@type": "WebSite",
            "@id": `${url}#website`,
            name: siteConfig.name,
            url,
            description: siteConfig.description,
            publisher: { "@id": organizationId },
            inLanguage: "en",
          },
        ],
      }}
    />
  );
}

export function BreadcrumbStructuredData({
  items,
}: {
  items: { name: string; path: string }[];
}) {
  return (
    <StructuredData
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: getAbsoluteUrl(item.path),
        })),
      }}
    />
  );
}

export function BlogStructuredData({ post }: { post: BlogPost }) {
  const url = getAbsoluteUrl(post.url);
  const organizationAuthor =
    post.data.author === siteConfig.name ||
    post.data.author === `${siteConfig.name} Research`;

  return (
    <StructuredData
      data={{
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        headline: post.data.title,
        description: post.data.description,
        datePublished: post.data.publishedAt,
        dateModified: post.data.updatedAt ?? post.data.publishedAt,
        author: {
          "@type": organizationAuthor ? "Organization" : "Person",
          name: post.data.author,
        },
        publisher: { "@id": `${getAbsoluteUrl("/")}#organization` },
        image: getSocialImage(post.data.image, post.data.title).url,
        articleSection: post.data.category,
        keywords: post.data.tags,
        inLanguage: "en",
      }}
    />
  );
}
