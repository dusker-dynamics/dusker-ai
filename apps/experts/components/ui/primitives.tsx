import { cn } from "@/lib/utils";
import { Badge as ShadcnBadge } from "./shadcn/badge";
import { Progress as ShadcnProgress } from "./shadcn/progress";
import { Spinner as ShadcnSpinner } from "./shadcn/spinner";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "./shadcn/empty";

type BadgeTone = "neutral" | "success" | "warning" | "destructive" | "info";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-muted text-muted-foreground",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  destructive: "bg-destructive/10 text-destructive",
  info: "bg-muted text-foreground",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <ShadcnBadge
      variant="secondary"
      className={cn(
        "inline-flex max-w-full items-center gap-1 rounded-control border-0 px-2 py-1 text-xs font-medium whitespace-normal",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </ShadcnBadge>
  );
}

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-panel border border-border bg-surface-raised",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Progress({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <ShadcnProgress
      value={clamped}
      aria-label="Completion progress"
      className={cn("w-full [&_[data-slot=progress-track]]:h-1.5", className)}
    />
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <Empty className="rounded-panel border border-border bg-surface-raised px-6 py-12">
      <EmptyHeader>
        <EmptyTitle className="text-base">{title}</EmptyTitle>
        {description ? (
          <EmptyDescription className="text-sm leading-relaxed">
            {description}
          </EmptyDescription>
        ) : null}
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <ShadcnSpinner aria-label="Loading" className={cn("size-4", className)} />
  );
}
