import Link from "next/link";
import { redirect } from "next/navigation";
import { formatRelativeTime } from "@repo/experts-shared/format";
import { getCurrentProfile } from "@/services/auth.service";
import { listNotificationsPage, countUnread } from "@/services/notifications.service";
import { Badge } from "@/components/ui/primitives";
import { SubmitButton } from "@/components/ui/submit-button";
import { markAllReadAction, markReadAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const params = await searchParams;
  const page = Number.isFinite(Number(params.page)) ? Math.min(100000, Math.max(1, Math.trunc(Number(params.page)))) : 1;
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/notifications");

  const [{ items: notifications, total }, unread] = await Promise.all([listNotificationsPage(page), countUnread()]);

  return (
    <div className="page-container max-w-3xl">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-heading">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            {unread > 0 ? `${unread} unread` : "You're all caught up."}
          </p>
        </div>
        {unread > 0 ? (
          <form action={markAllReadAction}>
            <SubmitButton>
              Mark all read
            </SubmitButton>
          </form>
        ) : null}
      </header>

      {notifications.length === 0 ? (
        <p className="rounded-panel border border-border bg-surface-raised px-4 py-8 text-center text-sm text-muted-foreground">
          Nothing here yet — apply to your first project and updates land here.
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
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
                    <SubmitButton>
                      Mark read
                    </SubmitButton>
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
      <nav aria-label="Notifications pages" className="flex flex-wrap items-center gap-4 text-sm">
        {page > 1 ? <Link className="inline-flex min-h-11 items-center underline" href={`?page=${page - 1}`}>Previous notifications</Link> : null}
        <span className="text-muted-foreground">Page {page} · {total} total</span>
        {page * 25 < total ? <Link className="inline-flex min-h-11 items-center underline" href={`?page=${page + 1}`}>Next notifications</Link> : null}
      </nav>
    </div>
  );
}
