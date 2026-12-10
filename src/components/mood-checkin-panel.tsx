"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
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
  Bot,
  RefreshCw,
  Clock,
  Heart,
  ShieldCheck,
  Zap,
  Flame,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";
import { ModalDialog } from "@/components/modal-dialog";
import { SupportAiChat } from "@/components/support-ai-chat";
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

const UPLIFTING_MESSAGES: Record<
  MoodId,
  {
    headline: string;
    phrases: string[];
    actionTip: string;
  }
> = {
  anxious: {
    headline: "Take one quiet breath. You deserve care in this moment.",
    phrases: [
      "Anxiety shouts loudly about tomorrow, but you only ever have to live one minute at a time.",
      "This feeling can change. You only need to take one gentle step at a time.",
      "Your worth is not graded by a single exam, deadline, or sleepless night.",
      "Slow exhales tell your nervous system the storm can wait outside the door.",
    ],
    actionTip: "Drop your shoulders, unclench your jaw, and take 3 slow 4-second exhales.",
  },
  overwhelmed: {
    headline: "You don't have to lift the whole mountain tonight.",
    phrases: [
      "Put down everything except the very next tiny step. One small honest effort is plenty today.",
      "Being stretched thin doesn't mean you are failing — it means you've been carrying a lot.",
      "Pause isn't quitting; it is how resilient people keep going tomorrow.",
      "Notice how much lighter a crowded mind gets once you name what hurts.",
    ],
    actionTip: "Choose 1 small thing to postpone until tomorrow and protect tonight for rest.",
  },
  drained: {
    headline: "Low battery never means low value.",
    phrases: [
      "Even quiet stars keep shining while resting behind clouds — go gently with yourself today.",
      "Rest is active repair, not wasted hours. Let tonight be soft around the edges.",
      "You showed up and checked in even while exhausted — that quiet care matters.",
      "Drink some water, soften your screen, and let tomorrow handle tomorrow.",
    ],
    actionTip: "Step away from tasks for 5 minutes, hydrate, and let your eyes rest.",
  },
  restless: {
    headline: "Steer the static gently — you are finding your footing.",
    phrases: [
      "Restless energy means you care deeply about where you're heading; one slow anchor calms the compass.",
      "You don't need every answer right this second to make peace with tonight.",
      "Writing it out just moved that noise out of your head and into calm territory.",
      "Small clarity beats frantic speed every single week.",
    ],
    actionTip: "Try the 60s Calm Anchor on your dashboard to turn static into focus.",
  },
  grounded: {
    headline: "Anchor this steady clarity.",
    phrases: [
      "Moments of quiet steadiness are seeds you can revisit on stormier days in your Timeline.",
      "Keep honoring the small habits that helped you feel steady right now.",
      "Notice how calm strength feels inside your body — let it linger.",
    ],
    actionTip: "Carry this quiet pace into whatever comes next today.",
  },
  hopeful: {
    headline: "Hold onto that bright spark!",
    phrases: [
      "Every hopeful check-in builds proof inside your Timeline that heavy weeks always lift.",
      "Celebrate small wins openly — joy doesn't have to wait for perfection.",
      "Share this warmth with a student circle or bookmark it for yourself later.",
    ],
    actionTip: "Notice what sparked this lightness so you can revisit it anytime.",
  },
};

const DEMO_SCENARIOS: Array<{
  label: string;
  mood: MoodId;
  tags: string[];
  note: string;
}> = [
  {
    label: "Demo: Exam Anxiety",
    mood: "anxious",
    tags: ["academics", "sleep"],
    note: "Finals are three days away and my heart is racing — trying to settle down and take one topic at a time.",
  },
  {
    label: "Demo: Overwhelmed Week",
    mood: "overwhelmed",
    tags: ["academics", "finances"],
    note: "Too many deadlines overlapping at once. Logging this so I remember to pause and breathe.",
  },
  {
    label: "Demo: Drained & Tired",
    mood: "drained",
    tags: ["sleep", "health"],
    note: "Didn't sleep well last night and energy is very low today — giving myself permission to rest.",
  },
];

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
  userId?: string;
  moods?: MoodDescriptor[];
  tags?: ContextTag[];
  recentCheckInsCount?: number;
  onSaved?: (checkIn: CheckIn) => void;
  onMoodPreview?: (mood: MoodId | null) => void;
  onOpenTimeline?: () => void;
}

export function MoodCheckInPanel({
  userId,
  moods = DEFAULT_MOODS,
  tags = DEFAULT_TAGS,
  recentCheckInsCount = 0,
  onSaved,
  onMoodPreview,
  onOpenTimeline,
}: MoodCheckInPanelProps) {
  const { notify } = useToast();
  const noteId = useId();
  const noteErrorId = useId();

  const [selectedMood, setSelectedMood] = useState<MoodId | null>(null);
  const [energy, setEnergy] = useState<number>(3);
  const [stress, setStress] = useState<number>(3);
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [note, setNote] = useState("");
  const [promptIdx, setPromptIdx] = useState(0);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [noteTouched, setNoteTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSavedMood, setLastSavedMood] = useState<string | null>(null);
  const [showAi, setShowAi] = useState(true);

  // Uplift Pop-up & 60s Breathing Reset Timer state after saving check-in
  const [upliftMood, setUpliftMood] = useState<MoodId | null>(null);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [resetSeconds, setResetSeconds] = useState(60);
  const [resetRunning, setResetRunning] = useState(false);

  React.useEffect(() => {
    if (!resetRunning || !upliftMood) return;
    if (resetSeconds <= 0) {
      setResetRunning(false);
      return;
    }
    const timer = window.setTimeout(() => setResetSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resetRunning, resetSeconds, upliftMood]);

  const moodMissing = attemptedSubmit && !selectedMood;
  const noteTooLong = note.trim().length > 600;
  const showNoteError = (noteTouched || attemptedSubmit) && noteTooLong;

  const chooseMood = (moodId: MoodId) => {
    setSelectedMood(moodId);
    onMoodPreview?.(moodId);
  };

  const applyDemoScenario = (scenario: (typeof DEMO_SCENARIOS)[number]) => {
    setSelectedMood(scenario.mood);
    setSelectedTags(new Set(scenario.tags));
    setNote(scenario.note);
    setAttemptedSubmit(false);
    setNoteTouched(false);
    onMoodPreview?.(scenario.mood);
    notify(`Loaded "${scenario.label}" — click Lock in check-in to test the uplifting pop-up & Timeline.`, "info");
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
          userId: userId || undefined,
          mood: selectedMood,
          energy,
          stress,
          tags: Array.from(selectedTags),
          note: note.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error || "Unable to save check-in");
      }

      const savedCheckIn = json.data as CheckIn;
      const savedLabel =
        moods.find((m) => m.id === selectedMood)?.label ?? selectedMood;
      setLastSavedMood(savedLabel);
      setPhraseIndex(0);
      setResetSeconds(60);
      setResetRunning(false);
      setUpliftMood(selectedMood);
      setNote("");
      setEnergy(3);
      setStress(3);
      setSelectedTags(new Set());
      setSelectedMood(null);
      setAttemptedSubmit(false);
      setNoteTouched(false);
      onSaved?.(savedCheckIn);
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not save check-in",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const upliftData = upliftMood ? UPLIFTING_MESSAGES[upliftMood] : null;
  const activePhrase = upliftData
    ? upliftData.phrases[phraseIndex % upliftData.phrases.length]
    : "";

  return (
    <div className="ms-tabpanel-surface space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-accent font-semibold mb-1">
            Pulse Resonance · Daily Check-in
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-ink">
            How is your inner bandwidth feeling right now?
          </h2>
          <p className="text-sm text-ink-muted mt-1 max-w-prose">
            Every check-in saves to your account timeline and brings up
            custom uplifting encouragement when things feel heavy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAi((prev) => !prev)}
            aria-pressed={showAi}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              showAi
                ? "border-accent bg-accent text-accent-contrast"
                : "border-border-strong bg-surface-elevated text-ink hover:border-accent"
            }`}
          >
            <Bot className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showAi ? "Hide Support AI" : "Open Support AI"}</span>
          </button>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-support/30 bg-support-soft px-3.5 py-1.5 text-xs font-semibold text-support">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            End-to-End Private Alias Storage
          </span>
        </div>
      </div>

      {/* 1-Click Check-in Demo Scenarios */}
      <div className="rounded-2xl border border-border bg-surface-subtle/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
          <Wand2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          Try a live check-in demo:
        </span>
        <div className="flex flex-wrap gap-2">
          {DEMO_SCENARIOS.map((sc) => (
            <button
              key={sc.label}
              type="button"
              onClick={() => applyDemoScenario(sc)}
              className="rounded-full border border-border-strong bg-surface-elevated px-3 py-1 text-xs font-semibold text-accent hover:bg-accent hover:text-accent-contrast transition-colors cursor-pointer"
            >
              {sc.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {lastSavedMood ? (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-support/35 bg-support-soft px-4 py-3 text-sm text-ink"
          >
            <span className="inline-flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-support shrink-0" aria-hidden="true" />
              Added “{lastSavedMood}” to your account timeline.
            </span>
            <div className="flex items-center gap-3">
              {onOpenTimeline ? (
                <button
                  type="button"
                  onClick={onOpenTimeline}
                  className="text-xs font-bold text-accent hover:underline cursor-pointer"
                >
                  Open Timeline →
                </button>
              ) : (
                <Link
                  href="/growth"
                  className="text-xs font-bold text-accent hover:underline"
                >
                  Open Timeline →
                </Link>
              )}
              <button
                type="button"
                onClick={() => setLastSavedMood(null)}
                className="text-xs font-semibold text-support hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className={`grid grid-cols-1 ${showAi ? "xl:grid-cols-12" : ""} gap-6 items-start`}>
        <form
          onSubmit={handleSubmit}
          noValidate
          className={`${showAi ? "xl:col-span-7" : ""} space-y-6`}
        >
          <fieldset className="border-0 p-0 m-0">
            <legend className="text-sm font-semibold text-ink mb-3">
              1. Tune your current mood signal
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-border bg-surface-subtle/60 p-4">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-ink mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-support" aria-hidden="true" />
                  Energy level
                </span>
                <span className="font-mono text-support ms-tabular">{energy}/5</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={energy === val}
                    onClick={() => setEnergy(val)}
                    className={`min-h-[36px] rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      energy === val
                        ? "border-support bg-support text-white"
                        : "border-border bg-surface-elevated text-ink-muted hover:text-ink"
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-ink mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                  Stress load
                </span>
                <span className="font-mono text-amber-600 ms-tabular">{stress}/5</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={stress === val}
                    onClick={() => setStress(val)}
                    className={`min-h-[36px] rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      stress === val
                        ? "border-amber-500 bg-amber-500 text-white"
                        : "border-border bg-surface-elevated text-ink-muted hover:text-ink"
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <fieldset className="border-0 p-0 m-0">
            <legend className="text-sm font-semibold text-ink mb-3">
              2. Context vectors{" "}
              <span className="font-normal text-ink-muted">(optional)</span>
            </legend>
            <div className="flex flex-wrap gap-2">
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
                placeholder="Write a calm reflection. Encrypted at rest before saving to your private cloud account."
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
            <p className="max-w-sm text-xs leading-relaxed text-ink-muted inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-support shrink-0" aria-hidden="true" />
              <span>End-to-End Private Alias Storage · Encrypted at rest in cloud Postgres.</span>
            </p>

            <button
              type="submit"
              disabled={saving}
              className="ms-shimmer-btn min-h-[46px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-teal-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-card hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer ms-tactile shrink-0"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? "Saving & uplifting..." : "Save this check-in"}</span>
            </button>
          </div>
        </form>

        {/* Check-in Integrated Support AI Chatbot */}
        {showAi ? (
          <div className="xl:col-span-5">
            <SupportAiChat
              selectedMood={selectedMood}
              selectedTags={Array.from(selectedTags)}
              recentCheckInsCount={recentCheckInsCount}
              onApplyToCheckIn={(draft) => {
                setSelectedMood(draft.mood);
                setSelectedTags(new Set(draft.tags));
                setNote(draft.note);
                setAttemptedSubmit(false);
                onMoodPreview?.(draft.mood);
              }}
            />
          </div>
        ) : null}
      </div>

      {/* Mood Uplift & Motivational Pop-up Modal */}
      <ModalDialog
        open={Boolean(upliftMood && upliftData)}
        onClose={() => {
          setResetRunning(false);
          setUpliftMood(null);
        }}
        titleId="uplift-modal-title"
        descriptionId="uplift-modal-desc"
        title={upliftData?.headline ?? "Gentle uplift for you"}
        subtitle="Saved privately to your encrypted cloud timeline."
      >
        {upliftData ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-border-strong bg-gradient-to-br from-accent-soft via-surface-elevated to-support-soft/60 p-5 space-y-3 shadow-soft">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider font-semibold text-accent">
                  <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                  Warm Uplift Note
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPhraseIndex((idx) => (idx + 1) % upliftData.phrases.length)
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  <span>Another phrase</span>
                </button>
              </div>
              <p className="text-base sm:text-lg font-bold text-ink leading-snug">
                “{activePhrase}”
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface-subtle/70 p-4 text-sm text-ink-muted space-y-3">
              <div>
                <strong className="text-ink">Tailored micro-action right now:</strong>{" "}
                {upliftData.actionTip}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-accent ms-tabular">
                    {resetSeconds === 0 ? "Reset complete" : `${resetSeconds}s guided exhale timer`}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setResetRunning((r) => !r)}
                    className="min-h-[34px] px-3 py-1 rounded-lg bg-accent text-accent-contrast text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {resetRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{resetRunning ? "Pause" : "Start 60s reset"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResetRunning(false);
                      setResetSeconds(60);
                    }}
                    aria-label="Reset 60 second timer"
                    className="min-h-[34px] min-w-[34px] rounded-lg border border-border bg-surface grid place-items-center text-ink-muted hover:text-ink cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => {
                  setUpliftMood(null);
                  setShowAi(true);
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-border-strong bg-surface text-xs sm:text-sm font-semibold text-ink inline-flex items-center gap-1.5 hover:border-accent cursor-pointer"
              >
                <Bot className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Talk to Support AI</span>
              </button>

              <div className="flex items-center gap-2">
                {onOpenTimeline ? (
                  <button
                    type="button"
                    onClick={() => {
                      setUpliftMood(null);
                      onOpenTimeline();
                    }}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-accent text-accent-contrast text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-accent-hover cursor-pointer"
                  >
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>View in Timeline</span>
                  </button>
                ) : (
                  <Link
                    href="/growth"
                    onClick={() => setUpliftMood(null)}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-accent text-accent-contrast text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-accent-hover no-underline"
                  >
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>View in Timeline</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </ModalDialog>
    </div>
  );
}
