"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { formatRelativeTime } from "@repo/experts-shared/format";
import { Badge } from "@/components/ui/primitives";
import { markAllReadAction } from "@/app/(user)/notifications/actions";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/shadcn/popover";
import { useServerAction } from "@/lib/hooks/use-server-action";

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  link: string;
  read_at: string | null;
  created_at: string;
};

export function NotificationBell({
  items,
  unreadCount,
}: {
  items: NotificationItem[];
  unreadCount: number;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { pending, run } = useServerAction();
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
        aria-expanded={open}
        className="relative flex size-11 items-center justify-center rounded-control text-muted-foreground hover:bg-surface-hover hover:text-foreground"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
        {unreadCount > 0 ? (
          <span className="absolute right-2 top-2 size-2 rounded-full bg-destructive" />
        ) : null}
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-96 max-w-[calc(100vw-2rem)] gap-0 overflow-hidden rounded-menu border border-border bg-popover p-0 shadow-menu"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-sm font-medium">Notifications</p>
          {unreadCount > 0 ? (
            <button
              type="button"
              disabled={pending}
              className="min-h-11 text-sm text-muted-foreground hover:text-foreground disabled:opacity-50"
              onClick={async () => {
                const result = await run(async () => {
                  await markAllReadAction();
                  return { ok: true };
                });
                if (result?.ok) router.refresh();
              }}
            >
              {pending ? "Updating…" : "Mark all read"}
            </button>
          ) : null}
        </div>
        <div className="max-h-[min(24rem,60dvh)] overflow-y-auto">
          {items.length === 0 ? (
            <p className="px-4 py-10 text-center text-[13px] text-muted-foreground">
              You don't have any notifications.
            </p>
          ) : (
            items.map((item) => (
              <NotificationRow
                key={item.id}
                item={item}
                onOpen={() => setOpen(false)}
              />
            ))
          )}
        </div>
        <Link
          href="/notifications"
          className="block border-t border-border px-4 py-4 text-center text-sm text-muted-foreground hover:bg-surface-hover hover:text-foreground"
        >
          View all
        </Link>
      </PopoverContent>
    </Popover>
  );
}

function NotificationRow({
  item,
  onOpen,
}: {
  item: NotificationItem;
  onOpen: () => void;
}) {
  const content = (
    <div className="flex flex-col gap-1 px-4 py-3 hover:bg-surface-hover">
      <div className="flex items-start justify-between gap-2">
        <p
          className={`text-sm ${item.read_at ? "text-muted-foreground" : "font-medium text-foreground"}`}
        >
          {item.title}
        </p>
        {!item.read_at ? <Badge tone="info">New</Badge> : null}
      </div>
      {item.body ? (
        <p className="line-clamp-2 text-[13px] text-muted-foreground">
          {item.body}
        </p>
      ) : null}
      <p className="text-xs text-subtle-foreground">
        {formatRelativeTime(item.created_at)}
      </p>
    </div>
  );

  if (!item.link) return <div onClick={onOpen}>{content}</div>;
  return (
    <Link href={item.link} onClick={onOpen}>
      {content}
    </Link>
  );
}
