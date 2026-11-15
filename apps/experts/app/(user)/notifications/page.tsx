import Link from "next/link";
import { redirect } from "next/navigation";
import { formatRelativeTime } from "@repo/experts-shared/format";
import { getCurrentProfile } from "@/services/auth.service";
import { listNotifications } from "@/services/notifications.service";
import { Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { markAllReadAction, markReadAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/notifications");

  const notifications = await listNotifications(50);
  const unread = notifications.filter((item) => !item.read_at);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 py-8 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium tracking-[-0.02em]">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            {unread.length > 0 ? `${unread.length} unread` : "You're all caught up."}
          </p>
        </div>
        {unread.length > 0 ? (
          <form action={markAllReadAction}>
            <Button type="submit" variant="secondary" size="sm">
              Mark all read
            </Button>
          </form>
        ) : null}
      </header>

      {notifications.length === 0 ? (
        <p className="rounded-panel border border-border bg-surface-raised px-4 py-8 text-center text-sm text-muted-foreground">
          Nothing here yet — apply to your first project and updates land here.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {notifications.map((item) => (
            <li
              key={item.id}
              className={
                item.read_at
                  ? "flex flex-col gap-1 rounded-panel border border-border bg-surface px-4 py-3"
                  : "flex flex-col gap-1 rounded-panel border border-border-strong bg-surface-raised px-4 py-3"
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium">
                  {item.link ? (
                    <Link href={item.link} className="underline-offset-2 hover:underline">
                      {item.title}
                    </Link>
                  ) : (
                    item.title
                  )}
                </p>
                {!item.read_at ? (
                  <form action={markReadAction.bind(null, item.id)}>
                    <button
                      type="submit"
                      className="text-xs text-muted-foreground underline-offset-2 hover:underline"
                    >
                      Mark read
                    </button>
                  </form>
                ) : (
                  <Badge tone="neutral">read</Badge>
                )}
              </div>
              {item.body ? (
                <p className="text-[13px] text-muted-foreground">{item.body}</p>
              ) : null}
              <p className="text-xs text-subtle-foreground">
                {formatRelativeTime(item.created_at)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
