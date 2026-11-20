import Image from "next/image";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { formatPostDate, type BlogPost } from "@/lib/blog";

type PostCardProps = {
  post: BlogPost;
};

export function PostCard({ post }: PostCardProps) {
  return (
    <article className="h-full">
      <Link
        href={post.url}
        className="group flex h-full flex-col overflow-hidden rounded-panel border border-border bg-background transition-colors duration-200 hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none"
      >
        {post.data.image ? (
          <div className="relative m-3 mb-0 aspect-[1.8/1] overflow-hidden rounded-control border border-border/50 bg-surface">
            <Image
              src={post.data.image}
              alt=""
              fill
              sizes="(min-width: 1320px) 390px, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 90vw"
              className="object-cover"
            />
          </div>
        ) : null}
        <div className="flex flex-1 flex-col p-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs leading-5 text-muted-foreground">
            <span className="text-foreground">{post.data.category}</span>
            <span aria-hidden="true">/</span>
            <time dateTime={post.data.publishedAt}>
              {formatPostDate(post.data.publishedAt)}
            </time>
          </div>
          <h3 className="mt-4 text-pretty text-[21px] font-medium leading-[1.3] tracking-[-0.025em] decoration-border-strong underline-offset-4 group-hover:underline">
            {post.data.title}
          </h3>
          <p className="mb-5 mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {post.data.description}
          </p>
          <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
            <span>{post.data.author}</span>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={16}
              className="shrink-0 text-primary-ink transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </div>
        </div>
      </Link>
    </article>
  );
}
