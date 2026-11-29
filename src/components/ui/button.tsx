"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "accent" | "outline" | "ghost";
  size?: "sm" | "default" | "lg";
  loading?: boolean;
}

const variants = {
  accent: "bg-accent text-accent-contrast border-accent shadow-lg shadow-accent/25",
  outline:
    "bg-surface text-ink border-border hover:bg-accent-soft hover:text-accent-hover",
  ghost:
    "bg-transparent border-transparent text-ink-muted hover:bg-surface-subtle hover:text-ink",
};

const sizes = {
  sm: "h-9 px-3 text-xs",
  default: "h-11 px-5 text-sm",
  lg: "h-12 px-8 text-base",
};

const base =
  "inline-flex items-center justify-center rounded-xl font-medium transition-all duration-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50";

export function Button({
  className,
  variant = "accent",
  size = "default",
  loading,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      disabled={loading}
      {...props}
    >
      {loading ? (
        <>
          <svg
            className="animate-spin h-4 w-4 mr-2"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          Saving…
        </>
      ) : (
        children
      )}
    </button>
  );
}
