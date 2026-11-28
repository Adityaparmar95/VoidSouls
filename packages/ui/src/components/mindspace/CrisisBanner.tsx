"use client";

import * as React from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";

interface CrisisResource {
  name: string;
  number: string;
  available: "24/7";
}

interface CrisisBannerProps {
  region?: "in" | "us" | "uk" | "global";
  onDismiss?: () => void;
  className?: string;
}

const crisisResources: Record<string, CrisisResource[]> = {
  in: [
    { name: "Tele-MANAS", number: "14416", available: "24/7" },
    { name: "Vandrevala Foundation", number: "1860-2662-345", available: "24/7" },
    { name: "iCall", number: "9152987821", available: "24/7" },
  ],
  us: [
    { name: "988 Suicide & Crisis Lifeline", number: "988", available: "24/7" },
    { name: "Crisis Text Line", number: "Text HOME to 741741", available: "24/7" },
  ],
  uk: [
    { name: "Samaritans", number: "116 123", available: "24/7" },
    { name: "NHS Mental Health Helpline", number: "111", available: "24/7" },
  ],
  global: [
    { name: "Befrienders Worldwide", number: "Visit befrienders.org", available: "Varies by country" },
  ],
};

export function CrisisBanner({
  region = "global",
  onDismiss,
  className,
}: CrisisBannerProps) {
  const resources = crisisResources[region] || crisisResources.global;

  return (
    <div
      className={cn(
        "flex items-start gap-4 rounded-xl border border-crisis/30 bg-crisis/20 p-4 text-crisis-foreground shadow-sm animate-in fade-in slide-in-from-top-2 duration-300",
        className,
      )}
      role="alert"
      aria-label="Crisis support resources"
    >
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-crisis-foreground/20 flex items-center justify-center text-crisis-foreground">
        <span className="text-lg">🆘</span>
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-crisis-foreground">
          You don't have to go through this alone.
        </h3>
        <p className="text-xs text-crisis-foreground/70 mt-1">
          If you're in distress, reach out right now. These resources are available{" "}
          {resources[0]?.available?.toLowerCase()}.
        </p>
        <div className="mt-3 space-y-1">
          {resources.map((r, i) => (
            <div key={i} className="flex items-start gap-2 text-xs">
              <span className="text-crisis-foreground/50">•</span>
              <span className="font-medium">{r.name}</span>
              <span className="text-crisis-foreground/50 ml-1">|</span>
              <span className="font-medium">{r.number}</span>
            </div>
          ))}
        </div>
      </div>
      {onDismiss && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onDismiss}
          className="text-crisis-foreground/50 hover:text-crisis-foreground/80"
          aria-label="Dismiss crisis banner"
        >
          ✕
        </Button>
      )}
    </div>
  );
}
