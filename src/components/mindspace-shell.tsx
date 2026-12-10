"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  Sparkles,
  Users,
  Clock,
  HeartHandshake,
  Shield,
  Orbit,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  MessageSquareHeart,
  Bot,
} from "lucide-react";
import {
  VoidSoulsLogo,
  GitHubBrandIcon,
  InstagramBrandIcon,
} from "@/components/voidsouls-logo";
import { AuraResonanceCanvas } from "@/components/aura-resonance-canvas";
import { SpotlightCard } from "@/components/spotlight-card";
import { MoodCheckInPanel } from "@/components/mood-checkin-panel";
import { CirclesPanel } from "@/components/circles-panel";
import { TimelinePanel } from "@/components/timeline-panel";
import { CarePanel } from "@/components/care-panel";
import { FeedbackPanel } from "@/components/feedback-panel";
import type {
  CareTier,
  CheckIn,
  Circle,
  CirclePost,
  ContextTag,
  CrisisResource,
  FeedbackEntry,
  JournalEntryRecord,
  MoodDescriptor,
  MoodId,
  SessionUser,
} from "@/types";

type TabId = "check-in" | "circles" | "timeline" | "care" | "feedback";

interface MindSpaceShellProps {
  session?: SessionUser | null;
  initialCheckIns: CheckIn[];
  initialCircles: Circle[];
  initialCirclePosts?: CirclePost[];
  initialJournals?: JournalEntryRecord[];
  initialFeedback?: FeedbackEntry[];
  moods: MoodDescriptor[];
  tags: ContextTag[];
  careTiers: CareTier[];
  crisisResources: CrisisResource[];
}

const TABS: Array<{ id: TabId; label: string; icon: React.ElementType }> = [
  { id: "check-in", label: "Mood Check-in", icon: Sparkles },
  { id: "circles", label: "Student Circles", icon: Users },
  { id: "timeline", label: "Timeline", icon: Clock },
  { id: "care", label: "Care & Demos", icon: HeartHandshake },
  { id: "feedback", label: "Feedback", icon: MessageSquareHeart },
];

const MOOD_BAR_COLORS: Record<MoodId, { label: string; bgClass: string }> = {
  grounded: { label: "Grounded", bgClass: "bg-emerald-500" },
  hopeful: { label: "Hopeful", bgClass: "bg-violet-500" },
  restless: { label: "Restless", bgClass: "bg-amber-500" },
  anxious: { label: "Anxious", bgClass: "bg-indigo-500" },
  drained: { label: "Drained", bgClass: "bg-sky-500" },
  overwhelmed: { label: "Overwhelmed", bgClass: "bg-rose-500" },
};

const GITHUB_URL = "https://github.com/Adityaparmar95";
const INSTAGRAM_URL =
  "https://www.instagram.com/adityaparmar.95?fqnt=MnlmcXVzZ2R5dTJy";

export function MindSpaceShell({
  session = null,
  initialCheckIns,
  initialCircles,
  initialCirclePosts = [],
  initialJournals = [],
  initialFeedback = [],
  moods,
  tags,
  careTiers,
  crisisResources,
}: MindSpaceShellProps) {
  const baseId = useId();
  const workspaceRef = useRef<HTMLElement>(null);

  const [activeTab, setActiveTab] = useState<TabId>("check-in");
  const [checkIns, setCheckIns] = useState<CheckIn[]>(initialCheckIns);
  const [circles, setCircles] = useState<Circle[]>(initialCircles);
  const [previewMood, setPreviewMood] = useState<MoodId>(
    initialCheckIns[0]?.mood ?? "grounded"
  );

  // Interactive 60-second Calm Anchor timer right inside Bento telemetry dock
  const [anchorSeconds, setAnchorSeconds] = useState(60);
  const [anchorRunning, setAnchorRunning] = useState(false);

  useEffect(() => {
    if (!anchorRunning) return;
    if (anchorSeconds <= 0) {
      setAnchorRunning(false);
      return;
    }
    const id = window.setTimeout(() => {
      setAnchorSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [anchorRunning, anchorSeconds]);

  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    "check-in": null,
    circles: null,
    timeline: null,
    care: null,
    feedback: null,
  });

  const panelRefs = useRef<Record<TabId, HTMLDivElement | null>>({
    "check-in": null,
    circles: null,
    timeline: null,
    care: null,
    feedback: null,
  });

  useEffect(() => {
    const cleanups: Array<() => void> = [];
    (Object.keys(panelRefs.current) as TabId[]).forEach((tabId) => {
      const el = panelRefs.current[tabId];
      if (!el) return;
      if (tabId !== activeTab) {
        el.setAttribute("hidden", "until-found");
      } else {
        el.removeAttribute("hidden");
      }
      const onBeforeMatch = () => setActiveTab(tabId);
      el.addEventListener("beforematch", onBeforeMatch);
      cleanups.push(() => el.removeEventListener("beforematch", onBeforeMatch));
    });
    return () => cleanups.forEach((fn) => fn());
  }, [activeTab]);

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % TABS.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = TABS.length - 1;
    else return;

    e.preventDefault();
    const target = TABS[nextIdx].id;
    setActiveTab(target);
    tabRefs.current[target]?.focus();
  };

  const jumpToTab = (tab: TabId) => {
    setActiveTab(tab);
    workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const moodSpectrum = useMemo(() => {
    const counts: Partial<Record<MoodId, number>> = {};
    for (const c of checkIns) {
      counts[c.mood] = (counts[c.mood] ?? 0) + 1;
    }
    const total = checkIns.length;
    return (Object.keys(MOOD_BAR_COLORS) as MoodId[])
      .map((id) => ({
        id,
        count: counts[id] ?? 0,
        pct: total > 0 ? Math.round(((counts[id] ?? 0) / total) * 100) : 0,
        ...MOOD_BAR_COLORS[id],
      }))
      .filter((s) => s.count > 0)
      .sort((a, b) => b.count - a.count);
  }, [checkIns]);

  const activeMoodLabel =
    moods.find((m) => m.id === previewMood)?.label ?? "Grounded";

  const ringRadius = 24;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference * (1 - (60 - anchorSeconds) / 60);

  return (
    <MotionConfig reducedMotion="user">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6 sm:space-y-8">
        {/* Spatial Hero Stage */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="ms-prism-hero p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <VoidSoulsLogo size={42} className="drop-shadow-md shrink-0" />
              <span className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface-elevated px-3.5 py-1.5 text-xs font-semibold text-accent shadow-soft">
                <Orbit className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {session
                    ? `Welcome, ${session.name}`
                    : "VoidSouls · Spatial Sanctuary"}
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated/80 px-3 py-1.5 text-xs font-semibold text-ink-muted">
                <Sparkles className="h-3 w-3 text-support" aria-hidden="true" />
                <span>Made by Aditya Parmar</span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold leading-[1.07] ms-gradient-text">
              VoidSouls: a luminous sanctuary for how today actually feels.
            </h1>

            <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-xl">
              Check in with uplifting phrases and a guided support demo
              companion, watch your Timeline adapt live, or try interactive Care
              connection demos.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => jumpToTab("check-in")}
                className="ms-shimmer-btn min-h-[46px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-card hover:brightness-110 transition-all cursor-pointer ms-tactile"
              >
                <Bot className="h-4 w-4" aria-hidden="true" />
                <span>Check-in &amp; Support AI</span>
              </button>

              <button
                type="button"
                onClick={() => jumpToTab("care")}
                className="min-h-[46px] px-4 py-2.5 rounded-xl border border-border-strong bg-surface-elevated text-ink text-sm font-semibold inline-flex items-center gap-2 hover:border-accent transition-colors cursor-pointer ms-tactile shadow-soft"
              >
                <HeartHandshake className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Try Care Demos</span>
                <ArrowRight className="h-3.5 w-3.5 text-ink-soft" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-3xl border border-border bg-surface-subtle/55 p-4 shadow-soft">
            <AuraResonanceCanvas mood={previewMood} />
            <p className="mt-2 text-xs text-ink-soft text-center max-w-[17rem]">
              Move your cursor across the 3D sphere — constellations shift live
              with your mood signal.
            </p>
          </div>
        </motion.section>

        {/* Live Telemetry & Interactive Calm Bento Row */}
        <motion.section
          aria-label="Live sanctuary telemetry"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {/* Card 1: Emotional Weather Mix */}
          <SpotlightCard className="ms-glass-surface rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-ink-soft">
                  Resonance Mix
                </p>
                <h2 className="text-lg font-bold text-ink mt-0.5">
                  {activeMoodLabel} focus
                </h2>
              </div>
              <span className="ms-tabular rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
                {checkIns.length} saved
              </span>
            </div>

            {moodSpectrum.length > 0 ? (
              <div className="space-y-2.5">
                <div className="h-2.5 w-full rounded-full bg-surface-subtle overflow-hidden flex gap-0.5 p-0.5">
                  {moodSpectrum.map((seg) => (
                    <div
                      key={seg.id}
                      style={{ width: `${Math.max(seg.pct, 10)}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${seg.bgClass}`}
                      title={`${seg.label}: ${seg.pct}%`}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-muted ms-tabular">
                  {moodSpectrum.slice(0, 3).map((seg) => (
                    <span key={seg.id} className="inline-flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${seg.bgClass}`} aria-hidden="true" />
                      {seg.label} {seg.pct}%
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-ink-muted">
                Log your first check-in below to see your gentle resonance curve.
              </p>
            )}
          </SpotlightCard>

          {/* Card 2: Interactive 60s Calm Anchor Timer */}
          <SpotlightCard className="ms-glass-surface rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-widest text-ink-soft">
                Instant Reset
              </p>
              <h2 className="text-lg font-bold text-ink leading-tight">
                {anchorRunning ? "Breathe steady..." : "60s Calm Anchor"}
              </h2>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (anchorSeconds === 0) setAnchorSeconds(60);
                    setAnchorRunning((r) => !r);
                  }}
                  className="min-h-[36px] px-3 py-1 rounded-lg bg-accent-soft text-accent text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-accent hover:text-accent-contrast transition-colors cursor-pointer"
                >
                  {anchorRunning ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{anchorSeconds < 60 && anchorSeconds > 0 ? "Resume" : "Start"}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAnchorRunning(false);
                    setAnchorSeconds(60);
                  }}
                  aria-label="Reset 60 second calm anchor timer"
                  className="min-w-[36px] min-h-[36px] rounded-lg border border-border bg-surface-elevated text-ink-muted hover:text-ink grid place-items-center cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="relative w-16 h-16 shrink-0 grid place-items-center">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
                <circle
                  cx="30"
                  cy="30"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  className="text-border-strong/40"
                  strokeWidth="4"
                />
                <circle
                  cx="30"
                  cy="30"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  className="text-accent transition-all duration-300"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <span className="ms-tabular text-sm font-bold text-ink">
                {anchorSeconds}s
              </span>
            </div>
          </SpotlightCard>

          {/* Card 3: Creator Connect & Privacy Posture */}
          <SpotlightCard className="ms-glass-surface rounded-2xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-ink-soft">
                  Made by Aditya Parmar
                </p>
                <h2 className="text-lg font-bold text-ink mt-0.5">
                  VoidSouls · {circles.length} Circles
                </h2>
              </div>
              <Shield className="h-5 w-5 text-support shrink-0" aria-hidden="true" />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[34px] px-2.5 py-1 rounded-lg border border-border bg-surface-elevated text-xs font-semibold text-ink inline-flex items-center gap-1.5 hover:border-accent hover:text-accent no-underline transition-colors"
              >
                <GitHubBrandIcon className="h-3.5 w-3.5" />
                <span className="font-mono">@Adityaparmar95</span>
              </a>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[34px] px-2.5 py-1 rounded-lg border border-border bg-surface-elevated text-xs font-semibold text-ink inline-flex items-center gap-1.5 hover:border-accent hover:text-accent no-underline transition-colors"
              >
                <InstagramBrandIcon className="h-3.5 w-3.5 text-rose-500" />
                <span className="font-mono">@adityaparmar.95</span>
              </a>
            </div>
          </SpotlightCard>
        </motion.section>

        {/* Workspace Tab Modules */}
        <section ref={workspaceRef} aria-label="VoidSouls interactive modules" className="scroll-mt-24">
          <div className="ms-tablist-wrap">
            <div
              role="tablist"
              aria-label="Workspace sections"
              className="ms-tablist"
            >
              {TABS.map((tab, idx) => {
                const Icon = tab.icon;
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    id={`${baseId}-tab-${tab.id}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls={`${baseId}-panel-${tab.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className="ms-tab"
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            ref={(el) => {
              panelRefs.current["check-in"] = el;
            }}
            id={`${baseId}-panel-check-in`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-check-in`}
            tabIndex={0}
            className="ms-tabpanel-host"
          >
            <MoodCheckInPanel
              userId={session?.userId}
              moods={moods}
              tags={tags}
              recentCheckInsCount={checkIns.length}
              onMoodPreview={(m) => {
                if (m) setPreviewMood(m);
              }}
              onSaved={(saved) => {
                setCheckIns((prev) => [saved, ...prev]);
                setPreviewMood(saved.mood);
              }}
              onOpenTimeline={() => jumpToTab("timeline")}
            />
          </div>

          <div
            ref={(el) => {
              panelRefs.current.circles = el;
            }}
            id={`${baseId}-panel-circles`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-circles`}
            tabIndex={0}
            className="ms-tabpanel-host"
          >
            <CirclesPanel
              initialCircles={circles}
              initialPosts={initialCirclePosts}
              onCircleChange={(next) => setCircles(next)}
            />
          </div>

          <div
            ref={(el) => {
              panelRefs.current.timeline = el;
            }}
            id={`${baseId}-panel-timeline`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-timeline`}
            tabIndex={0}
            className="ms-tabpanel-host"
          >
            <TimelinePanel
              userId={session?.userId}
              checkIns={checkIns}
              journalEntries={initialJournals}
              moods={moods}
              onAddedDemo={(merged) => setCheckIns(merged)}
            />
          </div>

          <div
            ref={(el) => {
              panelRefs.current.care = el;
            }}
            id={`${baseId}-panel-care`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-care`}
            tabIndex={0}
            className="ms-tabpanel-host"
          >
            <CarePanel
              careTiers={careTiers}
              crisisResources={crisisResources}
            />
          </div>

          <div
            ref={(el) => {
              panelRefs.current.feedback = el;
            }}
            id={`${baseId}-panel-feedback`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-feedback`}
            tabIndex={0}
            className="ms-tabpanel-host"
          >
            <FeedbackPanel initialFeedback={initialFeedback} />
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
