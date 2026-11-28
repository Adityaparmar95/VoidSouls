"use client";

import * as React from "react";
import { cn } from "../../lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

interface TimelineEntry {
  id: string;
  date: string;
  mood: string;
  note?: string;
  type: "checkin" | "reflection" | "milestone";
}

interface GrowthTimelineProps {
  entries: TimelineEntry[];
  className?: string;
}

export function GrowthTimeline({ entries, className }: GrowthTimelineProps) {
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));

  if (sorted.length === 0) {
    return (
      <Card className={cn("flex flex-col items-center justify-center gap-4 p-12 text-center", className)}>
        <div className="w-16 h-16 rounded-full bg-calm/20 flex items-center justify-center text-calm-foreground mb-4">
          <span className="text-2xl">🌱</span>
        </div>
        <CardHeader className="p-0 mb-4">
          <CardTitle className="text-base font-semibold">Your growth timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-2 text-text-muted">
            <p className="text-sm">
              Your private journey starts with your first check-in.
            </p>
            <p className="text-xs">
              No streaks. No guilt. No comparison.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="p-0">
        <div className="p-6 border-b border-border">
          <CardTitle className="text-base font-semibold">Your growth timeline</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Private visual timeline — mood patterns, completed activities, and reflection milestones.
          </p>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="relative border-l border-border/50 pl-4">
          {sorted.map((entry) => (
            <div
              key={entry.id}
              className="relative mb-8 pl-4 last:mb-0"
            >
              <div className="absolute -left-1/2 top-3 w-2 h-2 rounded-full bg-text-muted" />
              <time className="text-xs font-medium text-text-muted">
                {new Date(entry.date).toLocaleDateString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </time>
              <div className="mt-1 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border border-border bg-secondary flex items-center justify-center text-xs">
                  {entry.mood}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-text-primary">{entry.note || entry.mood}</p>
                  <span className="text-xs text-text-muted">{entry.type}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
