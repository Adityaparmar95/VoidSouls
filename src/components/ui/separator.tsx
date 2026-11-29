import * as React from "react";
import { cn } from "@/lib/utils";

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Separator({ className, ...props }: SeparatorProps) {
  return (
    <div
      className={cn(
        "relative flex w-full shrink-0 items-center justify-center",
        className
      )}
      {...props}
    >
      <div className="w-full shrink-0 h-[1px] bg-mindspace-border" />
    </div>
  );
}
