"use client";

import * as React from "react";
import { cn } from "../../lib/utils";
import { MoodDescriptor } from "../../lib/theme";

interface MoodDescriptorChipProps {
  descriptor: MoodDescriptor;
  selected?: boolean;
  onSelect?: (descriptor: MoodDescriptor) => void;
  size?: "sm" | "md" | "lg";
}

const colorMap: Record<string, string> = {
  grounded: "grounded",
  hopeful: "hopeful",
  calm: "calm",
  restless: "drained",
  drained: "drained",
  overwhelmed: "overwhelmed",
};

export function MoodDescriptorChip({
  descriptor,
  selected = false,
  onSelect,
  size = "md",
}: MoodDescriptorChipProps) {
  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
  };

  const variantClasses = {
    grounded: "bg-grounded/20 text-grounded-foreground border border-grounded/30",
    hopeful: "bg-hopeful/20 text-hopeful-foreground border border-hopeful/30",
    calm: "bg-calm/20 text-calm-foreground border border-calm/30",
    drained: "bg-drained/20 text-drained-foreground border border-drained/30",
    overwhelmed:
      "bg-overwhelmed/20 text-overwhelmed-foreground border border-overwhelmed/30",
  };

  return (
    <button
      type="button"
      onClick={() => onSelect?.(descriptor)}
      className={cn(
        "relative inline-flex items-center justify-center gap-2 rounded-2xl border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
        sizeClasses[size],
        variantClasses[colorMap[descriptor.color]],
        selected
          ? "shadow-md shadow-[var(--color)] ring-2 ring-ring ring-offset-2 bg-[var(--color)] text-[var(--color-foreground)] scale-105"
          : "hover:bg-secondary/50 hover:border-border/50 text-text-muted",
      )}
      aria-pressed={selected}
    >
      <span className="w-2 h-2 rounded-full" aria-hidden="true" />
      {descriptor.label}
    </button>
  );
}
