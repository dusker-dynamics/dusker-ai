import Link from "next/link";
import { redirect } from "next/navigation";
import { formatRelativeTime } from "@repo/experts-shared/format";
import { getCurrentProfile } from "@/services/auth.service";
import { listNotificationsPage, countUnread } from "@/services/notifications.service";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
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
        <EmptyState
          title={total ? "No notifications on this page" : "No notifications yet"}
          description={total ? "Return to the first page for your latest updates." : "Updates about your applications will appear here."}
          action={<Link href={total ? "/notifications" : "/explore"} className={buttonClass("secondary")}>
            {total ? "Latest notifications" : "Explore opportunities"}
          </Link>}
        />
      ) : (
        <Card>
        <ul className="divide-y divide-border">
          {notifications.map((item) => (
            <li
              key={item.id}
              className="flex min-w-0 flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:p-5"
            >
              <div className="flex min-w-0 flex-col gap-2 wrap-anywhere">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={item.read_at ? "neutral" : "info"}>{item.read_at ? "Read" : "Unread"}</Badge>
                  <time dateTime={item.created_at} className="text-xs text-muted-foreground">{formatRelativeTime(item.created_at)}</time>
                </div>
                <p className="text-sm font-semibold">
                  {item.link ? (
                    <Link href={item.link} className="underline decoration-border-strong underline-offset-4 hover:decoration-current">
                      {item.title}
                    </Link>
                  ) : (
                    item.title
                  )}
                </p>
                {item.body && <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{item.body}</p>}
              </div>
              {!item.read_at && (
                <form className="shrink-0" action={markReadAction.bind(null, item.id)}>
                  <SubmitButton>Mark as read</SubmitButton>
                </form>
              )}
            </li>
          ))}
        </ul>
        </Card>
      )}
      {(page > 1 || total > 25) && <nav aria-label="Notifications pages" className="flex flex-wrap items-center gap-4 text-sm">
        {page > 1 ? <Link className="inline-flex min-h-11 items-center underline" href={`?page=${page - 1}`}>Previous notifications</Link> : null}
        <span className="text-muted-foreground">Page {page} · {total} total</span>
        {page * 25 < total ? <Link className="inline-flex min-h-11 items-center underline" href={`?page=${page + 1}`}>Next notifications</Link> : null}
      </nav>}
    </div>
  );
}
