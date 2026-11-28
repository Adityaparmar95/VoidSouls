"use client";

import * as React from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { MoodDescriptorChip } from "./MoodDescriptorChip";
import { ContextTagChip } from "./ContextTagChip";
import { moodDescriptors, contextTags, type MoodDescriptor } from "../../lib/theme";

interface MoodCheckInProps {
  onSubmit: (data: {
    mood: MoodDescriptor;
    energy: number;
    context: string[];
    note?: string;
  }) => void;
  className?: string;
  isLoading?: boolean;
}

export function MoodCheckIn({
  onSubmit,
  className,
  isLoading = false,
}: MoodCheckInProps) {
  const [mood, setMood] = React.useState<MoodDescriptor | null>(null);
  const [energy, setEnergy] = React.useState(3);
  const [context, setContext] = React.useState<string[]>([]);
  const [note, setNote] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);

  const toggleContext = (tag: string) => {
    setContext((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mood) return;
    onSubmit({ mood, energy, context, note: note || undefined });
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setMood(null);
      setContext([]);
      setNote("");
    }, 1500);
  };

  if (submitted) {
    return (
      <div className={cn("flex flex-col items-center justify-center gap-4 text-center py-8", className)}>
        <div className="w-20 h-20 rounded-full bg-calm/20 flex items-center justify-center text-calm-foreground animate-bounce">
          <span className="text-3xl">✓</span>
        </div>
        <h3 className="text-xl font-semibold text-foreground">
          Check-in complete
        </h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          Thank you for taking a moment with yourself. Your check-in is
          saved privately.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "flex flex-col gap-8 rounded-2xl border border-border bg-card p-8 shadow-lg",
        className,
      )}
    >
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-foreground">
          How are you feeling right now?
        </h2>
        <p className="text-sm text-muted-foreground">
          This is 100% private. No one — not even your counsellor — can see
          this unless you choose to share it.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {moodDescriptors.map((descriptor) => (
          <MoodDescriptorChip
            key={descriptor.id}
            descriptor={descriptor}
            selected={mood === descriptor.id}
            onSelect={setMood}
          />
        ))}
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            Energy level: {energy}/5
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={5}
          step={1}
          value={energy}
          onChange={(e) => setEnergy(Number(e.target.value))}
          className={cn(
            "w-full h-2 rounded-lg appearance-none cursor-pointer",
            "bg-secondary",
            "accent-primary",
            isLoading && "opacity-50 cursor-not-allowed",
          )}
          disabled={isLoading}
        />
      </div>

      <div className="flex flex-col gap-3">
        <label className="text-sm font-medium text-muted-foreground">
          Context tags (optional)
        </label>
        <div className="flex flex-wrap gap-2">
          {contextTags.map((tag) => (
            <ContextTagChip
              key={tag}
              tag={tag}
              selected={context.includes(tag)}
              onToggle={toggleContext}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-muted-foreground">
          Any notes? (optional)
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="What's on your mind?..."
          rows={3}
          className={cn(
            "w-full rounded-xl border border-border bg-secondary p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors",
            isLoading && "opacity-50 cursor-not-allowed",
          )}
          disabled={isLoading}
        />
      </div>

      <Button
        type="submit"
        disabled={!mood || isLoading}
        variant="calm"
        className="w-full py-3 text-lg font-semibold"
      >
        {isLoading ? "Saving..." : "Save check-in"}
      </Button>
    </form>
  );
}
