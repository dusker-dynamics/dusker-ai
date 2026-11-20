import { createPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PostCard } from "@/components/blog/post-card";
import { formatPostDate, getPublishedPosts } from "@/lib/blog";

export const metadata = createPageMetadata({
  path: "/blogs",
  title: "AI Research & Engineering Blog",
  description:
    "Research notes, benchmarks, and practical guides for building dependable AI systems.",
});

const categories = [
  "View all",
  "AI research",
  "Benchmarks",
  "Reasoning",
  "Engineering",
  "Guides",
] as const;

type BlogsPageProps = {
  searchParams: Promise<{ category?: string; q?: string }>;
};

export default async function BlogsPage({ searchParams }: BlogsPageProps) {
  const { category, q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  const activeCategory: (typeof categories)[number] = categories.includes(
    category as (typeof categories)[number],
  )
    ? (category as (typeof categories)[number])
    : "View all";
  const posts = getPublishedPosts();
  const featured = posts.find((post) => post.data.featured) ?? posts[0];
  const showFeatured = activeCategory === "View all" && !query && !!featured;
  const articles = posts.filter((post) => {
    const isNotFeatured = !showFeatured || post.url !== featured?.url;
    const isInCategory =
      activeCategory === "View all" || post.data.category === activeCategory;

    const matchesQuery =
      !query ||
      [
        post.data.title,
        post.data.description,
        post.data.category,
        ...post.data.tags,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase());
    return isNotFeatured && isInCategory && matchesQuery;
  });

  return (
    <div className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-20 lg:px-10">
        <header className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
          <div>
            <p className="font-mono text-xs text-muted-foreground">
              The Dusker AI journal
            </p>
            <h1 className="mt-4 text-balance text-[42px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">
              Ideas, tested in practice.
            </h1>
          </div>
          <p className="max-w-lg text-base leading-7 text-muted-foreground">
            Research, benchmarks, and practical guides for building dependable
            AI systems.
          </p>
        </header>

        {showFeatured && featured ? (
          <section className="mt-10 sm:mt-12" aria-labelledby="featured-title">
            <article>
              <Link
                href={featured.url}
                className="group grid overflow-hidden rounded-panel border border-border bg-background text-foreground transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:grid-cols-2"
              >
                <div className="relative m-3 aspect-[1.7/1] overflow-hidden rounded-control border border-border/50 bg-surface md:col-start-2 md:row-start-1 md:aspect-auto md:min-h-80">
                  {featured.data.image ? (
                    <Image
                      src={featured.data.image}
                      alt=""
                      fill
                      priority
                      sizes="(min-width: 1320px) 600px, (min-width: 768px) 45vw, 90vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10 md:col-start-1 md:row-start-1">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-muted-foreground">
                    <span className="text-foreground">Editor’s pick</span>
                    <span>{featured.data.category}</span>
                  </div>
                  <h2
                    id="featured-title"
                    className="mt-5 max-w-xl text-pretty text-[26px] font-medium leading-tight tracking-[-0.025em] text-foreground decoration-border-strong underline-offset-4 group-hover:underline sm:text-[32px]"
                  >
                    {featured.data.title}
                  </h2>
                  <p className="mt-3 line-clamp-2 max-w-xl text-[15px] leading-6 text-muted-foreground">
                    {featured.data.description}
                  </p>
                  <p className="mt-4 font-mono text-xs leading-5 text-muted-foreground">
                    <time dateTime={featured.data.publishedAt}>
                      {formatPostDate(featured.data.publishedAt)}
                    </time>
                    <span aria-hidden="true"> · </span>
                    {featured.data.author}
                  </p>
                  <span className="mt-6 inline-flex min-h-8 w-fit items-center gap-3 rounded-control border border-border-strong px-3 font-mono text-xs text-primary-ink transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    Read article
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      size={15}
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            </article>
          </section>
        ) : null}

        <div className="mt-12 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 sm:mt-16">
          <nav aria-label="Blog categories" className="min-w-0">
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {categories.map((category, index) => (
                <li key={category}>
                  <Link
                    href={(() => {
                      const params = new URLSearchParams();
                      if (index !== 0) params.set("category", category);
                      if (query) params.set("q", query);
                      return `/blogs${params.size ? `?${params}` : ""}#latest-articles`;
                    })()}
                    className={`inline-flex min-h-11 items-center border-b-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                      activeCategory === category
                        ? "border-foreground font-medium text-foreground"
                        : "border-transparent text-muted-foreground hover:border-border-strong hover:text-foreground"
                    }`}
                    aria-current={
                      activeCategory === category ? "page" : undefined
                    }
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <form
            action="/blogs#latest-articles"
            method="get"
            className="w-full sm:w-auto"
          >
            {activeCategory !== "View all" && (
              <input type="hidden" name="category" value={activeCategory} />
            )}
            <label htmlFor="blog-search" className="sr-only">
              Search articles
            </label>
            <div className="flex rounded-control border border-border-strong bg-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
              <input
                id="blog-search"
                name="q"
                type="search"
                defaultValue={query}
                key={`${activeCategory}-${query}`}
                placeholder="Search articles…"
                className="min-h-11 w-full min-w-0 rounded-control bg-transparent px-3 text-sm outline-none sm:w-44"
              />
              <button
                type="submit"
                className="min-h-11 shrink-0 rounded-control px-3 font-mono text-xs hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        <section
          id="latest-articles"
          className="mt-5 scroll-mt-28 border-t border-border pt-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-medium tracking-[-0.025em]">
              {query
                ? `Results for “${query}”`
                : activeCategory === "View all"
                  ? "Latest articles"
                  : activeCategory}
            </h2>
            <p className="font-mono text-xs text-muted-foreground">
              {articles.length} {articles.length === 1 ? "article" : "articles"}
            </p>
          </div>
          {articles.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((post) => (
                <PostCard key={post.url} post={post} />
              ))}
            </div>
          ) : (
            <div className="rounded-panel border border-dashed border-border-strong bg-background px-6 py-12 text-center">
              <p className="text-muted-foreground">
                {query
                  ? "No articles match this search. Try a broader topic or another category."
                  : `More ${activeCategory.toLowerCase()} articles are on the way.`}
              </p>
              <Link
                href="/blogs#latest-articles"
                className="mt-4 inline-flex min-h-11 items-center rounded-control font-mono text-xs underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                View all articles
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
