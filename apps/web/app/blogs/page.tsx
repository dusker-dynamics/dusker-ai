import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PostCard } from "@/components/blog/post-card";
import { getPublishedPosts, getReadingTime } from "@/lib/blog";

export const metadata: Metadata = {
  title: "AI Research & Engineering Blog",
  description:
    "Research notes, benchmarks, and practical guides for building dependable AI systems.",
};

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
    <div className="bg-white text-[#242124]">
      <div className="mx-auto w-full max-w-[1480px] px-5 pb-24 pt-20 sm:px-8 sm:pb-32 sm:pt-28 lg:px-10">
        <header className="max-w-4xl">
          <h1 className="text-balance text-5xl font-medium tracking-[-0.055em] sm:text-6xl lg:text-[5rem] lg:leading-none">
            The Dusker AI blog
          </h1>
          <p className="mt-7 max-w-2xl text-base leading-7 text-[#5f5a5d] sm:text-lg">
            Research, benchmarks, and practical guides for building AI systems
            you can understand, evaluate, and trust.
          </p>
        </header>

        {featured ? (
          <section className="mt-16 sm:mt-20" aria-labelledby="featured-title">
            <article className="group relative grid overflow-hidden rounded-lg border border-[#dedede] bg-white lg:grid-cols-[1.08fr_0.92fr]">
              <div className="relative min-h-56 overflow-hidden border-b border-[#e5e5e5] bg-[#f8f8f6] sm:min-h-72 lg:min-h-[315px] lg:border-b-0 lg:border-r">
                {featured.post.data.image ? (
                  <Image
                    src={featured.post.data.image}
                    alt=""
                    fill
                    priority
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="flex flex-col justify-center p-7 sm:p-9 lg:p-10">
                <div className="flex flex-wrap items-center gap-3 text-sm text-[#686466]">
                  <span className="rounded-full border border-[#dedede] px-3 py-1 text-xs font-medium text-[#242124]">
                    {featured.post.data.category}
                  </span>
                  <span>{featured.readingTime} min read</span>
                </div>
                <h2
                  id="featured-title"
                  className="mt-5 text-balance text-3xl font-medium leading-[1.12] tracking-[-0.035em] sm:text-4xl lg:text-[2.35rem]"
                >
                  <Link
                    href={featured.post.url}
                    className="after:absolute after:inset-0"
                  >
                    {featured.post.data.title}
                  </Link>
                </h2>
                <p className="mt-5 max-w-xl text-base leading-7 text-[#686466]">
                  {featured.post.data.description}
                </p>
                <span className="relative mt-7 inline-flex w-fit items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.08em] after:absolute after:bottom-[-5px] after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 group-hover:after:scale-x-100 motion-reduce:after:transition-none">
                  Read more <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
                </span>
              </div>
            </article>
          </section>
        ) : null}

        <nav
          aria-label="Blog categories"
          className="mt-14 overflow-x-auto border-b border-[#ececec] sm:mt-20"
        >
          <ul className="flex min-w-max gap-8 sm:gap-10">
            {categories.map((category, index) => (
              <li key={category}>
                <Link
                  href={
                    index === 0
                      ? "/blogs#latest-articles"
                      : `/blogs?category=${encodeURIComponent(category)}#latest-articles`
                  }
                  className={`block border-b-2 px-0.5 pb-4 text-sm transition-colors ${
                    activeCategory === category
                      ? "border-[#242124] font-medium text-[#242124]"
                      : "border-transparent text-[#686466] hover:text-[#242124]"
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

        <section id="latest-articles" className="scroll-mt-28 pt-10">
          <h2 className="sr-only">Latest articles</h2>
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
            <p className="rounded-lg border border-dashed border-[#d8d8d8] px-6 py-12 text-center text-[#686466]">
              More {activeCategory.toLowerCase()} articles are on the way.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
