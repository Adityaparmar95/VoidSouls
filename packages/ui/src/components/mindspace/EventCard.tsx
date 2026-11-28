"use client";

import * as React from "react";
import { cn } from "../../lib/utils";
import { Card, CardContent, CardFooter, CardHeader } from "../ui/card";
import { Button } from "../ui/button";

interface EventCardProps {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  isRSVPed: boolean;
  organizer: string;
  onRSVP?: () => void;
  className?: string;
}

export function EventCard({
  id,
  title,
  description,
  date,
  location,
  isRSVPed,
  organizer,
  onRSVP,
  className,
}: EventCardProps) {
  return (
    <Card className={cn("cursor-pointer border-border hover:border-primary/30 transition-colors", className)}>
      <CardHeader className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            <p className="text-xs text-text-muted mt-1 line-clamp-2">{description}</p>
            <div className="mt-2 flex items-center gap-1 text-xs text-text-muted">
              <span className="w-1 h-1 rounded-full bg-text-muted" />
              <span>{date}</span>
              <span className="w-1 h-1 rounded-full bg-text-muted ml-1" />
              <span>{location}</span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full border border-border bg-secondary flex items-center justify-center text-xs">
            {organizer.charAt(0)}
          </div>
        </div>
      </CardHeader>
      <CardFooter className="p-4 pt-0">
        <Button
          variant={isRSVPed ? "outline" : "calm"}
          size="sm"
          onClick={onRSVP}
          className="w-full py-2"
        >
          {isRSVPed ? "RSVP'd" : "RSVP"}
        </Button>
      </CardFooter>
    </Card>
  );
}
