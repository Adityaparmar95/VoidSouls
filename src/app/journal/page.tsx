"use client";

import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Heart, Clock, Sparkles, BookOpen, PenTool, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Textarea } from "@/components/ui/input";

type JournalEntry = { id: string; title: string; content: string; createdAt: string };
const JOURNAL_KEY = "mindspace-demo-journal-v1";

export default function JournalPage() {
  const [draft, setDraft] = useState("");
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(JOURNAL_KEY);
      if (saved) setJournalEntries(JSON.parse(saved) as JournalEntry[]);
    } catch {
      setNotice("This browser could not read its saved demo journal.");
    }
  }, []);

  const saveEntry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) {
      setNotice("Add a few words before saving your reflection.");
      return;
    }
    setSaving(true);
    try {
      const next = [{
        id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
        title: title.trim() || "A reflection",
        content: draft.trim(),
        createdAt: new Date().toISOString(),
      }, ...journalEntries];
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(next));
      setJournalEntries(next);
      setDraft("");
      setTitle("");
      setNotice("Saved in this browser. Demo journal entries are not encrypted.");
    } catch {
      setNotice("Could not save in this browser. Check available storage and try again.");
    } finally {
      setSaving(false);
    }
  };

  const clearJournal = () => {
    if (!window.confirm("Delete all journal entries saved in this browser? This cannot be undone.")) return;
    localStorage.removeItem(JOURNAL_KEY);
    setJournalEntries([]);
    setNotice("Journal entries cleared from this browser.");
  };

  return (
    <div className="min-h-screen bg-canvas">
      <main className="max-w-4xl mx-auto px-6 py-16 lg:py-28">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Write entry */}
          <div className="lg:col-span-4 space-y-8">
            <Card className="p-7 sticky top-24">
              <div className="flex items-center gap-3 mb-6">
                <PenTool className="h-5 w-5 text-accent" />
                <h3 className="font-display font-bold text-ink">New entry</h3>
              </div>
              <form onSubmit={saveEntry}>
                <label className="block mb-3 text-xs font-semibold text-ink-muted tracking-widest uppercase">Title</label>
                <Input
                  placeholder="What happened today?"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mb-4"
                />
                <label className="block mb-3 text-xs font-semibold text-ink-muted tracking-widest uppercase">How did it feel?</label>
                <Textarea
                  placeholder="Write freely. Saved in this browser only; not encrypted."
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="mb-4 min-h-[200px]"
                />
                <Button type="submit" className="w-full" loading={saving}>
                  Save entry
                </Button>
              </form>
            </Card>

            <Card className="p-7">
              <h3 className="font-display font-bold text-ink mb-5">Quick tips</h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-3 text-sm text-ink-muted">
                  <Heart className="h-4 w-4 mt-1 text-accent shrink-0" />
                  <span>Write without judging yourself</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-ink-muted">
                  <Clock className="h-4 w-4 mt-1 text-support shrink-0" />
                  <span>Even 2 sentences count</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-ink-muted">
                  <Sparkles className="h-4 w-4 mt-1 text-warm shrink-0" />
                  <span>Saved in this browser · not encrypted</span>
                </li>
              </ul>
            </Card>
          </div>

          {/* Entries list */}
          <div className="lg:col-span-8 space-y-6">
            {notice && <p role="status" className="rounded-xl border border-accent/25 bg-accent-soft px-4 py-3 text-sm text-ink-muted">{notice}</p>}
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl font-display font-bold tracking-tight text-ink">Your journal</h2>
              <button type="button" onClick={clearJournal} disabled={!journalEntries.length} className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-danger/25 px-3 py-2 text-xs font-semibold text-danger disabled:opacity-40"><Trash2 size={14} aria-hidden="true" />Clear entries</button>
            </div>

            <div className="space-y-6">
              {journalEntries.length === 0 && <Card className="p-8 text-center text-sm text-ink-muted">Your journal is empty for now. Start with a word whenever you feel ready.</Card>}
              {journalEntries.map((entry, index) => {
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index, 5) * 0.06 }}
                    whileHover={{ y: -4 }}
                    className="group cursor-pointer"
                  >
                    <Card className="hover:border-accent/60 transition-all duration-400 p-7">
                      <div className="flex items-start justify-between gap-4 mb-5">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3">
                            <Badge variant="outline" className="text-[10px] px-2 py-0.5">Reflection</Badge>
                            <time dateTime={entry.createdAt} className="text-xs text-ink-soft">{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(entry.createdAt))}</time>
                          </div>
                          <h4 className="font-display font-bold text-ink mb-2">{entry.title}</h4>
                          <p className="text-sm text-ink-muted whitespace-pre-wrap line-clamp-4">{entry.content}</p>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <BookOpen className="h-5 w-5 text-accent hover:text-accent-hover" />
                        </div>
                      </div>
                      <div className="flex gap-2">
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
