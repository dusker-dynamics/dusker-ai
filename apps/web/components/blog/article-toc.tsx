"use client";

import type { TOCItemType } from "fumadocs-core/toc";
import { InlineTOC } from "fumadocs-ui/components/inline-toc";
import { TOCProvider, TOCScrollArea } from "fumadocs-ui/components/toc";
import { TOCItem, TOCItems } from "fumadocs-ui/components/toc/default";

export function MobileArticleTOC({ items }: { items: TOCItemType[] }) {
  if (items.length === 0) return null;

  return (
    <div className="border-y border-border py-1 text-sm text-muted-foreground [&_button]:min-h-11 [&_button]:text-sm [&_summary]:min-h-11">
      <InlineTOC items={items}>On this page</InlineTOC>
    </div>
  );
}

export function ArticleTOC({ items }: { items: TOCItemType[] }) {
  if (items.length === 0) return null;

  return (
    <TOCProvider toc={items}>
      <div className="overflow-hidden border-l border-border pl-5">
        <p className="mb-4 font-mono text-xs text-muted-foreground">
          On this page
        </p>
        <TOCScrollArea className="max-h-[calc(100svh-11rem)] pe-3 text-sm text-muted-foreground [&_a]:min-h-11 [&_a]:py-2 [&_a]:text-sm [&_a]:transition-colors [&_a]:hover:text-primary-ink [&_a]:focus-visible:outline-2 [&_a]:focus-visible:-outline-offset-2 [&_a]:focus-visible:outline-ring">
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
