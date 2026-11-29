"use client";

import React, { useId, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Clock,
  ShieldCheck,
  Share2,
  Wind,
  Waves,
  Anchor,
  SunMedium,
  BatteryLow,
  CloudRain,
  Activity,
  Wand2,
} from "lucide-react";
import { ModalDialog } from "@/components/modal-dialog";
import { SpotlightCard } from "@/components/spotlight-card";
import { useToast } from "@/components/toast-region";
import type { CheckIn, MoodDescriptor, MoodId } from "@/types";

const MOOD_META: Record<
  MoodId,
  { label: string; icon: React.ElementType; badgeClass: string; level: number }
> = {
  hopeful: { label: "Hopeful", icon: SunMedium, badgeClass: "bg-violet-500/12 text-violet-700", level: 82 },
  grounded: { label: "Grounded", icon: Anchor, badgeClass: "bg-emerald-500/12 text-emerald-700", level: 74 },
  restless: { label: "Restless", icon: Waves, badgeClass: "bg-amber-500/12 text-amber-700", level: 48 },
  anxious: { label: "Anxious", icon: CloudRain, badgeClass: "bg-indigo-500/12 text-indigo-700", level: 40 },
  drained: { label: "Drained", icon: BatteryLow, badgeClass: "bg-sky-500/12 text-sky-700", level: 32 },
  overwhelmed: { label: "Overwhelmed", icon: Wind, badgeClass: "bg-rose-500/12 text-rose-700", level: 22 },
};

function formatCalmDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recently";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

interface TimelinePanelProps {
  userId?: string;
  checkIns?: CheckIn[];
  moods?: MoodDescriptor[];
  onAddedDemo?: (entries: CheckIn[]) => void;
}

export function TimelinePanel({
  userId,
  checkIns: propCheckIns,
  onAddedDemo,
}: TimelinePanelProps) {
  const { notify } = useToast();
  const consentSwitchId = useId();
  const waveGradId = useId();

  const [localCheckIns, setLocalCheckIns] = useState<CheckIn[]>(propCheckIns ?? []);
  const [moodFilter, setMoodFilter] = useState<MoodId | "all">("all");
  const [shareOpen, setShareOpen] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [seedingDemo, setSeedingDemo] = useState(false);

  React.useEffect(() => {
    if (propCheckIns) {
      setLocalCheckIns(propCheckIns);
      return;
    }
    fetch("/api/check-ins")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data?.checkIns) {
          setLocalCheckIns(json.data.checkIns);
        }
      })
      .catch(() => {});
  }, [propCheckIns]);

  const entries = propCheckIns ?? localCheckIns;

  const filteredEntries = useMemo(() => {
    if (moodFilter === "all") return entries;
    return entries.filter((entry) => entry.mood === moodFilter);
  }, [entries, moodFilter]);

  const wavePoints = useMemo(() => {
    const recent = [...entries].slice(0, 8).reverse();
    if (recent.length === 0) return "";
    const width = 560;
    const height = 90;
    return recent
      .map((item, idx) => {
        const x =
          recent.length === 1
            ? width / 2
            : (idx / (recent.length - 1)) * (width - 28) + 14;
        const level = MOOD_META[item.mood]?.level ?? 55;
        const y = height - (level / 100) * (height - 24) - 12;
        return `${x},${y}`;
      })
      .join(" ");
  }, [entries]);

  const handleSeedDemoTimeline = async () => {
    setSeedingDemo(true);
    const samples: Array<{ mood: MoodId; tags: string[]; note: string }> = [
      {
        mood: "anxious",
        tags: ["academics", "sleep"],
        note: "Demo entry: Felt anxious before mock test — used slow exhales.",
      },
      {
        mood: "grounded",
        tags: ["health"],
        note: "Demo entry: Walked outdoors for 15 minutes and felt steadier.",
      },
      {
        mood: "hopeful",
        tags: ["social"],
        note: "Demo entry: Had an honest chat in a student circle.",
      },
    ];
    try {
      const created: CheckIn[] = [];
      for (const s of samples) {
        const res = await fetch("/api/check-ins", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: userId || undefined, ...s }),
        });
        const json = await res.json();
        if (res.ok && json.success && json.data) {
          created.push(json.data as CheckIn);
        }
      }
      const merged = [...created.reverse(), ...entries];
      setLocalCheckIns(merged);
      onAddedDemo?.(merged);
      notify("Loaded 3 sample reflections into your account timeline.", "success");
    } catch {
      notify("Could not add demo reflections.", "error");
    } finally {
      setSeedingDemo(false);
    }
  };

  const handleConfirmShare = () => {
    if (!consentChecked) return;
    const summary = entries.slice(0, 5).map((entry) => {
      const mood = MOOD_META[entry.mood]?.label ?? entry.mood;
      return [`${new Date(entry.createdAt).toLocaleString()} — ${mood}`, entry.tags.length ? `Context: ${entry.tags.join(", ")}` : "", entry.note ? `Note: ${entry.note}` : ""].filter(Boolean).join("\n");
    }).join("\n\n");
    const blob = new Blob([`VoidSouls check-in summary\n\n${summary}\n\nThis file was created on your device. It has not been sent to anyone.`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "voidsouls-check-in-summary.txt";
    link.click();
    URL.revokeObjectURL(url);
    setShareOpen(false);
    setConsentChecked(false);
    notify("Summary downloaded to this device. Nothing was sent.", "success");
  };

  return (
    <div className="ms-tabpanel-surface space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-accent font-semibold mb-1">
            Resonance Spectrum
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-ink">
            Your account timeline
          </h2>
          <p className="text-sm text-ink-muted mt-1 max-w-prose">
            All check-ins saved under your signed-in account appear right here —
            no streaks or guilt.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={seedingDemo}
            onClick={() => void handleSeedDemoTimeline()}
            className="min-h-[42px] px-3.5 py-2 rounded-xl border border-border bg-accent-soft text-accent text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-accent hover:text-accent-contrast transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{seedingDemo ? "Loading..." : "Load demo timeline"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShareOpen(true)}
            disabled={entries.length === 0}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-border-strong bg-surface-elevated text-ink text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:border-accent transition-colors disabled:opacity-50 cursor-pointer ms-tactile shrink-0"
          >
            <Share2 className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>Download summary</span>
          </button>
        </div>
      </div>

      {entries.length > 0 ? (
        <div className="rounded-2xl border border-border bg-surface-elevated p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-ink">
              <Activity className="h-4 w-4 text-accent" aria-hidden="true" />
              Recent emotional wave ({Math.min(entries.length, 8)} entries)
            </span>
            <span className="font-mono text-[11px] text-ink-soft">
              Demo data · local JSON storage
            </span>
          </div>
          <svg
            viewBox="0 0 560 90"
            className="w-full h-24 overflow-visible"
            role="img"
            aria-label="Visual wave of recent mood states"
          >
            <defs>
              <linearGradient id={waveGradId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7c3aed" />
                <stop offset="50%" stopColor="#0891b2" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
            </defs>
            {wavePoints ? (
              <motion.polyline
                fill="none"
                stroke={`url(#${waveGradId})`}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={wavePoints}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              />
            ) : null}
          </svg>
        </div>
      ) : null}

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Filter timeline entries by mood"
      >
        <button
          type="button"
          aria-pressed={moodFilter === "all"}
          onClick={() => setMoodFilter("all")}
          className={`min-h-[36px] px-3.5 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
            moodFilter === "all"
              ? "bg-accent text-accent-contrast border-accent"
              : "bg-surface-elevated border-border text-ink-muted hover:text-ink"
          }`}
        >
          All ({entries.length})
        </button>
        {(Object.keys(MOOD_META) as MoodId[]).map((mId) => {
          const meta = MOOD_META[mId];
          const Icon = meta.icon;
          const active = moodFilter === mId;
          return (
            <button
              key={mId}
              type="button"
              aria-pressed={active}
              onClick={() => setMoodFilter(mId)}
              className={`min-h-[36px] px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer inline-flex items-center gap-1.5 ${
                active
                  ? "bg-accent text-accent-contrast border-accent"
                  : "bg-surface-elevated border-border text-ink-muted hover:text-ink"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{meta.label}</span>
            </button>
          );
        })}
      </div>

      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong p-8 text-center space-y-3">
          <p className="text-sm text-ink-muted">
            No check-ins logged yet under this filter. Log one in Mood Check-in
            or load the 3 demo reflections above.
          </p>
        </div>
      ) : (
        <ol className="space-y-3 list-none p-0 m-0">
          {filteredEntries.map((item, idx) => {
            const meta = MOOD_META[item.mood] ?? MOOD_META.grounded;
            const Icon = meta.icon;
            return (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.04, 0.25), duration: 0.3 }}
              >
                <SpotlightCard
                  tilt={false}
                  className="rounded-2xl border border-border bg-surface-elevated p-4 flex flex-col gap-2.5 shadow-soft"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2.5 font-semibold text-sm text-ink">
                      <span
                        className={`h-8 w-8 rounded-xl grid place-items-center ${meta.badgeClass}`}
                        aria-hidden="true"
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span>{meta.label}</span>
                    </span>
                    <time
                      dateTime={item.createdAt}
                      className="ms-tabular inline-flex items-center gap-1.5 text-xs text-ink-soft"
                    >
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatCalmDate(item.createdAt)}
                    </time>
                  </div>

                  {item.note ? (
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {item.note}
                    </p>
                  ) : null}

                  {item.tags.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-ink-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </SpotlightCard>
              </motion.li>
            );
          })}
        </ol>
      )}

      <ModalDialog
        open={shareOpen}
        onClose={() => {
          setShareOpen(false);
          setConsentChecked(false);
        }}
        titleId="consent-share-title"
        descriptionId="consent-share-desc"
        title="Download a check-in summary"
        subtitle="Create a text file on this device to bring to a support conversation. Nothing is sent from this demo."
      >
        <div className="space-y-5">
          <div className="rounded-xl border border-border bg-surface-subtle/80 p-4 text-sm text-ink-muted space-y-2">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <ShieldCheck className="h-4 w-4 text-support" aria-hidden="true" />
              <span>Summary included ({entries.slice(0, 5).length} check-ins)</span>
            </div>
            <p className="text-xs leading-relaxed">
              Includes moods, context tags, and notes from your five latest
              check-ins. Review the file before sharing it yourself.
            </p>
          </div>

          <label
            htmlFor={consentSwitchId}
            className="flex items-start gap-3 cursor-pointer"
          >
            <input
              id={consentSwitchId}
              type="checkbox"
              role="switch"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="ms-switch mt-0.5"
            />
            <span className="text-sm text-ink">
              I understand the file may include personal notes and want to
              download it to this device.
            </span>
          </label>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
            <button
              type="button"
              onClick={() => {
                setShareOpen(false);
                setConsentChecked(false);
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-border bg-surface text-sm font-medium text-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!consentChecked}
              onClick={handleConfirmShare}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-accent text-accent-contrast text-sm font-semibold hover:bg-accent-hover disabled:opacity-45 cursor-pointer"
            >
              Download summary
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
