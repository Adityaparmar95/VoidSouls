"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export function Input({ className, type, ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-xl px-5 py-4 text-sm text-ink placeholder:text-ink-soft transition-all duration-300 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-accent-soft disabled:cursor-not-allowed disabled:opacity-50",
        "bg-surface-subtle border border-border",
        className
      )}
      {...props}
    />
  );
}

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}
export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        "rounded-xl px-5 py-4 text-sm text-ink placeholder:text-ink-soft transition-all duration-300 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-accent-soft disabled:cursor-not-allowed disabled:opacity-50 resize-none",
        "bg-surface-subtle border border-border",
        className
      )}
      {...props}
    />
  );
}
