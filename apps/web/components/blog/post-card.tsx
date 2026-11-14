import Image from "next/image";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { formatPostDate, type BlogPost } from "@/lib/blog";

type PostCardProps = {
  post: BlogPost;
  readingTime?: number;
};

export function PostCard({ post, readingTime }: PostCardProps) {
  return (
    <article className="h-full">
      <Link
        href={post.url}
        className="group flex h-full flex-col overflow-hidden rounded-menu border border-border bg-surface-raised transition-colors duration-200 hover:border-primary-ink/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none"
      >
        {post.data.image ? (
          <div className="relative m-4 mb-0 aspect-[1.9/1] overflow-hidden rounded-control bg-primary-soft">
            <Image
              src={post.data.image}
              alt=""
              fill
              sizes="(min-width: 1480px) 450px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        ) : null}
        <div className="flex flex-1 flex-col p-6 pt-5">
          <p className="w-fit rounded-control bg-primary-soft px-3 py-1.5 font-mono text-xs text-primary-ink">
            {post.data.category}
          </p>
          <h2 className="mt-3 text-balance text-[22px] font-medium leading-[1.3] tracking-[-0.025em] transition-colors group-hover:text-primary-ink">
            {post.data.title}
          </h2>
          <p className="mb-6 mt-3 line-clamp-2 text-[15px] leading-6 text-muted-foreground">
            {post.data.description}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
            <time dateTime={post.data.publishedAt}>
              {formatPostDate(post.data.publishedAt)}
            </time>
            {readingTime ? <span>{readingTime} min read</span> : null}
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={16}
              className="ml-auto text-primary-ink"
              aria-hidden="true"
            />
          </div>
        </div>
      </Link>
    </article>
  );
}
