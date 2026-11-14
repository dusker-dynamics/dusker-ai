import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArticleTOC, MobileArticleTOC } from "@/components/blog/article-toc";
import {
  blog,
  formatPostDate,
  getPublishedPosts,
  getReadingTime,
} from "@/lib/blog";
import { getMDXComponents } from "@/mdx-components";

type BlogPageProps = {
  params: Promise<{ slug: string[] }>;
};

export function generateStaticParams() {
  return getPublishedPosts().map((post) => ({ slug: post.slugs }));
}

export async function generateMetadata({
  params,
}: BlogPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = blog.getPage(slug);

  if (!post) return {};

  return {
    title: post.data.title,
    description: post.data.description,
    authors: [{ name: post.data.author }],
    openGraph: {
      type: "article",
      title: post.data.title,
      description: post.data.description,
      publishedTime: post.data.publishedAt,
      modifiedTime: post.data.updatedAt,
      tags: post.data.tags,
      images: post.data.image ? [post.data.image] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPageProps) {
  const { slug } = await params;
  const post = blog.getPage(slug);

  if (!post || (process.env.NODE_ENV === "production" && post.data.draft)) {
    notFound();
  }

  const posts = getPublishedPosts();
  const index = posts.findIndex((item) => item.url === post.url);
  const newer = index > 0 ? posts[index - 1] : undefined;
  const older = index >= 0 ? posts[index + 1] : undefined;
  const readingTime = await getReadingTime(post);
  const MDX = post.data.body;

  return (
    <article className="bg-white text-[#242124]">
      <header className="mx-auto grid w-full max-w-[1480px] gap-12 px-5 pb-16 pt-16 sm:px-8 sm:pb-20 sm:pt-24 lg:grid-cols-[0.82fr_1.18fr] lg:items-stretch lg:gap-16 lg:px-10 xl:gap-24">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-[#625d60]">
            <Link href="/blogs" className="font-medium hover:text-[#242124]">
              Blog
            </Link>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={13}
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <span>{post.data.category}</span>
          </div>

          <h1 className="mt-10 text-balance text-5xl font-medium leading-[1.04] tracking-[-0.05em] sm:text-6xl lg:text-[4.25rem]">
            {post.data.title}
          </h1>

          <div className="mt-12 flex items-center gap-4 lg:mt-auto lg:pt-12">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-[#242124] font-mono text-sm font-semibold text-white">
              D
            </span>
            <div className="text-sm leading-6 text-[#625d60]">
              <p className="font-semibold text-[#4f4a4d]">{post.data.author}</p>
              <p>
                <time dateTime={post.data.publishedAt}>
                  {formatPostDate(post.data.publishedAt)}
                </time>
                <span aria-hidden="true"> · </span>
                {readingTime} min read
              </p>
            </div>
          </div>
        </div>

        {post.data.image ? (
          <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-[#e1e1dd] bg-[#f7f7f4] lg:self-center">
            <Image
              src={post.data.image}
              alt={`Illustration for ${post.data.title}`}
              fill
              priority
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-cover"
            />
          </div>
        ) : null}
      </header>

      <div className="mx-auto grid w-full max-w-[1480px] min-w-0 gap-12 px-5 pb-24 sm:px-8 sm:pb-32 lg:grid-cols-[minmax(0,52rem)_18rem] lg:justify-between lg:gap-16 lg:px-10">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <p className="mb-10 text-pretty text-2xl font-medium leading-[1.45] tracking-[-0.02em] text-[#373235] sm:text-3xl">
            {post.data.description}
          </p>

          <div className="mb-10 lg:hidden">
            <MobileArticleTOC items={post.data.toc} />
          </div>

          <div className="prose max-w-none prose-headings:tracking-[-0.025em] prose-p:text-[#514c4f] prose-li:text-[#514c4f]">
            <MDX components={getMDXComponents()} />
          </div>

          <nav
            aria-label="Adjacent articles"
            className="mt-20 grid gap-8 border-t border-[#dedede] pt-8 sm:grid-cols-2"
          >
            {newer ? (
              <Link href={newer.url} className="group block">
                <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#746f71]">
                  Newer article
                </span>
                <span className="mt-3 block text-lg font-medium leading-snug underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-current">
                  {newer.data.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {older ? (
              <Link href={older.url} className="group block sm:text-right">
                <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#746f71]">
                  Older article
                </span>
                <span className="mt-3 block text-lg font-medium leading-snug underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-current">
                  {older.data.title}
                </span>
              </Link>
            ) : null}
          </nav>
        </div>

        <aside className="hidden lg:sticky lg:top-28 lg:col-start-2 lg:row-start-1 lg:block lg:max-h-[calc(100svh-8rem)] lg:self-start">
          <ArticleTOC items={post.data.toc} />
        </aside>
      </div>
    </article>
  );
}
