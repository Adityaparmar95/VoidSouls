"use client";

import * as React from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../ui/card";

interface CircleCardProps {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  isJoined: boolean;
  onJoin?: () => void;
  onLeave?: () => void;
  className?: string;
}

export function CircleCard({
  id,
  name,
  description,
  memberCount,
  isJoined,
  onJoin,
  onLeave,
  className,
}: CircleCardProps) {
  return (
    <Card className={cn("group cursor-pointer border-border hover:border-primary/30 transition-all duration-300", className)}>
      <CardHeader className="p-0">
        <div className="flex items-start justify-between gap-4 p-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-xl bg-calm/20 text-calm-foreground flex items-center justify-center text-sm font-medium">
                {name.charAt(0)}
              </div>
              <span className="text-xs font-medium text-text-muted">
                {memberCount} members
              </span>
            </div>
            <CardTitle className="text-base font-semibold">{name}</CardTitle>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {description}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isJoined ? (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onLeave?.();
                }}
              >
                Leave
              </Button>
            ) : (
              <Button variant="calm" size="sm" onClick={(e) => {
                e.stopPropagation();
                onJoin?.();
              }}>
                Join circle
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}
