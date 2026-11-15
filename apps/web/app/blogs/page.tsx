import { createPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PostCard } from "@/components/blog/post-card";
import { getPublishedPosts, getReadingTime } from "@/lib/blog";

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
  searchParams: Promise<{ category?: string }>;
};

export default async function BlogsPage({ searchParams }: BlogsPageProps) {
  const { category } = await searchParams;
  const activeCategory: (typeof categories)[number] = categories.includes(
    category as (typeof categories)[number],
  )
    ? (category as (typeof categories)[number])
    : "View all";
  const posts = getPublishedPosts();
  const postsWithReadingTime = await Promise.all(
    posts.map(async (post) => ({
      post,
      readingTime: await getReadingTime(post),
    })),
  );
  const featured =
    postsWithReadingTime.find(({ post }) =>
      post.data.tags.includes("benchmarks"),
    ) ?? postsWithReadingTime[0];
  const articles = postsWithReadingTime.filter(({ post }) => {
    const isNotFeatured = post.url !== featured?.post.url;
    const isInCategory =
      activeCategory === "View all" || post.data.category === activeCategory;

    return isNotFeatured && isInCategory;
  });

  return (
    <div className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1480px] px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:px-10">
        <header className="max-w-3xl">
          <h1 className="text-balance text-[40px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">
            The Dusker AI blog
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
            Research, benchmarks, and practical guides for building dependable AI
            systems.
          </p>
        </header>

        {featured ? (
          <section className="mt-10 sm:mt-12" aria-labelledby="featured-title">
            <article>
              <Link
                href={featured.post.url}
                className="group grid overflow-hidden rounded-menu border border-border bg-surface-raised text-foreground transition-colors hover:border-primary-ink/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:grid-cols-[0.9fr_1.1fr]"
              >
                <div className="relative aspect-[1.9/1] overflow-hidden bg-surface md:aspect-auto md:min-h-72">
                  {featured.post.data.image ? (
                    <Image
                      src={featured.post.data.image}
                      alt=""
                      fill
                      priority
                      sizes="(min-width: 1480px) 630px, (min-width: 768px) 45vw, 100vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-muted-foreground">
                    <span className="rounded-control bg-primary-soft px-2.5 py-1 text-primary-ink">Featured</span>
                    <span>{featured.post.data.category}</span>
                    <span>{featured.readingTime} min read</span>
                  </div>
                  <h2
                    id="featured-title"
                    className="mt-4 max-w-xl text-balance text-[26px] font-medium leading-tight tracking-[-0.025em] text-foreground transition-colors group-hover:text-primary-ink sm:text-[30px]"
                  >
                    {featured.post.data.title}
                  </h2>
                  <p className="mt-3 line-clamp-2 max-w-xl text-[15px] leading-6 text-muted-foreground">
                    {featured.post.data.description}
                  </p>
                  <span className="mt-6 inline-flex min-h-11 w-fit items-center gap-3 rounded-control bg-primary-soft px-4 font-mono text-xs text-primary-ink">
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

        <nav
          aria-label="Blog categories"
          className="mt-10 border-b border-border pb-3 sm:mt-12"
        >
          <ul className="flex flex-wrap gap-2">
            {categories.map((category, index) => (
              <li key={category}>
                <Link
                  href={
                    index === 0
                      ? "/blogs#latest-articles"
                      : `/blogs?category=${encodeURIComponent(category)}#latest-articles`
                  }
                  className={`inline-flex min-h-11 items-center rounded-control border px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    activeCategory === category
                      ? "border-foreground bg-foreground font-medium text-background"
                      : "border-border bg-surface-raised text-muted-foreground hover:border-primary-ink/35 hover:bg-primary-soft hover:text-primary-ink"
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

        <section id="latest-articles" className="scroll-mt-28 pt-8">
          <h2 className="mb-6 text-2xl font-medium tracking-[-0.025em]">Latest articles</h2>
          {articles.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.map(({ post, readingTime }) => (
                <PostCard
                  key={post.url}
                  post={post}
                  readingTime={readingTime}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-menu border border-dashed border-border-strong bg-primary-soft px-6 py-12 text-center text-muted-foreground">
              More {activeCategory.toLowerCase()} articles are on the way.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
