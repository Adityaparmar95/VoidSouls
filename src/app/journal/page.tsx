"use client";

import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  Heart,
  Clock,
  Sparkles,
  BookOpen,
  PenTool,
  Trash2,
  ShieldCheck,
  BrainCircuit,
  Lightbulb,
  Compass,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Textarea } from "@/components/ui/input";
import type { JournalEntryRecord, JournalReflection } from "@/types";

export default function JournalPage() {
  const [draft, setDraft] = useState("");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reflectingId, setReflectingId] = useState<string | null>(null);
  const [journalEntries, setJournalEntries] = useState<JournalEntryRecord[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/journal")
      .then((res) => res.json())
      .then((json) => {
        if (active && json.success && Array.isArray(json.data)) {
          setJournalEntries(json.data as JournalEntryRecord[]);
        }
      })
      .catch(() => {
        if (active) setNotice("Could not load journal entries.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const saveEntry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) {
      setNotice("Add a few words before saving your reflection.");
      return;
    }
    setSaving(true);
    setNotice("");
    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || "A reflection",
          content: draft.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error || "Could not save reflection.");
      }
      setJournalEntries((prev) => [json.data as JournalEntryRecord, ...prev]);
      setDraft("");
      setTitle("");
      setNotice("Encrypted at rest and saved to your private cloud journal.");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not save reflection.");
    } finally {
      setSaving(false);
    }
  };

  const handleReflectWithAi = async (entryId: string) => {
    if (reflectingId) return;
    setReflectingId(entryId);
    setNotice("");
    try {
      const res = await fetch("/api/journal/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryId }),
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error || "Could not generate reflection.");
      }
      const reflection = json.data as JournalReflection;
      setJournalEntries((prev) =>
        prev.map((item) =>
          item.id === entryId ? { ...item, aiReflection: reflection } : item
        )
      );
      setNotice("AI pattern reflection generated and stored encrypted with your entry.");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not run AI reflection.");
    } finally {
      setReflectingId(null);
    }
  };

  const clearJournal = async () => {
    if (!window.confirm("Delete all encrypted journal entries in your account? This cannot be undone.")) return;
    try {
      const res = await fetch("/api/journal", { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Could not clear journal.");
      setJournalEntries([]);
      setNotice("Journal entries cleared.");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not clear journal.");
    }
  };

  return (
    <div className="min-h-screen bg-canvas">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 lg:py-16">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-accent font-semibold mb-1">
              Smart Journal Companion
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-ink">
              Private Encrypted Journal
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-support/30 bg-support-soft px-3.5 py-1.5 text-xs font-semibold text-support">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            End-to-End Private Alias Storage · AES-256 Encrypted
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-6 sticky top-24">
              <div className="flex items-center gap-3 mb-5">
                <PenTool className="h-5 w-5 text-accent" />
                <h2 className="font-display font-bold text-ink">New encrypted entry</h2>
              </div>
              <form onSubmit={(e) => void saveEntry(e)}>
                <label className="block mb-2 text-xs font-semibold text-ink-muted tracking-widest uppercase">
                  Title
                </label>
                <Input
                  placeholder="What happened today?"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mb-4"
                />
                <label className="block mb-2 text-xs font-semibold text-ink-muted tracking-widest uppercase">
                  How did it feel?
                </label>
                <Textarea
                  placeholder="Write freely — encrypted at rest on our server before saving to cloud Postgres."
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="mb-4 min-h-[200px]"
                />
                <Button type="submit" className="w-full" loading={saving}>
                  Save encrypted entry
                </Button>
              </form>
            </Card>

            <Card className="p-6">
              <h3 className="font-display font-bold text-ink mb-4">AI Pattern Companion</h3>
              <ul className="space-y-3.5">
                <li className="flex items-start gap-3 text-sm text-ink-muted">
                  <BrainCircuit className="h-4 w-4 mt-1 text-accent shrink-0" />
                  <span>Spots exam burnout, catastrophizing &amp; overthinking</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-ink-muted">
                  <Heart className="h-4 w-4 mt-1 text-support shrink-0" />
                  <span>Zero judgment — suggests 1 calm micro-step</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-ink-muted">
                  <Clock className="h-4 w-4 mt-1 text-warm shrink-0" />
                  <span>Encrypted at rest and synced across devices</span>
                </li>
              </ul>
            </Card>
          </div>

          <div className="lg:col-span-8 space-y-5">
            {notice && (
              <p role="status" className="rounded-xl border border-accent/25 bg-accent-soft px-4 py-3 text-sm text-ink">
                {notice}
              </p>
            )}
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-display font-bold tracking-tight text-ink">
                Your reflections ({journalEntries.length})
              </h2>
              <button
                type="button"
                onClick={() => void clearJournal()}
                disabled={!journalEntries.length}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-danger/25 px-3 py-2 text-xs font-semibold text-danger disabled:opacity-40 cursor-pointer"
              >
                <Trash2 size={14} aria-hidden="true" />
                Clear entries
              </button>
            </div>

            <div className="space-y-5">
              {loading && (
                <Card className="p-8 text-center text-sm text-ink-muted">
                  Decrypting your private journal…
                </Card>
              )}
              {!loading && journalEntries.length === 0 && (
                <Card className="p-8 text-center text-sm text-ink-muted">
                  Your journal is empty for now. Write an entry on the left, then tap “Reflect with AI” to uncover patterns and calm next steps.
                </Card>
              )}
              {journalEntries.map((entry, index) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index, 5) * 0.05 }}
                >
                  <Card className="hover:border-accent/50 transition-all p-6 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2.5">
                          <Badge variant="outline" className="text-[10px] px-2 py-0.5">
                            AES-256 Private
                          </Badge>
                          <time dateTime={entry.createdAt} className="text-xs text-ink-soft">
                            {new Intl.DateTimeFormat("en", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            }).format(new Date(entry.createdAt))}
                          </time>
                        </div>
                        <h3 className="font-display font-bold text-lg text-ink mb-2">
                          {entry.title}
                        </h3>
                        <p className="text-sm text-ink-muted whitespace-pre-wrap leading-relaxed">
                          {entry.content}
                        </p>
                      </div>
                      <BookOpen className="h-5 w-5 text-accent shrink-0 opacity-70" aria-hidden="true" />
                    </div>

                    {entry.aiReflection ? (
                      <div className="rounded-2xl border border-accent/25 bg-gradient-to-br from-accent-soft/75 via-surface-elevated to-support-soft/40 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-accent">
                            <BrainCircuit className="h-3.5 w-3.5" aria-hidden="true" />
                            AI Pattern Reflection · {entry.aiReflection.distortion}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {entry.aiReflection.triggers.map((t) => (
                              <span
                                key={t}
                                className="rounded-full bg-surface-elevated border border-border px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>

                        <p className="text-sm text-ink leading-relaxed flex items-start gap-2">
                          <Lightbulb className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" aria-hidden="true" />
                          <span>{entry.aiReflection.reframe}</span>
                        </p>

                        <div className="rounded-xl bg-surface-elevated/85 border border-border px-3.5 py-2.5 text-xs text-ink-muted flex items-start gap-2">
                          <Compass className="h-4 w-4 text-support mt-0.5 shrink-0" aria-hidden="true" />
                          <span>
                            <strong className="text-ink">1 actionable step:</strong>{" "}
                            {entry.aiReflection.nextStep}
                          </span>
                        </div>
                      </div>
                    ) : null}

                    <div className="flex items-center justify-end pt-2 border-t border-border">
                      <button
                        type="button"
                        disabled={reflectingId === entry.id}
                        onClick={() => void handleReflectWithAi(entry.id)}
                        className="min-h-[38px] px-4 py-1.5 rounded-xl border border-accent/30 bg-accent-soft text-accent text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-accent hover:text-accent-contrast transition-colors disabled:opacity-55 cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {reflectingId === entry.id
                            ? "Analyzing patterns…"
                            : entry.aiReflection
                            ? "Re-run AI reflection"
                            : "Reflect with AI"}
                        </span>
                      </button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
