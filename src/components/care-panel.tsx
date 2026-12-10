"use client";

import React, { useEffect, useId, useState } from "react";
import { motion } from "framer-motion";
import {
  PhoneCall,
  Wind,
  Copy,
  ArrowRight,
  ShieldAlert,
  Leaf,
  Users,
  ShieldCheck,
  Headphones,
  CheckCircle2,
  Calendar,
  MessageSquare,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Share2,
} from "lucide-react";
import { ModalDialog } from "@/components/modal-dialog";
import { SpotlightCard } from "@/components/spotlight-card";
import { useToast } from "@/components/toast-region";
import type { CareTier, CrisisResource } from "@/types";

const TIER_ICONS: Record<string, { icon: React.ElementType; badgeClass: string }> = {
  "self-guided": { icon: Leaf, badgeClass: "bg-emerald-500/15 text-emerald-700" },
  "peer-listeners": { icon: Users, badgeClass: "bg-sky-500/15 text-sky-700" },
  "campus-counselling": { icon: ShieldCheck, badgeClass: "bg-violet-500/15 text-violet-700" },
  "tele-health": { icon: Headphones, badgeClass: "bg-indigo-500/15 text-indigo-700" },
};

const DEFAULT_TIERS: CareTier[] = [
  {
    id: "self-guided",
    title: "Self-guided tools",
    description:
      "Interactive breathing cadence, 5-4-3-2-1 grounding exercises, and calm pacing demos.",
    icon: "",
    color: "#059669",
    bg: "",
    border: "",
    actionLabel: "Try interactive demo",
    actionUrl: "#breathe",
  },
  {
    id: "peer-listeners",
    title: "Peer listeners",
    description:
      "Match pseudonymously with a trained student supporter for low-pressure evening conversations.",
    icon: "",
    color: "#0891b2",
    bg: "",
    border: "",
    actionLabel: "Preview peer connect demo",
    actionUrl: "#peer",
  },
  {
    id: "campus-counselling",
    title: "Campus counselling",
    description:
      "Book a campus therapist slot and optionally share your Timeline summary with 1-click consent.",
    icon: "",
    color: "#6d28d9",
    bg: "",
    border: "",
    actionLabel: "Try booking & consent demo",
    actionUrl: "#counselling",
  },
  {
    id: "tele-health",
    title: "External / tele-health",
    description:
      "Explore a sample provider search and questions to ask before choosing an off-campus service.",
    icon: "",
    color: "#4f46e5",
    bg: "",
    border: "",
    actionLabel: "Explore provider demo",
    actionUrl: "#telehealth",
  },
];

const DEFAULT_RESOURCES: CrisisResource[] = [
  {
    id: "tele-manas",
    name: "Tele-MANAS (India / MH)",
    number: "14416",
    hint: "Govt Mental Health · Free 24/7",
    region: "IN",
    available247: true,
    sourceUrl: "https://telemanas.mohfw.gov.in/",
  },
  {
    id: "connecting-pune",
    name: "Connecting Trust (Pune)",
    number: "+91 9922004305",
    hint: "Pune Helpline · 12 PM – 8 PM",
    region: "PUNE",
    available247: false,
    sourceUrl: "https://connectingngo.org/",
  },
  {
    id: "vandrevala",
    name: "Vandrevala Foundation",
    number: "+91 9999 666 555",
    hint: "Call or WhatsApp · 24/7",
    region: "IN",
    available247: true,
    sourceUrl: "https://www.vandrevalafoundation.com/free-counseling/contact-us",
  },
  {
    id: "icall",
    name: "iCall (TISS Mumbai)",
    number: "+91 9152987821",
    hint: "Mon–Sat · 8 AM – 10 PM",
    region: "IN",
    available247: false,
    sourceUrl: "https://icallhelpline.org/",
  },
  {
    id: "aasra",
    name: "AASRA Suicide Prevention",
    number: "+91 9820466726",
    hint: "Crisis Helpline · 24/7",
    region: "IN",
    available247: true,
    sourceUrl: "https://www.aasra.info/",
  },
];

const BOX_BREATH_PHASES = [
  { label: "Inhale", seconds: 4, cue: "Breathe in steadily for 4 seconds." },
  { label: "Hold", seconds: 4, cue: "Hold gently with relaxed shoulders." },
  { label: "Exhale", seconds: 4, cue: "Release smoothly for 4 seconds." },
  { label: "Rest", seconds: 4, cue: "Pause quietly before the next breath." },
];

const BREATH_PHASES = [
  { label: "Inhale softly", seconds: 4, cue: "Breathe in gently through your nose." },
  { label: "Hold steady", seconds: 4, cue: "Let your shoulders drop down." },
  { label: "Exhale slowly", seconds: 6, cue: "Empty the breath slowly and evenly." },
];

const GROUNDING_STEPS = [
  "5 things you can see around you",
  "4 textures you can physically touch",
  "3 calm sounds in the room",
];

const PEER_TOPICS = ["Exam Pressure", "Homesickness", "Imposter Syndrome"];
const COUNSELLOR_SLOTS = ["Today · 5:30 PM", "Tomorrow · 11:00 AM", "Thu · 4:00 PM"];
const TELE_PROVIDERS = [
  { name: "Dr. Meera Nair · CBT & Student Stress", lang: "English / Hindi", mode: "Video · Sliding Scale" },
  { name: "Rohan Deshmukh · Anxiety & Transitions", lang: "English / Marathi", mode: "Audio & Chat" },
];

interface CarePanelProps {
  careTiers?: CareTier[];
  crisisResources?: CrisisResource[];
}

export function CarePanel({
  careTiers = DEFAULT_TIERS,
  crisisResources = DEFAULT_RESOURCES,
}: CarePanelProps) {
  const { notify } = useToast();
  const consentDemoId = useId();
  const aliasDemoId = useId();

  const [activeTier, setActiveTier] = useState<CareTier | null>(null);
  const [phaseIdx, setPhaseIdx] = useState(0);

  // Interactive Care Demo states
  const [groundChecks, setGroundChecks] = useState<Set<string>>(new Set());
  const [peerTopic, setPeerTopic] = useState(PEER_TOPICS[0]);
  const [useAlias, setUseAlias] = useState(true);
  const [peerMatched, setPeerMatched] = useState(false);

  const [selectedSlot, setSelectedSlot] = useState(COUNSELLOR_SLOTS[0]);
  const [shareTimelineDemo, setShareTimelineDemo] = useState(true);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const [teleFilter, setTeleFilter] = useState("All");
  const [teleRequested, setTeleRequested] = useState<string | null>(null);

  // Inline 60-Second Panic Grounding / Box-Breathing state
  const [boxRunning, setBoxRunning] = useState(false);
  const [boxSeconds, setBoxSeconds] = useState(60);
  const [boxGroundChecks, setBoxGroundChecks] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!boxRunning) return;
    if (boxSeconds <= 0) {
      setBoxRunning(false);
      notify("60-second panic grounding complete. Take things one slow step.", "success");
      return;
    }
    const timer = window.setTimeout(() => setBoxSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [boxRunning, boxSeconds, notify]);

  const boxElapsed = 60 - boxSeconds;
  const boxPhase = BOX_BREATH_PHASES[Math.floor(boxElapsed / 4) % BOX_BREATH_PHASES.length];
  const boxPhaseLeft = 4 - (boxElapsed % 4);

  const safeStatusText =
    "Hey, just letting you know I am safe right now — taking a 10-minute breather and grounding myself. Talk soon.";

  const handleShareSafeStatus = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Safe Status Check-in",
          text: safeStatusText,
        });
        notify("Safe status shared.", "success");
        return;
      } catch {
        // User cancelled or unsupported — fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(safeStatusText);
      notify("Safe status message copied — paste it in WhatsApp or SMS.", "success");
    } catch {
      notify(safeStatusText, "info");
    }
  };

  useEffect(() => {
    if (!activeTier || activeTier.id !== "self-guided") return;
    const ms = BREATH_PHASES[phaseIdx].seconds * 1000;
    const timer = window.setTimeout(() => {
      setPhaseIdx((prev) => (prev + 1) % BREATH_PHASES.length);
    }, ms);
    return () => window.clearTimeout(timer);
  }, [activeTier, phaseIdx]);

  const handleCopy = async (resource: CrisisResource) => {
    try {
      await navigator.clipboard.writeText(resource.number);
      notify(`Copied ${resource.name}: ${resource.number}`, "success");
    } catch {
      notify(`${resource.name}: ${resource.number}`, "info");
    }
  };

  const openTierModal = (tier: CareTier) => {
    setPhaseIdx(0);
    setPeerMatched(false);
    setBookingConfirmed(false);
    setTeleRequested(null);
    setActiveTier(tier);
  };

  return (
    <div className="ms-tabpanel-surface space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-accent font-semibold mb-1">
            Stepped Care Navigator · Live Connection Demos
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-ink">
            Support pathways &amp; how to connect
          </h2>
          <p className="text-sm text-ink-muted mt-1 max-w-prose">
            Explore interactive examples of grounding, peer support, and booking.
            Every connection here is simulated; no real person or service is contacted.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3.5 py-1.5 text-xs font-semibold text-accent self-start">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          4 Interactive Connection Demos
        </span>
      </div>

      {/* How Connection Works Banner */}
      <div className="rounded-2xl border border-border bg-surface-subtle/65 p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-ink-muted">
        <div className="space-y-1">
          <strong className="text-ink font-semibold block">1. Pick your comfort tier</strong>
          <span>Never pushed toward clinical labels if a 5-minute reset or peer chat fits better.</span>
        </div>
        <div className="space-y-1">
          <strong className="text-ink font-semibold block">2. Stay anonymous or share consent</strong>
          <span>Alias and consent controls are examples only. No peer or counsellor receives your details here.</span>
        </div>
        <div className="space-y-1">
          <strong className="text-ink font-semibold block">3. Instant 24/7 crisis safety net</strong>
          <span>Direct phone/WhatsApp crisis links remain one tap away with zero logins required.</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {careTiers.map((tier, idx) => {
          const visual = TIER_ICONS[tier.id] ?? TIER_ICONS["self-guided"];
          const Icon = visual.icon;
          return (
            <motion.div
              key={tier.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06, duration: 0.35 }}
            >
              <SpotlightCard className="h-full rounded-2xl border border-border bg-surface-elevated p-5 flex flex-col justify-between gap-4 shadow-soft hover:border-border-strong">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <span
                      className={`h-11 w-11 rounded-2xl grid place-items-center ${visual.badgeClass}`}
                      aria-hidden="true"
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-ink-soft ms-tabular">
                      TIER 0{idx + 1} · DEMO
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-ink mb-1.5">
                    {tier.title}
                  </h3>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {tier.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openTierModal(tier)}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-accent/25 bg-accent-soft text-sm font-semibold text-accent inline-flex items-center justify-center gap-2 hover:bg-accent hover:text-accent-contrast transition-colors cursor-pointer ms-tactile self-start"
                >
                  <span>{tier.actionLabel || "Open interactive demo"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </div>

      {/* Inline 60-Second Panic Grounding & Box-Breathing + Share Safe Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl border border-border-strong bg-gradient-to-br from-surface-elevated via-surface to-accent-soft/45 p-5 space-y-4 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-accent font-semibold">
                60-Second Panic Grounding · Box Breathing (4-4-4-4)
              </p>
              <h3 className="text-base sm:text-lg font-bold text-ink mt-0.5">
                {boxRunning ? `${boxPhase.label} · ${boxPhaseLeft}s` : "Calm your nervous system now"}
              </h3>
              <p className="text-xs text-ink-muted">
                {boxRunning ? boxPhase.cue : "Tap start for a guided 60-second box-breathing & sensory reset."}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-accent ms-tabular px-2.5 py-1 rounded-lg bg-accent-soft">
                {boxSeconds}s
              </span>
              <button
                type="button"
                onClick={() => setBoxRunning((r) => !r)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-accent text-accent-contrast text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {boxRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{boxRunning ? "Pause" : "Start 60s"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setBoxRunning(false);
                  setBoxSeconds(60);
                }}
                aria-label="Reset box breathing timer"
                className="min-h-[38px] min-w-[38px] rounded-xl border border-border bg-surface-elevated grid place-items-center text-ink-muted hover:text-ink cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {GROUNDING_STEPS.map((step) => {
              const checked = boxGroundChecks.has(step);
              return (
                <button
                  key={step}
                  type="button"
                  aria-pressed={checked}
                  onClick={() =>
                    setBoxGroundChecks((prev) => {
                      const next = new Set(prev);
                      if (next.has(step)) next.delete(step);
                      else next.add(step);
                      return next;
                    })
                  }
                  className={`text-left px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
                    checked
                      ? "border-support bg-support-soft text-ink"
                      : "border-border bg-surface-elevated text-ink-muted"
                  }`}
                >
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${checked ? "text-support" : "text-ink-soft"}`}
                    aria-hidden="true"
                  />
                  <span>{step}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-support/30 bg-support-soft/50 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider font-semibold text-support">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Trusted Check-in Quick Action
            </span>
            <h3 className="text-base font-bold text-ink">Share Safe Status</h3>
            <p className="text-xs text-ink-muted leading-relaxed">
              Let a trusted friend, roommate, or parent in Pune or back home know you are safe and taking a quiet breather.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleShareSafeStatus()}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-support text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:brightness-110 cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share Safe Status</span>
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(safeStatusText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-support/40 bg-surface-elevated text-xs font-semibold text-support inline-flex items-center gap-1.5 no-underline hover:bg-support-soft"
            >
              <span>WhatsApp</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <section
        aria-labelledby="crisis-band-title"
        className="rounded-2xl border border-danger/25 bg-danger-soft/75 p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-5 w-5 text-danger shrink-0" aria-hidden="true" />
          <h3 id="crisis-band-title" className="text-lg font-bold text-ink">
            Verified India &amp; Pune Crisis Helplines
          </h3>
        </div>
        <p className="text-sm text-ink-muted max-w-prose">
          Verified Indian student &amp; crisis support lines — tap Call Now to dial immediately on mobile, or copy the number.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {crisisResources.map((r) => {
            const digits = r.number.replace(/[^+\d]/g, "");
            return (
              <div
                key={r.id}
                className="rounded-xl border border-border bg-surface-elevated p-4 flex flex-col justify-between gap-3 shadow-soft"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-ink">{r.name}</p>
                    <span className="font-mono text-[10px] rounded-full bg-danger-soft px-2 py-0.5 font-semibold text-danger">
                      {r.region}
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted mt-0.5">{r.hint}</p>
                  {r.sourceUrl ? (
                    <a
                      href={r.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-block text-[11px] font-semibold text-accent underline"
                    >
                      Official website
                    </a>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-border">
                  {digits ? (
                    <a
                      href={`tel:${digits}`}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-danger text-white text-xs font-bold inline-flex items-center gap-1.5 hover:brightness-110 no-underline ms-tabular"
                    >
                      <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Call Now · {r.number}</span>
                    </a>
                  ) : (
                    <span className="text-xs font-semibold text-danger">{r.number}</span>
                  )}

                  {digits ? (
                    <button
                      type="button"
                      onClick={() => void handleCopy(r)}
                      className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-surface-subtle cursor-pointer"
                      aria-label={`Copy number for ${r.name}`}
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Care Connection Demo Modal */}
      <ModalDialog
        open={Boolean(activeTier)}
        onClose={() => setActiveTier(null)}
        titleId="care-tier-dialog-title"
        descriptionId="care-tier-dialog-desc"
        title={activeTier ? `${activeTier.title} — Connection Demo` : "Care demo"}
        subtitle={activeTier?.description}
      >
        {activeTier?.id === "self-guided" ? (
          <div className="space-y-5">
            <div className="text-center space-y-3 py-1">
              <div className="mx-auto w-28 h-28 rounded-full ms-breath-orb border border-accent/30 flex items-center justify-center shadow-card">
                <Wind className="h-8 w-8 text-accent" aria-hidden="true" />
              </div>
              <div>
                <p className="text-lg font-bold text-ink">
                  {BREATH_PHASES[phaseIdx].label}
                </p>
                <p className="text-sm text-ink-muted">
                  {BREATH_PHASES[phaseIdx].cue}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-surface-subtle/70 p-4 space-y-2">
              <p className="text-xs font-bold text-ink uppercase tracking-wider font-mono">
                Interactive Grounding Check
              </p>
              {GROUNDING_STEPS.map((step) => {
                const checked = groundChecks.has(step);
                return (
                  <button
                    key={step}
                    type="button"
                    aria-pressed={checked}
                    onClick={() =>
                      setGroundChecks((prev) => {
                        const next = new Set(prev);
                        if (next.has(step)) next.delete(step);
                        else next.add(step);
                        return next;
                      })
                    }
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
                      checked
                        ? "border-support bg-support-soft text-ink"
                        : "border-border bg-surface text-ink-muted"
                    }`}
                  >
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        checked ? "text-support" : "text-ink-soft"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{step}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : activeTier?.id === "peer-listeners" ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-ink">
                1. Choose what you want to talk about
              </p>
              <div className="flex flex-wrap gap-2">
                {PEER_TOPICS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={peerTopic === t}
                    onClick={() => {
                      setPeerTopic(t);
                      setPeerMatched(false);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                      peerTopic === t
                        ? "bg-accent text-accent-contrast border-accent"
                        : "bg-surface border-border text-ink-muted"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <label
              htmlFor={aliasDemoId}
              className="flex items-center gap-3 cursor-pointer text-sm text-ink"
            >
              <input
                id={aliasDemoId}
                type="checkbox"
                role="switch"
                checked={useAlias}
                onChange={(e) => setUseAlias(e.target.checked)}
                className="ms-switch"
              />
              <span>
                Preview an alias in this demo (<strong>QuietFox-19</strong>)
              </span>
            </label>

            {!peerMatched ? (
              <button
                type="button"
                onClick={() => {
                  setPeerMatched(true);
                  notify("Demo Peer Listener matched! Preview opened.", "success");
                }}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-accent text-accent-contrast text-sm font-semibold cursor-pointer"
              >
                Simulate Peer Match ({peerTopic})
              </button>
            ) : (
              <div className="rounded-xl border border-support/35 bg-support-soft/60 p-4 space-y-2 text-sm">
                <div className="flex items-center gap-2 font-bold text-ink">
                  <MessageSquare className="h-4 w-4 text-support" aria-hidden="true" />
                  <span>Demo peer match · simulated profile</span>
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  “Hey {useAlias ? "QuietFox-19" : "friend"}! I heard you&apos;re
                  navigating <strong>{peerTopic}</strong>. Zero judgement here —
                  want to vent first or brainstorm gentle next steps together?”
                </p>
              </div>
            )}
          </div>
        ) : activeTier?.id === "campus-counselling" ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-ink">
                1. Choose an example campus session slot
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {COUNSELLOR_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={selectedSlot === slot}
                    onClick={() => {
                      setSelectedSlot(slot);
                      setBookingConfirmed(false);
                    }}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                      selectedSlot === slot
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-border bg-surface text-ink-muted"
                    }`}
                  >
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{slot}</span>
                  </button>
                ))}
              </div>
            </div>

            <label
              htmlFor={consentDemoId}
              className="flex items-start gap-3 cursor-pointer text-sm text-ink"
            >
              <input
                id={consentDemoId}
                type="checkbox"
                role="switch"
                checked={shareTimelineDemo}
                onChange={(e) => setShareTimelineDemo(e.target.checked)}
                className="ms-switch mt-0.5"
              />
              <span>
                Preview an example check-in sharing option (nothing is shared)
              </span>
            </label>

            {!bookingConfirmed ? (
              <button
                type="button"
                onClick={() => {
                  setBookingConfirmed(true);
                  notify(
                    `Demo session confirmed for ${selectedSlot}`,
                    "success"
                  );
                }}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-accent text-accent-contrast text-sm font-semibold cursor-pointer"
              >
                Confirm Demo Booking ({selectedSlot})
              </button>
            ) : (
              <div className="rounded-xl border border-support/35 bg-support-soft/60 p-4 space-y-1.5 text-xs text-ink">
                <p className="font-bold text-sm flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-support" aria-hidden="true" />
                  Example booking selected: {selectedSlot}
                </p>
                <p className="text-ink-muted">
                  Example sharing option:{" "}
                  <strong>
                    {shareTimelineDemo ? "preview selected" : "not selected"}
                  </strong>
                  . No booking was sent and no check-in data was shared.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {["All", "Video · Sliding Scale", "Audio & Chat"].map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={teleFilter === f}
                  onClick={() => setTeleFilter(f)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                    teleFilter === f
                      ? "bg-accent text-accent-contrast border-accent"
                      : "bg-surface border-border text-ink-muted"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {TELE_PROVIDERS.filter(
                (p) => teleFilter === "All" || p.mode === teleFilter
              ).map((p) => (
                <div
                  key={p.name}
                  className="rounded-xl border border-border bg-surface-subtle/60 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-bold text-ink">{p.name}</p>
                    <p className="text-xs text-ink-muted">
                      {p.lang} · {p.mode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTeleRequested(p.name);
                      notify(`Demo callback queued with ${p.name}`, "success");
                    }}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-accent-soft text-accent text-xs font-semibold hover:bg-accent hover:text-accent-contrast cursor-pointer shrink-0"
                  >
                    {teleRequested === p.name ? "Requested ✓" : "Request Demo Call"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
