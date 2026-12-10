"use client";

import React, { useId, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Users,
  Plus,
  Search,
  Check,
  Compass,
  HeartHandshake,
  Sparkles,
  Send,
  ShieldAlert,
  MessageCircleHeart,
} from "lucide-react";
import { ModalDialog } from "@/components/modal-dialog";
import { SpotlightCard } from "@/components/spotlight-card";
import { useToast } from "@/components/toast-region";
import type {
  Circle,
  CirclePost,
  CirclePostTopic,
  CircleReactionType,
} from "@/types";

const FILTER_TAGS = [
  "All",
  "New students",
  "STEM",
  "Arts",
  "Practical",
  "Support",
  "Future",
];

const SUPPORT_TOPICS: CirclePostTopic[] = [
  "Exam Stress",
  "Loneliness",
  "Late-Night Overthinking",
  "Small Wins",
];

const REACTION_META: Array<{
  id: CircleReactionType;
  label: string;
}> = [
  { id: "hear_you", label: "I hear you" },
  { id: "strength", label: "Sending strength" },
  { id: "relatable", label: "Relatable" },
];

function formatRelativeTime(iso: string): string {
  const diffMin = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(iso));
}

interface CirclesPanelProps {
  initialCircles?: Circle[];
  initialPosts?: CirclePost[];
  onCircleChange?: (circles: Circle[]) => void;
}

export function CirclesPanel({
  initialCircles = [],
  initialPosts = [],
  onCircleChange,
}: CirclesPanelProps) {
  const { notify } = useToast();
  const searchId = useId();
  const titleId = useId();
  const tagId = useId();
  const descId = useId();
  const postBodyId = useId();

  const [circles, setCircles] = useState<Circle[]>(initialCircles);
  const [selectedTag, setSelectedTag] = useState("All");
  const [query, setQuery] = useState("");
  const [joinedIds, setJoinedIds] = useState<Set<string>>(
    () => new Set(initialCircles.filter((circle) => circle.isJoined).map((circle) => circle.id))
  );
  const [joiningId, setJoiningId] = useState<string | null>(null);

  // Live Anonymous Student Support Feed state
  const [posts, setPosts] = useState<CirclePost[]>(initialPosts);
  const [topicFilter, setTopicFilter] = useState<CirclePostTopic | "All Topics">("All Topics");
  const [postTopic, setPostTopic] = useState<CirclePostTopic>("Exam Stress");
  const [postBody, setPostBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [postAlert, setPostAlert] = useState<{ text: string; crisis?: boolean } | null>(null);
  const [reactingKey, setReactingKey] = useState<string | null>(null);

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
    } else {
      fetch("/api/circles")
        .then((r) => r.json())
        .then((json) => {
          if (json.success && Array.isArray(json.data)) setCircles(json.data);
        })
        .catch(() => {});
    }

    if (initialPosts.length > 0) {
      setPosts(initialPosts);
    } else {
      fetch("/api/circles/posts")
        .then((r) => r.json())
        .then((json) => {
          if (json.success && Array.isArray(json.data)) setPosts(json.data);
        })
        .catch(() => {});
    }
  }, [initialCircles, initialPosts]);

  const filteredPosts = useMemo(() => {
    if (topicFilter === "All Topics") return posts;
    return posts.filter((p) => p.topic === topicFilter);
  }, [posts, topicFilter]);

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

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostAlert(null);
    const trimmed = postBody.trim();
    if (trimmed.length < 6) {
      setPostAlert({ text: "Share at least 6 characters so peers understand what is on your mind." });
      return;
    }

    setPosting(true);
    try {
      const res = await fetch("/api/circles/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: postTopic, body: trimmed }),
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data) {
        setPostAlert({
          text: json.error || "Could not share reflection.",
          crisis: Boolean(json.crisisRedirect),
        });
        return;
      }

      setPosts((prev) => [json.data as CirclePost, ...prev]);
      setPostBody("");
      notify("Shared anonymously to Live Support Circles.", "success");
    } catch {
      setPostAlert({ text: "Could not publish right now. Please try again." });
    } finally {
      setPosting(false);
    }
  };

  const handleToggleReaction = async (postId: string, reaction: CircleReactionType) => {
    const key = `${postId}:${reaction}`;
    if (reactingKey === key) return;
    setReactingKey(key);
    try {
      const res = await fetch("/api/circles/posts/react", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, reaction }),
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error || "Sign in to react");
      }
      setPosts((prev) => prev.map((p) => (p.id === postId ? (json.data as CirclePost) : p)));
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not send empathy reaction", "error");
    } finally {
      setReactingKey(null);
    }
  };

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
      const nextCircles = circles.map((c) => (c.id === circle.id ? { ...c, isJoined: true } : c));
      setCircles(nextCircles);
      onCircleChange?.(nextCircles);
      notify(`Joined "${circle.title}"`, "success");
    } catch (error) {
      setJoinedIds((prev) => {
        const next = new Set(prev);
        next.delete(circle.id);
        return next;
      });
      notify(error instanceof Error ? error.message : "Could not join circle", "error");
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
      notify(error instanceof Error ? error.message : "Failed to create circle", "error");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="ms-tabpanel-surface space-y-10">
      {/* Section 1: Live Anonymous Peer Support Feed */}
      <section aria-labelledby="live-peer-feed-title" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-accent font-semibold mb-1">
              Live Anonymous Support Board
            </p>
            <h2 id="live-peer-feed-title" className="text-xl sm:text-2xl font-bold text-ink">
              Real-time student reflections
            </h2>
            <p className="text-sm text-ink-muted mt-1 max-w-prose">
              Post safely under an alias, filter by what you are navigating tonight, and send empathetic support backed by live Postgres updates &amp; safety moderation.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-support/30 bg-support-soft px-3.5 py-1.5 text-xs font-semibold text-support self-start">
            <MessageCircleHeart className="h-3.5 w-3.5" aria-hidden="true" />
            Moderated &amp; Anonymous
          </span>
        </div>

        {/* Post Composer */}
        <form
          onSubmit={(e) => void handlePublishPost(e)}
          className="rounded-2xl border border-border-strong bg-surface-elevated p-4 sm:p-5 space-y-3 shadow-soft"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink">
              Share what is on your mind (alias-protected):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SUPPORT_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  aria-pressed={postTopic === topic}
                  onClick={() => setPostTopic(topic)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold border transition-colors cursor-pointer ${
                    postTopic === topic
                      ? "border-accent bg-accent text-accent-contrast"
                      : "border-border bg-surface text-ink-muted hover:text-ink"
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <label htmlFor={postBodyId} className="sr-only">
            Share an anonymous student reflection
          </label>
          <textarea
            id={postBodyId}
            rows={2}
            maxLength={500}
            value={postBody}
            onChange={(e) => setPostBody(e.target.value)}
            placeholder="Share a short reflection or small win with fellow students…"
            className="ms-textarea-autosize min-h-[76px]"
          />

          {postAlert ? (
            <div
              role="alert"
              className={`rounded-xl border p-3 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 ${
                postAlert.crisis
                  ? "border-danger/35 bg-danger-soft text-danger"
                  : "border-amber-500/35 bg-amber-500/10 text-amber-800"
              }`}
            >
              <span className="inline-flex items-center gap-2 font-medium">
                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                {postAlert.text}
              </span>
              {postAlert.crisis ? (
                <Link href="/care" className="font-bold underline shrink-0">
                  Open Care &amp; Crisis Hub →
                </Link>
              ) : null}
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] text-ink-soft ms-tabular">
              {postBody.length}/500
            </span>
            <button
              type="submit"
              disabled={posting}
              className="ms-shimmer-btn min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-soft hover:brightness-110 disabled:opacity-60 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{posting ? "Posting…" : "Post anonymously"}</span>
            </button>
          </div>
        </form>

        {/* Topic Filter Pills */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter peer feed by topic">
          {(["All Topics", ...SUPPORT_TOPICS] as const).map((topic) => {
            const active = topicFilter === topic;
            return (
              <button
                key={topic}
                type="button"
                aria-pressed={active}
                onClick={() => setTopicFilter(topic)}
                className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "border-accent bg-accent text-accent-contrast"
                    : "border-border bg-surface-elevated text-ink-muted hover:text-ink"
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>

        {/* Feed Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPosts.map((post) => (
            <SpotlightCard
              key={post.id}
              tilt={false}
              className="rounded-2xl border border-border bg-surface-elevated p-5 flex flex-col justify-between gap-4 shadow-soft"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {post.topic}
                  </span>
                  <span className="font-mono text-[11px] text-ink-soft">
                    @{post.authorAlias} · {formatRelativeTime(post.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-ink leading-relaxed">{post.body}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border">
                {REACTION_META.map((r) => {
                  const active = post.myReactions.includes(r.id);
                  const count = post.reactions[r.id];
                  return (
                    <button
                      key={r.id}
                      type="button"
                      aria-pressed={active}
                      disabled={reactingKey === `${post.id}:${r.id}`}
                      onClick={() => void handleToggleReaction(post.id, r.id)}
                      className={`min-h-[34px] px-2.5 py-1 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        active
                          ? "border-support bg-support-soft text-support"
                          : "border-border bg-surface text-ink-muted hover:text-ink hover:border-border-strong"
                      }`}
                    >
                      <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{r.label}</span>
                      <span className="font-mono text-[11px] ms-tabular">({count})</span>
                    </button>
                  );
                })}
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Section 2: Student Interest Circles Directory */}
      <section aria-labelledby="circles-directory-title" className="pt-8 border-t border-border space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-accent font-semibold mb-1">
              Peer Constellations
            </p>
            <h3 id="circles-directory-title" className="text-xl sm:text-2xl font-bold text-ink">
              Low-pressure interest circles
            </h3>
            <p className="text-sm text-ink-muted mt-1 max-w-prose">
              Join topic-based student circles synced under your private account.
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

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter circles by topic">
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
                      <span className="font-mono text-[11px] text-ink-soft ms-tabular">
                        {circle.memberCount} souls
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-ink leading-snug">
                      {circle.title}
                    </h4>

                    <p className="text-sm text-ink-muted leading-relaxed">
                      {circle.description}
                    </p>

                    <div className="ms-circle-footer">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                        <Users className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                        Alias-protected space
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
      </section>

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
              placeholder="e.g., Pune Night Owls Thesis Support"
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
