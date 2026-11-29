"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface AvatarProps
  extends React.ImgHTMLAttributes<HTMLImageElement> {}

export function Avatar({
  className,
  src,
  alt,
  ...props
}: AvatarProps & { src?: string; alt?: string }) {
  return (
    <div
      className={cn("relative shrink-0 overflow-hidden rounded-full", className)}
      {...props}
    >
      <img src={src} alt={alt} className="aspect-square h-full w-full object-cover" />
    </div>
  );
}

export interface AvatarFallbackProps extends React.HTMLAttributes<HTMLDivElement> {}
export function AvatarFallback({ className, ...props }: AvatarFallbackProps) {
  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center rounded-full bg-accent-soft text-accent font-semibold",
        className
      )}
      {...props}
    />
  );
}
