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
  Award,
  Tags,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { ModalDialog } from "@/components/modal-dialog";
import { SpotlightCard } from "@/components/spotlight-card";
import { useToast } from "@/components/toast-region";
import type { CheckIn, JournalEntryRecord, MoodDescriptor, MoodId } from "@/types";

const MOOD_META: Record<
  MoodId,
  { label: string; icon: React.ElementType; badgeClass: string; level: number }
> = {
  hopeful: { label: "Hopeful", icon: SunMedium, badgeClass: "bg-violet-500/12 text-violet-700", level: 85 },
  grounded: { label: "Grounded", icon: Anchor, badgeClass: "bg-emerald-500/12 text-emerald-700", level: 76 },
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
  journalEntries?: JournalEntryRecord[];
  moods?: MoodDescriptor[];
  onAddedDemo?: (entries: CheckIn[]) => void;
}

export function TimelinePanel({
  checkIns: propCheckIns,
  journalEntries: propJournals,
}: TimelinePanelProps) {
  const { notify } = useToast();
  const consentSwitchId = useId();
  const waveGradId = useId();

  const [localCheckIns, setLocalCheckIns] = useState<CheckIn[]>(propCheckIns ?? []);
  const [localJournals, setLocalJournals] = useState<JournalEntryRecord[]>(propJournals ?? []);
  const [moodFilter, setMoodFilter] = useState<MoodId | "all">("all");
  const [shareOpen, setShareOpen] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);

  React.useEffect(() => {
    if (propCheckIns) {
      setLocalCheckIns(propCheckIns);
    } else {
      fetch("/api/check-ins")
        .then((r) => r.json())
        .then((json) => {
          if (json.success && json.data?.checkIns) {
            setLocalCheckIns(json.data.checkIns);
          }
        })
        .catch(() => {});
    }

    if (propJournals) {
      setLocalJournals(propJournals);
    } else {
      fetch("/api/journal")
        .then((r) => r.json())
        .then((json) => {
          if (json.success && Array.isArray(json.data)) {
            setLocalJournals(json.data);
          }
        })
        .catch(() => {});
    }
  }, [propCheckIns, propJournals]);

  const entries = propCheckIns ?? localCheckIns;
  const journals = propJournals ?? localJournals;

  const filteredEntries = useMemo(() => {
    if (moodFilter === "all") return entries;
    return entries.filter((entry) => entry.mood === moodFilter);
  }, [entries, moodFilter]);

  const chartSeries = useMemo(() => {
    const recent = [...entries].slice(0, 10).reverse();
    if (recent.length === 0) return { moodPoints: "", stressPoints: "", items: [] as CheckIn[] };
    const width = 560;
    const height = 104;
    const moodPoints = recent
      .map((item, idx) => {
        const x = recent.length === 1 ? width / 2 : (idx / (recent.length - 1)) * (width - 28) + 14;
        const level = MOOD_META[item.mood]?.level ?? 55;
        const y = height - (level / 100) * (height - 24) - 12;
        return `${x},${y}`;
      })
      .join(" ");
    const stressPoints = recent
      .map((item, idx) => {
        const x = recent.length === 1 ? width / 2 : (idx / (recent.length - 1)) * (width - 28) + 14;
        const stressPct = ((item.stress ?? 3) / 5) * 100;
        const y = height - (stressPct / 100) * (height - 24) - 12;
        return `${x},${y}`;
      })
      .join(" ");
    return { moodPoints, stressPoints, items: recent };
  }, [entries]);

  const triggerBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of entries) {
      for (const tag of entry.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    for (const j of journals) {
      if (j.aiReflection?.triggers) {
        for (const t of j.aiReflection.triggers) {
          counts.set(t, (counts.get(t) ?? 0) + 1);
        }
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [entries, journals]);

  const milestones = useMemo(() => {
    const list: Array<{ title: string; detail: string; unlocked: boolean }> = [
      {
        title: "First Honest Pause",
        detail: "Logged at least 1 real check-in or journal reflection.",
        unlocked: entries.length + journals.length >= 1,
      },
      {
        title: "Pattern Spotter",
        detail: "Used AI Journal Reflection to reframe an emotional trigger.",
        unlocked: journals.some((j) => Boolean(j.aiReflection)),
      },
      {
        title: "Grounded Return",
        detail: "Experienced a Grounded or Hopeful state after heavy stress.",
        unlocked: entries.some((e) => e.mood === "grounded" || e.mood === "hopeful"),
      },
      {
        title: "Steady Self-Awareness",
        detail: "Built 5+ encrypted entries across check-ins & private journal.",
        unlocked: entries.length + journals.length >= 5,
      },
    ];
    return list;
  }, [entries, journals]);

  const handleConfirmShare = () => {
    if (!consentChecked) return;
    const summary = entries
      .slice(0, 8)
      .map((entry) => {
        const mood = MOOD_META[entry.mood]?.label ?? entry.mood;
        return [
          `${new Date(entry.createdAt).toLocaleString()} — ${mood} (Energy ${entry.energy ?? 3}/5 · Stress ${entry.stress ?? 3}/5)`,
          entry.tags.length ? `Triggers: ${entry.tags.join(", ")}` : "",
          entry.note ? `Note: ${entry.note}` : "",
        ]
          .filter(Boolean)
          .join("\n");
      })
      .join("\n\n");
    const blob = new Blob(
      [
        `VoidSouls Private Mood & Growth Summary\n\n${summary}\n\nGenerated locally on your device.`,
      ],
      { type: "text/plain;charset=utf-8" }
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "voidsouls-mood-summary.txt";
    link.click();
    URL.revokeObjectURL(url);
    setShareOpen(false);
    setConsentChecked(false);
    notify("Summary downloaded to your device.", "success");
  };

  return (
    <div className="ms-tabpanel-surface space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-accent font-semibold mb-1">
            Mood &amp; Growth Analytics
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-ink">
            Your emotional timeline &amp; milestones
          </h2>
          <p className="text-sm text-ink-muted mt-1 max-w-prose">
            Live mood &amp; stress trends pulled from your encrypted cloud check-ins and journal — zero toxic streaks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShareOpen(true)}
          disabled={entries.length === 0}
          className="min-h-[42px] px-4 py-2 rounded-xl border border-border-strong bg-surface-elevated text-ink text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:border-accent transition-colors disabled:opacity-50 cursor-pointer ms-tactile shrink-0"
        >
          <Share2 className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>Export summary</span>
        </button>
      </div>

      {/* Analytics Row: Trend Chart + Trigger Frequency + Positive Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl border border-border bg-surface-elevated p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-ink">
              <Activity className="h-4 w-4 text-accent" aria-hidden="true" />
              Mood Clarity vs Stress Trend ({chartSeries.items.length} check-ins)
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-support font-semibold">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Cloud Encrypted Sync
            </span>
          </div>

          {chartSeries.items.length > 0 ? (
            <>
              <svg
                viewBox="0 0 560 104"
                className="w-full h-28 overflow-visible"
                role="img"
                aria-label="Mood clarity and stress trend chart"
              >
                <defs>
                  <linearGradient id={waveGradId} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="50%" stopColor="#0891b2" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
                <polyline
                  fill="none"
                  stroke="#f59e0b"
                  strokeOpacity="0.65"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  points={chartSeries.stressPoints}
                />
                <motion.polyline
                  fill="none"
                  stroke={`url(#${waveGradId})`}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={chartSeries.moodPoints}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.85, ease: "easeOut" }}
                />
              </svg>
              <div className="flex flex-wrap items-center gap-4 text-[11px] text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                  Emotional Clarity
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-3 bg-amber-500" />
                  Stress Load
                </span>
              </div>
            </>
          ) : (
            <p className="text-xs text-ink-muted py-6 text-center">
              Save your first mood check-in to plot your trend line.
            </p>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-border bg-surface-elevated p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink">
            <Tags className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>Recurring triggers ({triggerBreakdown.length})</span>
          </div>
          {triggerBreakdown.length === 0 ? (
            <p className="text-xs text-ink-muted py-4">
              Select context tags during check-ins or run AI reflection in your journal to spot patterns here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {triggerBreakdown.map(([tag, count]) => {
                const max = triggerBreakdown[0][1] || 1;
                const widthPct = Math.max(18, Math.round((count / max) * 100));
                return (
                  <div key={tag} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-ink capitalize">{tag}</span>
                      <span className="font-mono text-ink-soft ms-tabular">{count}×</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-surface-subtle overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-600 to-teal-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recovery Milestones (No Toxic Streaks) */}
      <div className="rounded-2xl border border-border bg-surface-subtle/60 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-ink">
            <Award className="h-4 w-4 text-support" aria-hidden="true" />
            Positive Recovery Milestones (Never expires, zero streaks)
          </span>
          <span className="font-mono text-[11px] text-ink-soft ms-tabular">
            {milestones.filter((m) => m.unlocked).length}/{milestones.length} unlocked
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {milestones.map((m) => (
            <div
              key={m.title}
              className={`rounded-xl border p-3 space-y-1 transition-colors ${
                m.unlocked
                  ? "border-support/35 bg-support-soft/60 text-ink"
                  : "border-border bg-surface-elevated/60 text-ink-soft opacity-75"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold">{m.title}</span>
                {m.unlocked ? <Sparkles className="h-3.5 w-3.5 text-support shrink-0" /> : null}
              </div>
              <p className="text-[11px] leading-snug text-ink-muted">{m.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter timeline entries by mood">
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
          All check-ins ({entries.length})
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
        <div className="rounded-2xl border border-dashed border-border-strong p-8 text-center">
          <p className="text-sm text-ink-muted">
            No check-ins logged under this filter yet.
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
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-2 font-semibold text-sm text-ink">
                        <span
                          className={`h-8 w-8 rounded-xl grid place-items-center ${meta.badgeClass}`}
                          aria-hidden="true"
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span>{meta.label}</span>
                      </span>
                      <span className="font-mono text-[11px] rounded-full bg-surface-subtle px-2.5 py-0.5 text-ink-muted ms-tabular">
                        Energy {item.energy ?? 3}/5 · Stress {item.stress ?? 3}/5
                      </span>
                    </div>
                    <time
                      dateTime={item.createdAt}
                      className="ms-tabular inline-flex items-center gap-1.5 text-xs text-ink-soft"
                    >
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatCalmDate(item.createdAt)}
                    </time>
                  </div>

                  {item.note ? (
                    <p className="text-sm text-ink-muted leading-relaxed">{item.note}</p>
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

      {/* Encrypted Journal Highlights */}
      {journals.length > 0 ? (
        <section className="pt-4 border-t border-border space-y-3">
          <h3 className="text-sm font-bold text-ink inline-flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-accent" aria-hidden="true" />
            Recent Encrypted Journal Highlights ({journals.slice(0, 3).length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {journals.slice(0, 3).map((j) => (
              <div
                key={j.id}
                className="rounded-2xl border border-border bg-surface-elevated p-4 space-y-2 shadow-soft"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-ink truncate">{j.title}</span>
                  <span className="text-[10px] font-mono text-support shrink-0">AES-256</span>
                </div>
                <p className="text-xs text-ink-muted line-clamp-2">{j.content}</p>
                {j.aiReflection ? (
                  <p className="text-[11px] font-medium text-accent">
                    Pattern: {j.aiReflection.distortion}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <ModalDialog
        open={shareOpen}
        onClose={() => {
          setShareOpen(false);
          setConsentChecked(false);
        }}
        titleId="consent-share-title"
        descriptionId="consent-share-desc"
        title="Download your mood & growth summary"
        subtitle="Create a clean summary text file on your device to review or bring to a counselling session."
      >
        <div className="space-y-5">
          <div className="rounded-xl border border-border bg-surface-subtle/80 p-4 text-sm text-ink-muted space-y-2">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <ShieldCheck className="h-4 w-4 text-support" aria-hidden="true" />
              <span>Summary includes {entries.slice(0, 8).length} recent check-ins</span>
            </div>
            <p className="text-xs leading-relaxed">
              Includes moods, energy/stress levels, triggers, and decrypted notes. Generated locally on your device.
            </p>
          </div>

          <label htmlFor={consentSwitchId} className="flex items-start gap-3 cursor-pointer">
            <input
              id={consentSwitchId}
              type="checkbox"
              role="switch"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="ms-switch mt-0.5"
            />
            <span className="text-sm text-ink">
              I want to export this summary file to my device.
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
