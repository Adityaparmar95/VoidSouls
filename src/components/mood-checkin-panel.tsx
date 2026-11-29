"use client";

import React, { useId, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wind,
  Waves,
  Anchor,
  SunMedium,
  BatteryLow,
  CloudRain,
  Moon,
  BookOpen,
  Users,
  Wallet,
  HeartPulse,
  Lock,
  CheckCircle2,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useToast } from "@/components/toast-region";
import type { CheckIn, ContextTag, MoodDescriptor, MoodId } from "@/types";

const MOOD_VISUALS: Record<
  MoodId,
  { icon: React.ElementType; pillClass: string; subtitle: string }
> = {
  overwhelmed: {
    icon: Wind,
    pillClass: "bg-rose-500/12 text-rose-600",
    subtitle: "Heavy load",
  },
  restless: {
    icon: Waves,
    pillClass: "bg-amber-500/15 text-amber-700",
    subtitle: "High static",
  },
  grounded: {
    icon: Anchor,
    pillClass: "bg-emerald-500/15 text-emerald-700",
    subtitle: "Steady center",
  },
  hopeful: {
    icon: SunMedium,
    pillClass: "bg-violet-500/15 text-violet-700",
    subtitle: "Clear sky",
  },
  drained: {
    icon: BatteryLow,
    pillClass: "bg-sky-500/15 text-sky-700",
    subtitle: "Low fuel",
  },
  anxious: {
    icon: CloudRain,
    pillClass: "bg-indigo-500/15 text-indigo-700",
    subtitle: "On edge",
  },
};

const TAG_ICONS: Record<string, React.ElementType> = {
  sleep: Moon,
  academics: BookOpen,
  social: Users,
  finances: Wallet,
  health: HeartPulse,
};

const GENTLE_PROMPTS = [
  "What felt slightly lighter today than yesterday?",
  "If your nervous system could ask for one small boundary right now, what would it be?",
  "What thought keeps tapping your shoulder that you want to park somewhere safe?",
  "Name one thing outside your control you can set down for the next hour.",
];

const DEFAULT_MOODS: MoodDescriptor[] = [
  { id: "overwhelmed", label: "Overwhelmed", color: "#e11d48", bg: "", dot: "", emoji: "" },
  { id: "restless", label: "Restless", color: "#d97706", bg: "", dot: "", emoji: "" },
  { id: "grounded", label: "Grounded", color: "#059669", bg: "", dot: "", emoji: "" },
  { id: "hopeful", label: "Hopeful", color: "#7c3aed", bg: "", dot: "", emoji: "" },
  { id: "drained", label: "Drained", color: "#0284c7", bg: "", dot: "", emoji: "" },
  { id: "anxious", label: "Anxious", color: "#4f46e5", bg: "", dot: "", emoji: "" },
];

const DEFAULT_TAGS: ContextTag[] = [
  { id: "sleep", label: "Sleep", icon: "" },
  { id: "academics", label: "Academics", icon: "" },
  { id: "social", label: "Social", icon: "" },
  { id: "finances", label: "Finances", icon: "" },
  { id: "health", label: "Health", icon: "" },
];

interface MoodCheckInPanelProps {
  moods?: MoodDescriptor[];
  tags?: ContextTag[];
  onSaved?: (checkIn: CheckIn) => void;
  onMoodPreview?: (mood: MoodId | null) => void;
}

export function MoodCheckInPanel({
  moods = DEFAULT_MOODS,
  tags = DEFAULT_TAGS,
  onSaved,
  onMoodPreview,
}: MoodCheckInPanelProps) {
  const { notify } = useToast();
  const noteId = useId();
  const noteErrorId = useId();

  const [selectedMood, setSelectedMood] = useState<MoodId | null>(null);
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [note, setNote] = useState("");
  const [promptIdx, setPromptIdx] = useState(0);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [noteTouched, setNoteTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSavedMood, setLastSavedMood] = useState<string | null>(null);

  const moodMissing = attemptedSubmit && !selectedMood;
  const noteTooLong = note.trim().length > 600;
  const showNoteError = (noteTouched || attemptedSubmit) && noteTooLong;

  const chooseMood = (moodId: MoodId) => {
    setSelectedMood(moodId);
    onMoodPreview?.(moodId);
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) => {
      const next = new Set(prev);
      if (next.has(tagId)) next.delete(tagId);
      else next.add(tagId);
      return next;
    });
  };

  const applyGentlePrompt = () => {
    const prompt = GENTLE_PROMPTS[promptIdx];
    setPromptIdx((i) => (i + 1) % GENTLE_PROMPTS.length);
    setNote((prev) => (prev.trim() ? `${prev.trim()}\n\n${prompt} ` : `${prompt} `));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttemptedSubmit(true);

    if (!selectedMood || noteTooLong) {
      notify("Select your current state before saving.", "info");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/check-ins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "demo_student",
          mood: selectedMood,
          tags: Array.from(selectedTags),
          note: note.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error || "Unable to save check-in");
      }

      const savedLabel =
        moods.find((m) => m.id === selectedMood)?.label ?? selectedMood;
      setLastSavedMood(savedLabel);
      setNote("");
      setSelectedTags(new Set());
      setSelectedMood(null);
      setAttemptedSubmit(false);
      setNoteTouched(false);
      onSaved?.(json.data as CheckIn);
      notify(`Saved to this demo: ${savedLabel}`, "success");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not save check-in",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ms-tabpanel-surface">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-accent font-semibold mb-1">
            Pulse Resonance · 20s Check-in
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-ink">
            How is your inner bandwidth feeling right now?
          </h2>
          <p className="text-sm text-ink-muted mt-1 max-w-prose">
            Zero streaks or scores — pick a resonance signal to recalibrate your
            space and log what you notice.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-accent-soft px-3.5 py-1.5 text-xs font-semibold text-accent">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Demo data · not encrypted
        </span>
      </div>

      <AnimatePresence>
        {lastSavedMood ? (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            role="status"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-support/35 bg-support-soft px-4 py-3 text-sm text-ink"
          >
            <span className="inline-flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-support shrink-0" aria-hidden="true" />
              Captured “{lastSavedMood}” in your demo timeline.
            </span>
            <button
              type="button"
              onClick={() => setLastSavedMood(null)}
              className="text-xs font-semibold text-support hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <fieldset className="border-0 p-0 m-0">
          <legend className="text-sm font-semibold text-ink mb-3">
            1. Tune your current mood signal
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {moods.map((m) => {
              const pressed = selectedMood === m.id;
              const visual = MOOD_VISUALS[m.id] ?? MOOD_VISUALS.grounded;
              const Icon = visual.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => chooseMood(m.id)}
                  className="ms-choice-card ms-tactile"
                >
                  <span
                    className={`h-10 w-10 rounded-xl grid place-items-center transition-transform duration-300 ${visual.pillClass}`}
                    aria-hidden="true"
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="leading-tight">{m.label}</span>
                  <span className="text-[11px] font-normal text-ink-soft">
                    {visual.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
          {moodMissing ? (
            <p className="ms-field-error" role="alert">
              Please select a mood signal that fits closest right now.
            </p>
          ) : null}
        </fieldset>

        <fieldset className="border-0 p-0 m-0">
          <legend className="text-sm font-semibold text-ink mb-3">
            2. Context vectors{" "}
            <span className="font-normal text-ink-muted">(optional)</span>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {tags.map((t) => {
              const active = selectedTags.has(t.id);
              const TagIcon = TAG_ICONS[t.id] ?? Sparkles;
              return (
                <motion.button
                  key={t.id}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  aria-pressed={active}
                  onClick={() => toggleTag(t.id)}
                  className={`min-h-[40px] px-4 py-2 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                    active
                      ? "border-accent bg-accent text-accent-contrast shadow-soft"
                      : "border-border bg-surface-elevated text-ink-muted hover:text-ink hover:border-border-strong"
                  }`}
                >
                  <TagIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.label}</span>
                </motion.button>
              );
            })}
          </div>
        </fieldset>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label htmlFor={noteId} className="text-sm font-semibold text-ink">
              3. Space to unpack{" "}
              <span className="font-normal text-ink-muted">(optional)</span>
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={applyGentlePrompt}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline cursor-pointer"
              >
                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Suggest a prompt</span>
              </button>
              <span className="ms-tabular text-xs font-medium text-ink-soft">
                {note.length}/600
              </span>
            </div>
          </div>

          <div className="ms-growable-wrap" data-replicated-value={note}>
            <textarea
              id={noteId}
              value={note}
              maxLength={650}
              onChange={(e) => setNote(e.target.value)}
              onBlur={() => setNoteTouched(true)}
              aria-invalid={showNoteError ? "true" : undefined}
              aria-describedby={showNoteError ? noteErrorId : undefined}
              placeholder="Write a note if you like. Use fictional details in this demo..."
              className={`ms-textarea-autosize ${
                showNoteError ? "user-invalid-fallback" : ""
              }`}
            />
          </div>
          {showNoteError ? (
            <p id={noteErrorId} className="ms-field-error">
              Keep reflections under 600 characters so they stay crisp to review.
            </p>
          ) : null}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-border">
          <p className="max-w-sm text-xs leading-relaxed text-ink-muted">
            Demo only: check-ins are written to a local JSON file without encryption.
            Please use fictional details.
          </p>

          <button
            type="submit"
            disabled={saving}
            className="ms-shimmer-btn min-h-[46px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-teal-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-card hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer ms-tactile shrink-0"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? "Saving reflection..." : "Save check-in"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
