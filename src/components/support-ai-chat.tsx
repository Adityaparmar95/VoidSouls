"use client";

import React, { useId, useState } from "react";
import { motion } from "framer-motion";
import {
  Bot,
  Send,
  Sparkles,
  Wand2,
  ShieldAlert,
  Heart,
} from "lucide-react";
import { useToast } from "@/components/toast-region";
import type { MoodId } from "@/types";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  upliftingPhrase?: string;
  microAction?: string;
  isCrisis?: boolean;
  suggestedMood?: MoodId;
  suggestedTags?: string[];
  suggestedNoteDraft?: string;
}

const QUICK_AI_PROMPTS = [
  "I feel anxious about upcoming exams — help me calm down",
  "Draft a gentle check-in note for how overwhelmed I feel today",
  "Give me uplifting words to lighten a drained mood",
  "How should I unpack my thoughts in today's check-in?",
];

interface SupportAiChatProps {
  selectedMood?: MoodId | null;
  selectedTags?: string[];
  recentCheckInsCount?: number;
  onApplyToCheckIn?: (draft: {
    mood: MoodId;
    tags: string[];
    note: string;
  }) => void;
}

export function SupportAiChat({
  selectedMood = null,
  selectedTags = [],
  recentCheckInsCount = 0,
  onApplyToCheckIn,
}: SupportAiChatProps) {
  const { notify } = useToast();
  const inputId = useId();

  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi — I'm your VoidSouls Check-in Companion. Tell me what's weighing on you or click a prompt below. I can talk things through, lift your mood, and tune or draft your check-in directly.",
      upliftingPhrase:
        "You don't have to carry everything at once — naming what you feel is already a gentle reset.",
      microAction: "Pick a prompt chip or type how today feels.",
    },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || thinking) return;

    const userTurn: ChatTurn = {
      id: `u_${Date.now()}`,
      role: "user",
      text: clean,
    };
    setMessages((prev) => [...prev, userTurn]);
    setInput("");
    setThinking(true);

    try {
      const res = await fetch("/api/ai-support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          selectedMood,
          selectedTags,
          recentCheckInsCount,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Companion unavailable");
      }

      const botTurn: ChatTurn = {
        id: `a_${Date.now()}`,
        role: "assistant",
        text: json.reply,
        upliftingPhrase: json.upliftingPhrase,
        microAction: json.microAction,
        isCrisis: Boolean(json.isCrisis),
        suggestedMood: json.suggestedMood,
        suggestedTags: json.suggestedTags,
        suggestedNoteDraft: json.suggestedNoteDraft,
      };
      setMessages((prev) => [...prev, botTurn]);
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not reach Support AI",
        "error"
      );
    } finally {
      setThinking(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="rounded-2xl border border-border-strong bg-gradient-to-br from-surface-elevated via-surface to-accent-soft/35 p-4 sm:p-5 space-y-4 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-xl bg-gradient-to-tr from-violet-600 to-cyan-600 text-white grid place-items-center shadow-soft shrink-0">
            <Bot className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-ink">
              VoidSouls Support AI · Check-in Companion
            </h3>
            <p className="text-xs text-ink-muted">
              Aware of your selected mood{" "}
              {selectedMood ? `(${selectedMood})` : ""} &amp; reflection tags
            </p>
          </div>
        </div>
          <span className="rounded-full bg-support-soft px-2.5 py-1 text-[11px] font-semibold text-support">
          Guided demo · not clinical care
        </span>
      </div>

      {/* Quick Prompt Chips */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_AI_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={thinking}
            onClick={() => void sendMessage(prompt)}
            className="text-left rounded-full border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink hover:border-accent transition-colors cursor-pointer disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Conversation Thread */}
      <div
        className="space-y-3 max-h-72 overflow-y-auto pr-1"
        role="log"
        aria-live="polite"
      >
        {messages.map((m) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex flex-col ${
              m.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed space-y-2.5 ${
                m.role === "user"
                  ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
                  : m.isCrisis
                  ? "border border-danger/35 bg-danger-soft text-ink"
                  : "border border-border bg-surface-elevated text-ink shadow-soft"
              }`}
            >
              {m.isCrisis ? (
                <div className="flex items-center gap-1.5 font-bold text-danger text-xs">
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  <span>Immediate Crisis Support Recommended</span>
                </div>
              ) : null}

              <p className="m-0">{m.text}</p>

              {m.upliftingPhrase ? (
                <div className="rounded-xl bg-accent-soft/80 border border-accent/20 px-3 py-2 text-xs text-ink flex items-start gap-2">
                  <Heart className="h-3.5 w-3.5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="font-medium italic">
                    “{m.upliftingPhrase}”
                  </span>
                </div>
              ) : null}

              {m.microAction ? (
                <p className="text-xs text-ink-muted m-0">
                  <strong className="text-ink">Next gentle step:</strong>{" "}
                  {m.microAction}
                </p>
              ) : null}

              {m.role === "assistant" &&
              onApplyToCheckIn &&
              m.suggestedMood &&
              m.suggestedNoteDraft ? (
                <button
                  type="button"
                  onClick={() => {
                    onApplyToCheckIn({
                      mood: m.suggestedMood!,
                      tags: m.suggestedTags ?? [],
                      note: m.suggestedNoteDraft!,
                    });
                    notify(
                      `Applied "${m.suggestedMood}" & reflection draft to your check-in.`,
                      "success"
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent text-accent-contrast px-3 py-1.5 text-xs font-semibold hover:bg-accent-hover transition-colors cursor-pointer"
                >
                  <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Apply mood &amp; draft to Check-in</span>
                </button>
              ) : null}
            </div>
          </motion.div>
        ))}

        {thinking ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-elevated px-3.5 py-1.5 text-xs text-ink-muted">
            <Sparkles className="h-3.5 w-3.5 text-accent animate-pulse" aria-hidden="true" />
            <span>Companion is reflecting with you...</span>
          </div>
        ) : null}
      </div>

      {/* Chat Composer */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <label htmlFor={inputId} className="sr-only">
          Message VoidSouls Support AI
        </label>
        <input
          id={inputId}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tell the AI how you're feeling (e.g., anxious about finals)..."
          className="ms-input flex-1"
        />
        <button
          type="submit"
          disabled={thinking || !input.trim()}
          className="min-w-[46px] min-h-[46px] px-4 rounded-xl bg-accent text-accent-contrast font-semibold text-sm inline-flex items-center justify-center gap-1.5 hover:bg-accent-hover disabled:opacity-50 transition-colors cursor-pointer shrink-0"
          aria-label="Send message to Support AI"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Ask AI</span>
        </button>
      </form>
    </div>
  );
}
