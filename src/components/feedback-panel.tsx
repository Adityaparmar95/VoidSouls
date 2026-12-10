"use client";

import React, { useEffect, useId, useState } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  Send,
  Star,
  Copy,
  ExternalLink,
  CheckCircle2,
  MessageSquareHeart,
  Clock,
} from "lucide-react";
import {
  VoidSoulsLogo,
  GitHubBrandIcon,
  InstagramBrandIcon,
  LinkedInBrandIcon,
} from "@/components/voidsouls-logo";
import { SpotlightCard } from "@/components/spotlight-card";
import { useToast } from "@/components/toast-region";
import type { FeedbackEntry } from "@/types";

const CREATOR_EMAIL = "adityaparmar.9995@gmail.com";
const GITHUB_URL = "https://github.com/Adityaparmar95";
const LINKEDIN_URL = "https://www.linkedin.com/in/adityaparmar95";
const INSTAGRAM_URL =
  "https://www.instagram.com/adityaparmar.95?fqnt=MnlmcXVzZ2R5dTJy";

const CATEGORIES: Array<{ id: FeedbackEntry["category"]; label: string }> = [
  { id: "ui", label: "UI & Motion" },
  { id: "feature", label: "Feature Idea" },
  { id: "bug", label: "Bug Report" },
  { id: "general", label: "General Feedback" },
];

interface FeedbackPanelProps {
  initialFeedback?: FeedbackEntry[];
}

export function FeedbackPanel({ initialFeedback }: FeedbackPanelProps) {
  const { notify } = useToast();
  const nameId = useId();
  const nameErrId = useId();
  const emailId = useId();
  const emailErrId = useId();
  const msgId = useId();
  const msgErrId = useId();

  const [entries, setEntries] = useState<FeedbackEntry[]>(initialFeedback ?? []);
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [category, setCategory] =
    useState<FeedbackEntry["category"]>("ui");
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [touched, setTouched] = useState<{
    name?: boolean;
    email?: boolean;
    message?: boolean;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    if (initialFeedback) return;
    fetch("/api/feedback")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          setEntries(json.data);
        }
      })
      .catch(() => {});
  }, [initialFeedback]);

  const nameInvalid = Boolean(touched.name && senderName.trim().length < 2);
  const emailInvalid = Boolean(
    touched.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim())
  );
  const msgInvalid = Boolean(
    touched.message &&
      (message.trim().length < 10 || message.trim().length > 1200)
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CREATOR_EMAIL);
      notify(`Copied creator email: ${CREATOR_EMAIL}`, "success");
    } catch {
      notify(`Email: ${CREATOR_EMAIL}`, "info");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });

    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim());
    if (
      senderName.trim().length < 2 ||
      !validEmail ||
      message.trim().length < 10 ||
      message.trim().length > 1200
    ) {
      notify("Please complete the highlighted fields first.", "info");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: senderName.trim(),
          senderEmail: senderEmail.trim(),
          category,
          rating,
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error || "Unable to submit feedback");
      }

      setEntries((prev) => [json.data as FeedbackEntry, ...prev]);
      setSubmittedNotice(true);
      setSenderName("");
      setSenderEmail("");
      setMessage("");
      setRating(5);
      setTouched({});
      notify(json.message || "Feedback saved.", "success");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not submit feedback",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoHref = `mailto:${CREATOR_EMAIL}?subject=${encodeURIComponent(
    `VoidSouls Feedback [${category.toUpperCase()} · ${rating}/5]`
  )}&body=${encodeURIComponent(
    `From: ${senderName || "Student"} (${senderEmail || "no email"})\n\n${message}`
  )}`;

  return (
    <div className="ms-tabpanel-surface space-y-8">
      {/* Creator Showcase Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <SpotlightCard className="lg:col-span-5 rounded-2xl border border-border-strong bg-gradient-to-br from-surface-elevated via-surface to-accent-soft/45 p-6 flex flex-col justify-between gap-6 shadow-soft">
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <VoidSoulsLogo size={54} className="shrink-0 drop-shadow-md" />
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-accent font-semibold">
                  Creator &amp; Connect
                </p>
                <h2 className="text-xl font-bold text-ink">VoidSouls</h2>
                <p className="text-xs font-semibold text-ink-muted">
                  Made by Aditya Parmar
                </p>
              </div>
            </div>

            <p className="text-sm text-ink-muted leading-relaxed">
              Have ideas for new animations, calm rituals, or features on
              VoidSouls? Connect directly with Aditya Parmar on GitHub,
              LinkedIn, Instagram, or via email below.
            </p>
          </div>

          <div className="space-y-3">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-elevated p-3.5 hover:border-accent transition-all no-underline shadow-soft ms-tactile"
            >
              <div className="flex items-center gap-3">
                <span className="h-10 w-10 rounded-xl bg-slate-900 text-white grid place-items-center shrink-0">
                  <GitHubBrandIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink group-hover:text-accent transition-colors">
                    GitHub
                  </p>
                  <p className="font-mono text-xs text-ink-muted">
                    @Adityaparmar95
                  </p>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 text-ink-soft group-hover:text-accent shrink-0" aria-hidden="true" />
            </a>

            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-elevated p-3.5 hover:border-accent transition-all no-underline shadow-soft ms-tactile"
            >
              <div className="flex items-center gap-3">
                <span className="h-10 w-10 rounded-xl bg-sky-600 text-white grid place-items-center shrink-0">
                  <LinkedInBrandIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink group-hover:text-accent transition-colors">
                    LinkedIn
                  </p>
                  <p className="font-mono text-xs text-ink-muted">
                    /in/adityaparmar95
                  </p>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 text-ink-soft group-hover:text-accent shrink-0" aria-hidden="true" />
            </a>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-elevated p-3.5 hover:border-accent transition-all no-underline shadow-soft ms-tactile"
            >
              <div className="flex items-center gap-3">
                <span className="h-10 w-10 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-violet-600 text-white grid place-items-center shrink-0">
                  <InstagramBrandIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink group-hover:text-accent transition-colors">
                    Instagram
                  </p>
                  <p className="font-mono text-xs text-ink-muted">
                    @adityaparmar.95
                  </p>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 text-ink-soft group-hover:text-accent shrink-0" aria-hidden="true" />
            </a>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-elevated p-3.5 shadow-soft">
              <div className="flex items-center gap-3 min-w-0">
                <span className="h-10 w-10 rounded-xl bg-accent-soft text-accent grid place-items-center shrink-0">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink-soft">
                    Creator Feedback Email
                  </p>
                  <a
                    href={`mailto:${CREATOR_EMAIL}`}
                    className="block truncate font-mono text-xs font-bold text-ink hover:text-accent no-underline"
                  >
                    {CREATOR_EMAIL}
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                className="min-w-[38px] min-h-[38px] rounded-lg border border-border bg-surface-subtle text-ink-muted hover:text-ink grid place-items-center cursor-pointer shrink-0"
                aria-label={`Copy ${CREATOR_EMAIL}`}
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </SpotlightCard>

        {/* Interactive Feedback Form */}
        <div className="lg:col-span-7 rounded-2xl border border-border bg-surface-elevated p-6 shadow-soft space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-accent font-semibold">
                Direct Feedback Channel
              </p>
              <h3 className="text-xl font-bold text-ink mt-0.5">
                Share feedback with Aditya Parmar
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-support-soft px-3 py-1 text-xs font-semibold text-support">
              <MessageSquareHeart className="h-3.5 w-3.5" aria-hidden="true" />
              To: {CREATOR_EMAIL}
            </span>
          </div>

          {submittedNotice ? (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className="rounded-xl border border-support/35 bg-support-soft px-4 py-3 text-sm text-ink flex flex-wrap items-center justify-between gap-2"
            >
              <span className="inline-flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-support shrink-0" aria-hidden="true" />
                Saved cleanly! You can also send it via email app anytime.
              </span>
              <button
                type="button"
                onClick={() => setSubmittedNotice(false)}
                className="text-xs font-semibold text-support hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </motion.div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={nameId} className="block text-sm font-semibold text-ink mb-1.5">
                  Your name
                </label>
                <input
                  id={nameId}
                  type="text"
                  required
                  minLength={2}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                  aria-invalid={nameInvalid ? "true" : undefined}
                  aria-describedby={nameInvalid ? nameErrId : undefined}
                  placeholder="Alex / Alias"
                  className={`ms-input ${nameInvalid ? "user-invalid-fallback" : ""}`}
                />
                {nameInvalid ? (
                  <p id={nameErrId} className="ms-field-error">
                    Please enter at least 2 characters.
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor={emailId} className="block text-sm font-semibold text-ink mb-1.5">
                  Your email
                </label>
                <input
                  id={emailId}
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                  aria-invalid={emailInvalid ? "true" : undefined}
                  aria-describedby={emailInvalid ? emailErrId : undefined}
                  placeholder="you@example.com"
                  className={`ms-input ${emailInvalid ? "user-invalid-fallback" : ""}`}
                />
                {emailInvalid ? (
                  <p id={emailErrId} className="ms-field-error">
                    Enter a valid email address so replies can reach you.
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <fieldset className="border-0 p-0 m-0">
                <legend className="text-sm font-semibold text-ink mb-2">
                  Topic
                </legend>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => {
                    const active = category === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCategory(c.id)}
                        className={`min-h-[36px] px-3 py-1 rounded-full border text-xs font-semibold cursor-pointer transition-colors ${
                          active
                            ? "border-accent bg-accent text-accent-contrast"
                            : "border-border bg-surface text-ink-muted hover:text-ink"
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="border-0 p-0 m-0">
                <legend className="text-sm font-semibold text-ink mb-2">
                  Experience rating ({rating}/5)
                </legend>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((num) => {
                    const filled = num <= rating;
                    return (
                      <button
                        key={num}
                        type="button"
                        aria-label={`Rate ${num} out of 5 stars`}
                        aria-pressed={rating === num}
                        onClick={() => setRating(num)}
                        className={`min-w-[38px] min-h-[38px] rounded-xl border grid place-items-center cursor-pointer transition-all ms-tactile ${
                          filled
                            ? "border-amber-400/50 bg-amber-400/15 text-amber-500"
                            : "border-border bg-surface text-ink-soft"
                        }`}
                      >
                        <Star
                          className="h-4 w-4"
                          fill={filled ? "currentColor" : "none"}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            <div>
              <label htmlFor={msgId} className="block text-sm font-semibold text-ink mb-1.5">
                Message for Aditya Parmar ({CREATOR_EMAIL})
              </label>
              <div className="ms-growable-wrap" data-replicated-value={message}>
                <textarea
                  id={msgId}
                  required
                  minLength={10}
                  maxLength={1200}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, message: true }))}
                  aria-invalid={msgInvalid ? "true" : undefined}
                  aria-describedby={msgInvalid ? msgErrId : undefined}
                  placeholder="What did you love on VoidSouls, and what should we improve next?"
                  className={`ms-textarea-autosize ${
                    msgInvalid ? "user-invalid-fallback" : ""
                  }`}
                />
              </div>
              {msgInvalid ? (
                <p id={msgErrId} className="ms-field-error">
                  Share between 10 and 1200 characters.
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
              <a
                href={mailtoHref}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-border-strong bg-surface text-ink text-xs sm:text-sm font-semibold inline-flex items-center gap-2 hover:border-accent no-underline transition-colors"
              >
                <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Open in email app</span>
              </a>

              <button
                type="submit"
                disabled={submitting}
                className="ms-shimmer-btn min-h-[44px] px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-teal-600 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-card hover:brightness-110 disabled:opacity-60 cursor-pointer ms-tactile"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? "Sending..." : "Submit feedback"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Recent Community Feedback Log */}
      {entries.length > 0 ? (
        <section aria-labelledby="recent-feedback-heading" className="space-y-3">
          <h3 id="recent-feedback-heading" className="text-base font-bold text-ink">
            Recent feedback notes ({entries.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {entries.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-border bg-surface-elevated p-4 space-y-2 shadow-soft"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-ink">
                    {item.senderName}
                  </span>
                  <span className="ms-tabular inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-semibold text-amber-600">
                    <Star className="h-3 w-3" fill="currentColor" aria-hidden="true" />
                    {item.rating}/5
                  </span>
                </div>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {item.message}
                </p>
                <div className="flex items-center justify-between text-[11px] text-ink-soft pt-1">
                  <span className="uppercase font-mono">{item.category}</span>
                  <span className="inline-flex items-center gap-1 ms-tabular">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    To: {item.recipientEmail}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
