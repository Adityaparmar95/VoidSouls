import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "soft" | "outline" | "solid";
}

const variants = {
  soft:
    "bg-surface-subtle text-ink-muted border border-border/60",
  outline:
    "border border-border bg-transparent text-ink-muted",
  solid:
    "bg-accent text-accent-contrast shadow-sm",
};

export function Badge({
  className,
  variant = "soft",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold leading-none",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
