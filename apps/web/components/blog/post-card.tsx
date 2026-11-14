import Image from "next/image";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { BlogPost } from "@/lib/blog";

type PostCardProps = {
  post: BlogPost;
  readingTime?: number;
};

export function PostCard({ post, readingTime }: PostCardProps) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-[#e2e2e2] bg-white">
      {post.data.image ? (
        <div className="relative aspect-[1.9/1] overflow-hidden border-b border-[#e8e8e8] bg-[#f8f8f6]">
          <Image
            src={post.data.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="mb-5 flex items-center gap-3 text-sm text-[#686466]">
          <span className="rounded-full border border-[#dedede] px-3 py-1 text-xs font-medium text-[#242124]">
            {post.data.category}
          </span>
          {readingTime ? <span>{readingTime} min read</span> : null}
        </div>
        <h2 className="text-balance text-2xl font-medium leading-[1.2] tracking-[-0.025em] text-[#242124]">
          <Link href={post.url} className="after:absolute after:inset-0">
            {post.data.title}
          </Link>
        </h2>
        <p className="mt-4 flex-1 text-[15px] leading-6 text-[#686466]">
          {post.data.description}
        </p>
        <span className="relative mt-7 inline-flex w-fit items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-[#242124] after:absolute after:bottom-[-5px] after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 group-hover:after:scale-x-100 motion-reduce:after:transition-none">
          Read more
          <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
        </span>
      </div>
    </article>
  );
}
