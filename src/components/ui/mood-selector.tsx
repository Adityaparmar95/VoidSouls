"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export interface MoodOption {
  id: string;
  label: string;
  emoji: string;
  color: string;
  soft: string;
  dot: string;
}

interface MoodSelectorProps {
  moods: MoodOption[];
  value: string | null;
  onChange: (id: string) => void;
  size?: "sm" | "md" | "lg";
}

const sizes: Record<string, string> = {
  sm: "h-10 w-10",
  md: "h-14 w-14",
  lg: "h-16 w-16",
};

export function MoodSelector({
  moods,
  value,
  onChange,
  size = "md",
}: MoodSelectorProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {moods.map((m) => {
        const selected = value === m.id;
        return (
          <motion.button
            key={m.id}
            type="button"
            onClick={() => onChange(m.id)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
              "flex flex-col items-center justify-center gap-2 rounded-2xl border p-5 text-sm font-medium transition-all duration-400 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-accent-soft",
              sizes[size],
              selected
                ? cn(
                    "border-accent bg-accent-soft text-accent shadow-lg shadow-accent/20"
                  )
                : cn(
                    "border-border bg-surface-subtle text-ink-muted hover:border-accent/50 hover:bg-accent-soft/50"
                  )
            )}
          >
            <span className={cn("text-2xl", selected ? "animate-pulse" : "")}>
              {m.emoji}
            </span>
            <span>{m.label}</span>
            <span className={`h-2.5 w-2.5 rounded-full ${m.dot} opacity-0 transition-opacity duration-300 ${selected ? "opacity-100" : ""}`} />
          </motion.button>
        );
      })}
    </div>
  );
}

export interface TagOption {
  id: string;
  label: string;
  icon: React.ElementType;
}

interface TagSelectorProps {
  tags: TagOption[];
  selected: Set<string>;
  onToggle: (id: string) => void;
}

export function TagSelector({ tags, selected, onToggle }: TagSelectorProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
      {tags.map((t) => {
        const Icon = t.icon;
        const active = selected.has(t.id);
        return (
          <motion.button
            key={t.id}
            type="button"
            onClick={() => onToggle(t.id)}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className={cn(
              "flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              active
                ? cn("border-accent bg-accent-soft text-accent")
                : cn(
                    "border-border bg-surface-subtle text-ink-muted hover:border-accent/50"
                  )
            )}
          >
            <Icon className="h-4 w-4" />
            {t.label}
          </motion.button>
        );
      })}
    </div>
  );
}

export interface BreathingCircleProps {
  active: boolean;
  phase: "inhale" | "hold" | "exhale" | "idle";
}

export function BreathingCircle({ active, phase }: BreathingCircleProps) {
  const phaseStyles: Record<string, string> = {
    inhale: "bg-accent-soft text-accent shadow-lg shadow-accent/30",
    hold: "bg-support-soft text-support shadow-lg shadow-support/30",
    exhale: "bg-surface-subtle text-ink-muted shadow-none",
    idle: "bg-surface-subtle text-ink-muted border border-border",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "relative flex h-48 w-48 items-center justify-center rounded-full mx-auto transition-all duration-500",
        phaseStyles[phase]
      )}
    >
      <motion.div
        animate={{
          scale: phase === "inhale" ? 1.3 : phase === "hold" ? 1.1 : 0.8,
          opacity: phase === "inhale" ? 0.4 : phase === "hold" ? 0.6 : 0.2,
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 rounded-full bg-accent"
      />
      <div className="relative z-10 flex flex-col items-center justify-center">
        <div className="text-3xl font-display font-bold tracking-tight text-ink mb-1">
          {phase === "inhale" ? "Inhale" : phase === "hold" ? "Hold" : phase === "exhale" ? "Exhale" : "—"}
        </div>
        <div className="text-xs text-ink-soft tracking-widest uppercase">
          {phase === "inhale" ? "Breathe in deeply"
          : phase === "hold" ? "Hold gently"
          : phase === "exhale" ? "Release slowly"
          : "Ready when you are"}
        </div>
      </div>
    </motion.div>
  );
}
