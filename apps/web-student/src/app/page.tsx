"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@mindspace/ui";
import {
  Sparkles,
  Heart,
  Shield,
  LayoutDashboard,
  ShieldCheck,
  Users,
  Calm,
  Zap,
  ShieldAlert,
  ArrowRight,
} from "lucide-react";

const STATS = [
  { value: "55%+", label: "organic return rate" },
  { value: "40%+", label: "90-day retention" },
  { value: "2x", label: "more counselling bookings" },
  { value: "< 5 min", label: "crisis response" },
];

const FEATURES = [
  {
    icon: Heart,
    title: "Private Reflection",
    description:
      "10-second mood check-ins with nuanced emotional descriptors. Your journal is encrypted and 100% private — no one can see it unless you choose to share.",
    color: "calm",
  },
  {
    icon: Users,
    title: "Interest Circles",
    description:
      "Join student-led circles for first-year adjustment, imposter syndrome, creative outlets, homesickness, and more. Pseudonymous profiles available.",
    color: "grounded",
  },
  {
    icon: ShieldCheck,
    title: "Safe Community",
    description:
      "Anti-vanity design — no follower counts, no like leaderboards, no algorithmic outrage. Supportive reactions only: 'I relate', 'Sending strength', 'Helpful'.",
    color: "hopeful",
  },
  {
    icon: ShieldAlert,
    title: "Care Pathways",
    description:
      "Tiered support navigator from self-guided tools to campus counsellors. Geo-aware crisis escalation with 24/7 local resources.",
    color: "drained",
  },
];

const HOW_IT_WORKS = [
  {
    step: 1,
    title: "Check In",
    description:
      "Take 10 seconds to log your mood and energy. Choose from nuanced emotional descriptors like grounded, hopeful, restless, or overwhelmed.",
  },
  {
    step: 2,
    title: "Connect",
    description:
      "Join interest-led circles with students who share your experiences. Participate anonymously with supportive reactions.",
  },
  {
    step: 3,
    title: "Get Care",
    description:
      "Access tiered support — from self-guided tools to booking a campus counsellor with one-tap consent sharing of your mood history.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      {/* Hero Section */}
      <section className="relative pt-20 pb-24 px-6 overflow-hidden">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-calm/40 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-hopeful/40 blur-[120px]" />
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-slide-up">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-calm/50 text-calm-foreground text-xs font-medium border border-calm border-opacity-30">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-calm-foreground opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-calm-foreground"></span>
                </span>
                Live on 12 campuses
              </div>
              <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight leading-tight text-foreground">
                Your student well-being,<br />
                <span className="text-primary">every day.</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-lg">
                MindSpace embeds private self-reflection, low-pressure
                community belonging, campus experiences, and professional
                care pathways into one trusted platform — free of vanity
                metrics, public comparisons, and addictive loops.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Button size="lg" className="w-full sm:w-auto shadow-lg shadow-primary/20">
                  Join MindSpace <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Learn How It Works
                </Button>
              </div>
            </div>

            <div className="relative h-[500px] md:h-[600px]">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative z-10 w-full max-w-md">
                  <div className="grid grid-cols-2 gap-4">
                    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                      <div
                        key={i}
                        className="h-16 w-full rounded-xl bg-secondary border border-border shadow-sm animate-pulse-sm"
                      />
                    ))}
                  </div>
                  <div className="mt-8 p-6 rounded-2xl border border-border bg-card shadow-lg">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-calm flex items-center justify-center text-calm-foreground">
                        <Heart className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">Grounded</h3>
                        <p className="text-xs text-muted-foreground">
                          Today • 2:30 PM
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                        Energy: 4/5
                      </span>
                      <span className="ml-2">•</span>
                      <span>Academics, Social</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-t border-border py-12 px-6 bg-secondary">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {STATS.map((stat) => (
              <div key={stat.value} className="space-y-2">
                <div className="text-3xl font-display font-bold text-foreground">
                  {stat.value}
                </div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-foreground mb-4">
              Designed for student well-being
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Traditional wellness apps treat mental health as a solitary
              clinical task. MindSpace shifts the paradigm by embedding
              private reflection, community belonging, and care pathways
              into everyday life.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="group relative p-8 rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-all duration-300 hover:border-primary/30"
              >
                <div className="w-12 h-12 rounded-xl bg-[var(--calm)] text-[var(--calm-foreground)] flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-3 group-hover:text-primary transition-colors">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 px-6 bg-secondary/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-foreground mb-4">
              How it works
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Simple, low-friction steps to build emotional resilience — at
              your pace, with no pressure.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((step) => (
              <div
                key={step.step}
                className="relative p-8 rounded-2xl bg-card border border-border shadow-sm animate-slide-up"
                style={{ animationDelay: `${step.step * 0.1}s` }}
              >
                <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold mb-6 z-10">
                  {step.step}
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-foreground mb-6">
            Ready to build emotional resilience?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-lg mx-auto leading-relaxed">
            Join thousands of students who are building emotional
            resilience — one day at a time. No streaks, no guilt, no
            comparison.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="shadow-lg shadow-primary/20">
              Join MindSpace <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <Button variant="outline" size="lg">
              Explore Features
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
