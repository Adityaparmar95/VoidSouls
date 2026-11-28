"use client";

import * as React from "react";
import { cn } from "../../lib/utils";
import { Switch } from "../ui/switch";
import { Card, CardContent, CardHeader } from "../ui/card";

interface ConsentToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  className?: string;
}

export function ConsentToggle({
  enabled,
  onChange,
  className,
}: ConsentToggleProps) {
  return (
    <Card className={cn("rounded-xl border-calm/30 bg-calm/20 p-4 shadow-sm", className)}>
      <CardHeader className="p-0 pb-3 flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-foreground">Share with your counsellor</h3>
        <p className="text-xs text-text-muted">
          Enable one-tap consent to securely share your last 14 days of mood tags and reflection summaries with your counsellor before your session. You control what's shared — always.
        </p>
      </CardHeader>
      <CardContent className="p-0 pt-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Switch
              checked={enabled}
              onCheckedChange={onChange}
              aria-label="Enable consent share"
            />
            <span className="text-sm font-medium text-foreground">
              {enabled ? "Consent enabled" : "Consent disabled"}
            </span>
          </div>
          <span className={cn(
            "text-xs font-medium px-2 py-1 rounded-full",
            enabled
              ? "bg-hopeful/20 text-hopeful-foreground border border-hopeful/30"
              : "bg-secondary text-text-muted border border-border/50",
          )}>
            {enabled ? "Active" : "Inactive"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
