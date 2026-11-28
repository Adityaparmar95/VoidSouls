"use client";

import * as React from "react";
import { cn } from "../../lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

interface GentleDigestProps {
  weekStart: string;
  moodPattern: string;
  topTrigger: string;
  suggestion: string;
  className?: string;
}

export function GentleDigest({
  weekStart,
  moodPattern,
  topTrigger,
  suggestion,
  className,
}: GentleDigestProps) {
  return (
    <Card className={cn("rounded-2xl border-calm/30 bg-calm/20 p-6 shadow-sm", className)}>
      <CardHeader className="p-0 mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">📬</span>
          <CardTitle className="text-base font-semibold">Your gentle digest</CardTitle>
        </div>
        <span className="text-xs font-medium text-calm-foreground bg-calm/40 px-2 py-0.5 rounded-full">
          Week of {weekStart}
        </span>
      </CardHeader>
      <CardContent className="p-0 pt-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-calm-foreground">Your mood pattern</span>
            <p className="text-sm text-text-primary">{moodPattern}</p>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-calm-foreground">Notable trigger</span>
            <p className="text-sm text-text-primary">{topTrigger}</p>
          </div>
        </div>
        <div className="mt-6 pt-4 border-t border-border/30">
          <span className="text-xs font-medium text-calm-foreground block mb-2">Gentle suggestion</span>
          <div className="flex items-start gap-3">
            <span className="flex-shrink-0 w-2 h-2 rounded-full bg-text-calm mt-1.5" />
            <p className="text-sm text-text-primary">{suggestion}</p>
          </div>
        </div>
        <p className="mt-4 text-xs text-text-muted/70 text-center">
          This digest is private and only visible to you. No streaks, no guilt.
        </p>
      </CardContent>
    </Card>
  );
}
