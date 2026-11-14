"use client";

import type { TOCItemType } from "fumadocs-core/toc";
import { InlineTOC } from "fumadocs-ui/components/inline-toc";
import { TOCProvider, TOCScrollArea } from "fumadocs-ui/components/toc";
import { TOCItem, TOCItems } from "fumadocs-ui/components/toc/default";

export function MobileArticleTOC({ items }: { items: TOCItemType[] }) {
  if (items.length === 0) return null;

  return (
    <div className="border-y border-[#e5e5e5] py-2">
      <InlineTOC items={items}>On this page</InlineTOC>
    </div>
  );
}

export function ArticleTOC({ items }: { items: TOCItemType[] }) {
  if (items.length === 0) return null;

  return (
    <TOCProvider toc={items}>
      <div className="overflow-hidden">
        <p className="mb-5 text-2xl font-medium tracking-[-0.025em] text-[#4f4a4d]">
          Table of contents
        </p>
        <TOCScrollArea className="max-h-[calc(100svh-11rem)] pe-3">
          <TOCItems>
            {items.map((item) => (
              <TOCItem key={item.url} item={item} />
            ))}
          </TOCItems>
        </TOCScrollArea>
      </div>
    </TOCProvider>
  );
}
