"use client";

import React, { useEffect, useState } from "react";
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
      "Interactive breathing cadence, grounding rituals, and study pacing prompts ready immediately.",
    icon: "",
    color: "#059669",
    bg: "",
    border: "",
    actionLabel: "Start breathing guide",
    actionUrl: "#breathe",
  },
  {
    id: "peer-listeners",
    title: "Peer listeners",
    description:
      "Trained student peer supporters for confidential, non-clinical conversations.",
    icon: "",
    color: "#0891b2",
    bg: "",
    border: "",
    actionLabel: "See listener hours",
    actionUrl: "#peer",
  },
  {
    id: "campus-counselling",
    title: "Campus counselling",
    description:
      "Licensed therapists with optional consent-based check-in timeline handoff.",
    icon: "",
    color: "#6d28d9",
    bg: "",
    border: "",
    actionLabel: "How consent handoff works",
    actionUrl: "#counselling",
  },
  {
    id: "tele-health",
    title: "External / tele-health",
    description:
      "Vetted off-campus specialists and confidential tele-health outside campus hours.",
    icon: "",
    color: "#4f46e5",
    bg: "",
    border: "",
    actionLabel: "View off-campus guide",
    actionUrl: "#telehealth",
  },
];

const DEFAULT_RESOURCES: CrisisResource[] = [
  {
    id: "tele-manas",
    name: "Tele-MANAS (India)",
    number: "14416",
    hint: "24/7 toll-free",
    region: "IN",
    available247: true,
  },
  {
    id: "vandrevala",
    name: "Vandrevala Foundation",
    number: "+91 9999 666 555",
    hint: "WhatsApp & voice",
    region: "IN",
    available247: true,
  },
  {
    id: "icall",
    name: "iCall",
    number: "+91 22 2556 3291",
    hint: "Email / chat",
    region: "IN",
    available247: true,
  },
  {
    id: "campus-security",
    name: "Campus security",
    number: "On-campus ext.",
    hint: "Immediate",
    region: "CAMPUS",
    available247: true,
  },
];

const BREATH_PHASES = [
  { label: "Inhale softly", seconds: 4, cue: "Breathe in gently through your nose." },
  { label: "Hold steady", seconds: 4, cue: "Let your shoulders drop down." },
  { label: "Exhale slowly", seconds: 6, cue: "Empty the breath slowly and evenly." },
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
  const [activeTier, setActiveTier] = useState<CareTier | null>(null);
  const [phaseIdx, setPhaseIdx] = useState(0);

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

  return (
    <div className="ms-tabpanel-surface space-y-8">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-widest text-accent font-semibold mb-1">
          Stepped Care Navigator
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-ink">
          Support pathways built for your pace
        </h2>
        <p className="text-sm text-ink-muted mt-1 max-w-prose">
          Start anywhere you feel comfortable — self-guided breathing, peer
          listening, or licensed clinical sessions.
        </p>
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
                      TIER 0{idx + 1}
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
                  onClick={() => {
                    setPhaseIdx(0);
                    setActiveTier(tier);
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-accent/25 bg-accent-soft text-sm font-semibold text-accent inline-flex items-center justify-center gap-2 hover:bg-accent hover:text-accent-contrast transition-colors cursor-pointer ms-tactile self-start"
                >
                  <span>{tier.actionLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </div>

      <section
        aria-labelledby="crisis-band-title"
        className="rounded-2xl border border-danger/25 bg-danger-soft/75 p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-5 w-5 text-danger shrink-0" aria-hidden="true" />
          <h3 id="crisis-band-title" className="text-lg font-bold text-ink">
            Immediate 24/7 confidential lines
          </h3>
        </div>
        <p className="text-sm text-ink-muted max-w-prose">
          If you are in acute distress right now, connect directly — zero
          login or institutional reporting required.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {crisisResources.map((r) => {
            const digits = r.number.replace(/[^+\d]/g, "");
            return (
              <div
                key={r.id}
                className="rounded-xl border border-border bg-surface-elevated p-3.5 flex flex-col justify-between gap-2.5 shadow-soft"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">{r.name}</p>
                  <p className="text-xs text-ink-muted">{r.hint}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
                  {digits ? (
                    <a
                      href={`tel:${digits}`}
                      className="text-xs font-bold text-danger inline-flex items-center gap-1 hover:underline ms-tabular"
                    >
                      <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{r.number}</span>
                    </a>
                  ) : (
                    <span className="text-xs font-semibold text-danger">
                      {r.number}
                    </span>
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

      <ModalDialog
        open={Boolean(activeTier)}
        onClose={() => setActiveTier(null)}
        titleId="care-tier-dialog-title"
        descriptionId="care-tier-dialog-desc"
        title={activeTier?.title ?? "Care guidance"}
        subtitle={activeTier?.description}
      >
        {activeTier?.id === "self-guided" ? (
          <div className="space-y-5 text-center py-2">
            <div className="mx-auto w-32 h-32 rounded-full ms-breath-orb border border-accent/30 flex items-center justify-center shadow-card">
              <Wind className="h-9 w-9 text-accent" aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-bold text-ink">
                {BREATH_PHASES[phaseIdx].label}
              </p>
              <p className="text-sm text-ink-muted mt-1">
                {BREATH_PHASES[phaseIdx].cue}
              </p>
            </div>
            <p className="text-xs text-ink-soft">
              Paced 4 · 4 · 6 rhythm (honors system reduced-motion preferences).
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-ink-muted">
            <p>
              VoidSouls keeps every rung separate from academic records. When you
              connect with{" "}
              <strong className="text-ink">{activeTier?.title}</strong>, only
              context you explicitly approve is shared.
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Evening drop-in listener hours: 6:00 PM – 11:00 PM IST</li>
              <li>Opt-in alias mode supported for peer conversations</li>
              <li>Zero mandatory follow-ups or streak reminders</li>
            </ul>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
