import type { ReactNode } from "react";
import { Badge, type BadgeProps } from "./reui-badge";

const variants = {
  neutral: "secondary",
  success: "success-light",
  warning: "warning-light",
  destructive: "destructive-light",
  info: "info-light",
} satisfies Record<string, BadgeProps["variant"]>;

export type StatusBadgeProps = {
  tone?: keyof typeof variants;
  className?: string;
  children: ReactNode;
};

export function StatusBadge({ tone = "neutral", className, children }: StatusBadgeProps) {
  return (
    <Badge variant={variants[tone]} className={className}>
      {children}
    </Badge>
  );
}
