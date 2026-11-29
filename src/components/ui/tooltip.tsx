import * as React from "react";
import { cn } from "@/lib/utils";

export interface TooltipProps {
  children: React.ReactNode;
  content: string;
  delay?: number;
}

export function Tooltip({ children, content, delay = 0 }: TooltipProps) {
  return (
    <span
      className="relative inline-block"
      data-tip={content}
    >
      {children}
    </span>
  );
}
