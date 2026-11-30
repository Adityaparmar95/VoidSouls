"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  AudioLines,
  Check,
  Heart,
  MessageCircleHeart,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { VoidSoulsLogo } from "@/components/voidsouls-logo";

const waysToFeelSupported = [
  {
    icon: Heart,
    title: "Check in, gently",
    description: "Name what is here, without having to explain it perfectly.",
    tone: "text-accent bg-accent/10",
  },
  {
    icon: UsersRound,
    title: "Find your people",
    description: "Explore interest circles and make connection feel a little easier.",
    tone: "text-support bg-support/10",
  },
  {
    icon: MessageCircleHeart,
    title: "Get a next step",
    description: "Try a grounding moment or find a real person to talk to.",
    tone: "text-warm bg-warm/10",
  },
];

export function LandingPage() {
  const reduceMotion = useReducedMotion();
  const enter = (delay = 0) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : delay },
  });

  return (
    <div className="relative z-10 overflow-hidden">
      <section className="mx-auto grid min-h-[min(780px,calc(100svh-5rem))] max-w-7xl items-center gap-12 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.02fr_.98fr] lg:gap-8 lg:px-12 lg:pb-24 lg:pt-16">
        <motion.div {...enter()} className="relative z-10 max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-surface-elevated/80 px-3.5 py-2 text-xs font-semibold text-ink-muted shadow-soft backdrop-blur">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-support opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-support" /></span>
            A gentle space for student wellbeing
          </div>
          <h1 className="max-w-[12ch] text-5xl font-bold leading-[1.02] tracking-[-0.055em] text-ink sm:text-6xl lg:text-7xl">
            You can start <span className="ms-gradient-text">where you are.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-ink-muted sm:text-lg sm:leading-8">
            A softer place to check in, find your footing, and feel a little less alone. No streaks, no grades, no pressure to have the right words.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/login?next=%2Fcheck-in" className="ms-shimmer-btn inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-600 via-indigo-600 to-teal-600 px-6 text-sm font-semibold text-white shadow-card transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2">
              Start with a check-in <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/login" className="inline-flex min-h-12 items-center justify-center rounded-full border border-border bg-surface-elevated/75 px-6 text-sm font-semibold text-ink transition hover:border-accent/40 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2">
              I already have an account
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-ink-soft">
            <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-support" aria-hidden="true" /> Your pace, your space</span>
            <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-support" aria-hidden="true" /> Small steps count</span>
          </div>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96, rotateY: -8, y: 12 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.8, delay: reduceMotion ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-[560px] [perspective:1200px]"
          aria-label="A preview of the VoidSouls daily check-in"
        >
          <div className="absolute -inset-10 rounded-[3rem] bg-gradient-to-br from-violet-400/20 via-sky-300/20 to-emerald-300/20 blur-3xl" aria-hidden="true" />
          <div className="relative rounded-[2rem] border border-white/70 bg-surface-elevated/75 p-4 shadow-[0_32px_100px_-35px_rgba(69,52,136,.42)] backdrop-blur-xl sm:p-6 [transform:rotateX(2deg)]">
            <div className="flex items-center justify-between border-b border-border/70 px-1 pb-4">
              <div className="flex items-center gap-2.5"><VoidSoulsLogo size={34} /><span className="text-sm font-bold text-ink">Your daily pause</span></div>
              <span className="rounded-full bg-support/10 px-3 py-1 text-[11px] font-semibold text-support">A moment for you</span>
            </div>
            <div className="px-1 pb-2 pt-5">
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-accent">How are you arriving today?</p>
              <div className="mt-4 grid grid-cols-5 gap-2" aria-hidden="true">
                {["Very low", "Low", "Okay", "Good", "Great"].map((mood, i) => (
                  <div key={mood} className={`grid aspect-square place-items-center rounded-2xl border transition-transform duration-300 hover:-translate-y-1 ${i === 3 ? "border-support/40 bg-support/10 shadow-soft" : "border-border/70 bg-surface/80"}`}>
                    <span className={`h-3 w-3 rounded-full ${["bg-indigo-300", "bg-blue-300", "bg-sky-300", "bg-emerald-400", "bg-amber-300"][i]}`} />
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-2xl border border-border/70 bg-surface/80 p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-500/15 to-teal-400/20 text-accent"><Sparkles size={18} aria-hidden="true" /></div>
                  <div><p className="text-sm font-semibold text-ink">A gentle reminder</p><p className="mt-1 text-sm leading-6 text-ink-muted">You don’t have to solve everything today. One small, kind step is enough.</p></div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-violet-600 to-teal-600 px-4 py-3.5 text-white shadow-card">
                <div className="flex items-center gap-2.5"><AudioLines size={18} aria-hidden="true" /><span className="text-sm font-semibold">Take one slow breath</span></div><ArrowRight size={16} aria-hidden="true" />
              </div>
              <p className="mt-4 text-center text-[11px] text-ink-soft">No pressure to share more than you want.</p>
            </div>
          </div>
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-2xl border border-border/70 bg-surface-elevated/90 p-3 shadow-card backdrop-blur sm:flex lg:-left-10"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-support/10 text-support"><Heart size={18} aria-hidden="true" /></span><span><span className="block text-xs font-bold text-ink">Small steps count</span><span className="mt-0.5 block text-[11px] text-ink-soft">Come as you are</span></span>
          </motion.div>
        </motion.div>
      </section>

      <motion.section {...enter()} className="mx-auto max-w-7xl px-5 pb-14 sm:px-8 lg:px-12 lg:pb-20">
        <div className="flex flex-col gap-4 border-t border-border/70 pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="font-mono text-[11px] font-semibold uppercase tracking-[.2em] text-accent">A little support, built around you</p><h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight text-ink sm:text-4xl">Meet yourself with care.</h2></div>
          <p className="max-w-md text-sm leading-6 text-ink-muted">Choose what feels helpful today. You can pause, explore, or reach out whenever you’re ready.</p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {waysToFeelSupported.map(({ icon: Icon, title, description, tone }, index) => (
            <motion.article key={title} {...enter(index * 0.08)} className="group rounded-3xl border border-border/70 bg-surface-elevated/75 p-6 shadow-soft backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-accent/25 hover:shadow-card sm:p-7">
              <span className={`grid h-12 w-12 place-items-center rounded-2xl ${tone}`}><Icon size={21} aria-hidden="true" /></span>
              <h3 className="mt-5 text-lg font-bold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p>
              <Link href="/login?next=%2Fcheck-in" className="mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2">Explore your space <ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></Link>
            </motion.article>
          ))}
        </div>
      </motion.section>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:px-12 lg:pb-24">
        <div className="relative overflow-hidden rounded-[2rem] border border-accent/15 bg-gradient-to-br from-violet-500/10 via-surface-elevated/90 to-teal-400/10 px-6 py-9 shadow-soft backdrop-blur sm:px-10 sm:py-12">
          <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-xl"><p className="font-mono text-[11px] font-semibold uppercase tracking-[.2em] text-accent">Whenever you’re ready</p><h2 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">There’s room for you here.</h2><p className="mt-2 text-sm leading-6 text-ink-muted">Start with one breath. See where the next moment takes you.</p></div>
            <Link href="/login?next=%2Fcheck-in" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-surface transition hover:-translate-y-0.5 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2">Take your first step <ArrowDown size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
