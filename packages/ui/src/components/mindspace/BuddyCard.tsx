"use client";

import * as React from "react";
import { cn } from "../../lib/utils";
import { Card, CardContent, CardFooter, CardHeader } from "../ui/card";
import { Button } from "../ui/button";

interface BuddyCardProps {
  id: string;
  name: string;
  sharedInterests: string[];
  isMatched: boolean;
  onConnect?: () => void;
  className?: string;
}

export function BuddyCard({
  id,
  name,
  sharedInterests,
  isMatched,
  onConnect,
  className,
}: BuddyCardProps) {
  return (
    <Card className={cn("cursor-pointer border-border hover:border-primary/30 transition-colors", className)}>
      <CardHeader className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-foreground">{name}</h3>
            <p className="text-xs text-text-muted mt-1">
              New potential buddy
            </p>
          </div>
          <div className="w-8 h-8 rounded-full border border-border bg-secondary flex items-center justify-center text-xs">
            {name.charAt(0)}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1">
          {sharedInterests.map((interest) => (
            <span
              key={interest}
              className="inline-flex items-center rounded-full border border-border/50 px-2 py-0.5 text-xs text-text-muted"
            >
              {interest}
            </span>
          ))}
        </div>
      </CardHeader>
      <CardFooter className="p-4 pt-0">
        {isMatched ? (
          <span className="text-xs font-medium text-text-muted">You're connected</span>
        ) : (
          <Button variant="calm" size="sm" onClick={onConnect} className="w-full py-2">
            Connect
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
