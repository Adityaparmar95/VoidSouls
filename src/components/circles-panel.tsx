"use client";

import React, { useId, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Users, Plus, Search, Check, Compass } from "lucide-react";
import { ModalDialog } from "@/components/modal-dialog";
import { SpotlightCard } from "@/components/spotlight-card";
import { useToast } from "@/components/toast-region";
import type { Circle } from "@/types";

const FILTER_TAGS = [
  "All",
  "New students",
  "STEM",
  "Arts",
  "Practical",
  "Support",
  "Future",
];

interface CirclesPanelProps {
  initialCircles?: Circle[];
  onCircleChange?: (circles: Circle[]) => void;
}

export function CirclesPanel({
  initialCircles = [],
  onCircleChange,
}: CirclesPanelProps) {
  const { notify } = useToast();
  const searchId = useId();
  const titleId = useId();
  const tagId = useId();
  const descId = useId();

  const [circles, setCircles] = useState<Circle[]>(initialCircles);
  const [selectedTag, setSelectedTag] = useState("All");
  const [query, setQuery] = useState("");
  const [joinedIds, setJoinedIds] = useState<Set<string>>(
    () => new Set(initialCircles.filter((circle) => circle.isJoined).map((circle) => circle.id))
  );
  const [joiningId, setJoiningId] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newTag, setNewTag] = useState("Support");
  const [newDesc, setNewDesc] = useState("");
  const [touched, setTouched] = useState<{ title?: boolean; desc?: boolean }>({});
  const [creating, setCreating] = useState(false);

  React.useEffect(() => {
    if (initialCircles.length > 0) {
      setCircles(initialCircles);
      setJoinedIds(new Set(initialCircles.filter((circle) => circle.isJoined).map((circle) => circle.id)));
      return;
    }
    fetch("/api/circles")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          setCircles(json.data);
        }
      })
      .catch(() => {});
  }, [initialCircles]);

  const filteredCircles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return circles.filter((c) => {
      const matchesTag = selectedTag === "All" || c.tag === selectedTag;
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.tag.toLowerCase().includes(q);
      return matchesTag && matchesQuery;
    });
  }, [circles, selectedTag, query]);

  const handleJoin = async (circle: Circle) => {
    if (joinedIds.has(circle.id) || joiningId === circle.id) return;

    setJoiningId(circle.id);
    setJoinedIds((prev) => new Set([...prev, circle.id]));
    try {
      const res = await fetch("/api/circles/join", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ circleId: circle.id }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Could not join circle");
      }
      const nextCircles = circles.map((c) => c.id === circle.id ? { ...c, isJoined: true } : c);
      setCircles(nextCircles);
      onCircleChange?.(nextCircles);
      notify(`Joined "${circle.title}"`, "success");
    } catch (error) {
      setJoinedIds((prev) => {
        const next = new Set(prev);
        next.delete(circle.id);
        return next;
      });
      notify(
        error instanceof Error ? error.message : "Could not join circle",
        "error"
      );
    } finally {
      setJoiningId(null);
    }
  };

  const titleInvalid = Boolean(touched.title && newTitle.trim().length < 3);
  const descInvalid = Boolean(touched.desc && newDesc.trim().length < 10);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ title: true, desc: true });
    if (newTitle.trim().length < 3 || newDesc.trim().length < 10) return;

    setCreating(true);
    try {
      const res = await fetch("/api/circles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          description: newDesc.trim(),
          tag: newTag,
          isPrivate: false,
          userId: "demo_student",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error || "Failed to create circle");
      }

      const nextCircles = [json.data as Circle, ...circles];
      setCircles(nextCircles);
      setJoinedIds((prev) => new Set([...prev, (json.data as Circle).id]));
      onCircleChange?.(nextCircles);
      setCreateOpen(false);
      setNewTitle("");
      setNewDesc("");
      setTouched({});
      notify(`Created circle "${(json.data as Circle).title}"`, "success");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Failed to create circle",
        "error"
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="ms-tabpanel-surface">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-accent font-semibold mb-1">
            Peer Constellations
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-ink">
            Low-pressure interest circles
          </h2>
          <p className="text-sm text-ink-muted mt-1 max-w-prose">
            Pseudonymous student spaces designed for resonance — never
            popularity contests or public follower graphs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="ms-shimmer-btn min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-soft hover:brightness-110 transition-all cursor-pointer ms-tactile shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Start a circle</span>
        </button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter circles by topic"
        >
          {FILTER_TAGS.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedTag(tag)}
                className={`relative min-h-[38px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  active ? "text-accent-contrast" : "text-ink-muted hover:text-ink"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="circle-filter-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 shadow-soft"
                  />
                ) : (
                  <span className="absolute inset-0 rounded-full border border-border bg-surface-elevated" />
                )}
                <span className="relative z-10">{tag}</span>
              </button>
            );
          })}
        </div>

        <div className="w-full md:w-72 relative">
          <label htmlFor={searchId} className="sr-only">
            Search student circles
          </label>
          <Search
            className="h-4 w-4 text-ink-soft absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search circles or topics..."
            className="ms-input !pl-10"
          />
        </div>
      </div>

      {filteredCircles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong p-8 text-center">
          <p className="text-sm text-ink-muted">
            No circles match that filter yet. Launch a fresh space for it above.
          </p>
        </div>
      ) : (
        <div className="ms-circles-grid">
          {filteredCircles.map((circle, idx) => {
            const isJoined = joinedIds.has(circle.id);
            const isBusy = joiningId === circle.id;
            return (
              <motion.article
                key={circle.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.04, 0.25), duration: 0.35 }}
                className="contents"
              >
                <SpotlightCard className="ms-circle-card">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
                      <Compass className="h-3 w-3" aria-hidden="true" />
                      {circle.tag}
                    </span>
                    {circle.isPrivate ? (
                      <span className="font-mono text-[11px] text-ink-soft">
                        Alias mode
                      </span>
                    ) : null}
                  </div>

                  <h3 className="text-base font-bold text-ink leading-snug">
                    {circle.title}
                  </h3>

                  <p className="text-sm text-ink-muted leading-relaxed">
                    {circle.description}
                  </p>

                  <div className="ms-circle-footer">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                      <Users className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      Small, low-pressure groups
                    </span>

                    <button
                      type="button"
                      disabled={isJoined || isBusy}
                      onClick={() => void handleJoin(circle)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all ms-tactile ${
                        isJoined
                          ? "border border-support/35 bg-support-soft text-support cursor-default"
                          : "bg-accent-soft text-accent border border-accent/25 hover:bg-accent hover:text-accent-contrast cursor-pointer"
                      }`}
                    >
                      {isJoined ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Joined</span>
                        </>
                      ) : isBusy ? (
                        <span>Joining...</span>
                      ) : (
                        <span>Join circle</span>
                      )}
                    </button>
                  </div>
                </SpotlightCard>
              </motion.article>
            );
          })}
        </div>
      )}

      <ModalDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        titleId="create-circle-title"
        descriptionId="create-circle-desc"
        title="Start a student circle"
        subtitle="Create a gentle peer space around a shared experience or transition."
      >
        <form onSubmit={handleCreate} noValidate className="space-y-4">
          <div>
            <label htmlFor={titleId} className="block text-sm font-semibold text-ink mb-1.5">
              Circle name
            </label>
            <input
              id={titleId}
              type="text"
              required
              minLength={3}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, title: true }))}
              aria-invalid={titleInvalid ? "true" : undefined}
              placeholder="e.g., Night Owls Thesis Support"
              className={`ms-input ${titleInvalid ? "user-invalid-fallback" : ""}`}
            />
            {titleInvalid ? (
              <p className="ms-field-error">Enter at least 3 characters.</p>
            ) : null}
          </div>

          <div>
            <label htmlFor={tagId} className="block text-sm font-semibold text-ink mb-1.5">
              Topic focus
            </label>
            <select
              id={tagId}
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              className="ms-select"
            >
              {FILTER_TAGS.filter((t) => t !== "All").map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={descId} className="block text-sm font-semibold text-ink mb-1.5">
              What brings students together here?
            </label>
            <div className="ms-growable-wrap" data-replicated-value={newDesc}>
              <textarea
                id={descId}
                required
                minLength={10}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, desc: true }))}
                aria-invalid={descInvalid ? "true" : undefined}
                placeholder="Describe the tone and focus of this circle..."
                className={`ms-textarea-autosize ${
                  descInvalid ? "user-invalid-fallback" : ""
                }`}
              />
            </div>
            {descInvalid ? (
              <p className="ms-field-error">
                Add a brief description (at least 10 characters).
              </p>
            ) : null}
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-border bg-surface text-sm font-medium text-ink hover:bg-surface-subtle cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-accent text-accent-contrast text-sm font-semibold hover:bg-accent-hover disabled:opacity-60 cursor-pointer ms-tactile"
            >
              {creating ? "Creating..." : "Create circle"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
