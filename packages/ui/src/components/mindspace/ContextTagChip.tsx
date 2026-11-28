"use client";

import * as React from "react";
import { cn } from "../../lib/utils";
import { ContextTag } from "../../lib/theme";

interface ContextTagChipProps {
  tag: ContextTag;
  selected?: boolean;
  onToggle?: (tag: ContextTag) => void;
}

export function ContextTagChip({
  tag,
  selected = false,
  onToggle,
}: ContextTagChipProps) {
  return (
    <button
      type="button"
      onClick={() => onToggle?.(tag)}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 active:scale-95",
        selected
          ? "border-border bg-secondary text-text-primary shadow-sm"
          : "border-border/50 bg-transparent text-text-muted hover:bg-secondary hover:text-text-primary",
      )}
      aria-pressed={selected}
    >
      <span className="w-1.5 h-1.5 rounded-full" aria-hidden="true" />
      {tag}
    </button>
  );
}
