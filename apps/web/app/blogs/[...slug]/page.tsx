import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArticleTOC, MobileArticleTOC } from "@/components/blog/article-toc";
import {
  BlogStructuredData,
  BreadcrumbStructuredData,
} from "@/components/seo/structured-data";
import { createPageMetadata } from "@/lib/seo";
import { blog, formatPostDate, getPublishedPosts } from "@/lib/blog";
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

  if (!post || post.data.draft) notFound();

  return createPageMetadata({
    path: post.url,
    title: post.data.title,
    description: post.data.description,
    image: post.data.image,
    article: {
      author: post.data.author,
      publishedAt: post.data.publishedAt,
      updatedAt: post.data.updatedAt,
      category: post.data.category,
      tags: post.data.tags,
    },
  });
}

export default async function BlogPostPage({ params }: BlogPageProps) {
  const { slug } = await params;
  const post = blog.getPage(slug);

  if (!post || post.data.draft) {
    notFound();
  }

  const posts = getPublishedPosts();
  const index = posts.findIndex((item) => item.url === post.url);
  const newer = index > 0 ? posts[index - 1] : undefined;
  const older = index >= 0 ? posts[index + 1] : undefined;
  const MDX = post.data.body;

  return (
    <article className="bg-background text-foreground">
      <BlogStructuredData post={post} />
      <BreadcrumbStructuredData
        items={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blogs" },
          { name: post.data.title, path: post.url },
        ]}
      />
      <header className="mx-auto grid w-full max-w-[1480px] gap-8 px-5 pb-12 pt-10 sm:px-8 sm:pb-14 sm:pt-14 lg:grid-cols-2 lg:items-center lg:gap-12 lg:px-10">
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
            <Link
              href="/blogs"
              className="inline-flex min-h-11 items-center rounded-control pr-2 transition-colors hover:text-primary-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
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

          <h1 className="mt-5 max-w-[22ch] text-balance text-[44px] font-medium leading-[1.1] tracking-[-0.04em] sm:text-[52px]">
            {post.data.title}
          </h1>

          <div className="mt-7 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-control bg-surface font-mono text-sm text-foreground"
            >
              D
            </span>
            <div className="text-sm leading-6 text-muted-foreground">
              <p className="font-medium text-foreground">{post.data.author}</p>
              <p>
                <time dateTime={post.data.publishedAt}>
                  {formatPostDate(post.data.publishedAt)}
                </time>
              </p>
            </div>
          </div>
        </div>

        {post.data.image ? (
          <div className="relative aspect-[16/9] overflow-hidden rounded-control border border-border bg-surface">
            <Image
              src={post.data.image}
              alt={`Illustration for ${post.data.title}`}
              fill
              preload
              fetchPriority="high"
              sizes="(min-width: 1480px) 680px, (min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        ) : null}
      </header>

      <div className="mx-auto grid w-full max-w-[1480px] min-w-0 gap-10 px-5 pb-16 sm:px-8 sm:pb-20 lg:grid-cols-[minmax(0,720px)_224px] lg:justify-center lg:gap-12 lg:px-10 xl:gap-20">
        <div className="mx-auto w-full min-w-0 max-w-[720px] lg:col-start-1 lg:row-start-1">
          <p className="mb-8 text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            {post.data.description}
          </p>

          <div className="mb-8 lg:hidden">
            <MobileArticleTOC items={post.data.toc} />
          </div>

          <div className="prose max-w-none text-base leading-[1.8] prose-headings:font-medium prose-headings:tracking-[-0.025em] prose-headings:text-foreground prose-h2:text-[30px] prose-h2:leading-tight prose-h3:text-[22px] prose-h3:leading-snug prose-p:text-foreground prose-a:text-primary-ink prose-strong:text-foreground prose-li:text-foreground prose-hr:border-border">
            <MDX components={getMDXComponents()} />
          </div>

          <nav
            aria-label="Adjacent articles"
            className="mt-12 grid gap-6 border-t border-border pt-6 sm:grid-cols-2"
          >
            {newer ? (
              <Link
                href={newer.url}
                className="group block rounded-control py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <span className="font-mono text-xs text-muted-foreground">
                  Newer article
                </span>
                <span className="mt-2 block text-base font-medium leading-snug transition-colors group-hover:text-primary-ink">
                  {newer.data.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {older ? (
              <Link
                href={older.url}
                className="group block rounded-control py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:text-right"
              >
                <span className="font-mono text-xs text-muted-foreground">
                  Older article
                </span>
                <span className="mt-2 block text-base font-medium leading-snug transition-colors group-hover:text-primary-ink">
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
