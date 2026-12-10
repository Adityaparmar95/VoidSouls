"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { VoidSoulsLogo } from "@/components/voidsouls-logo";

type Mode = "login" | "signup";

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("signup");
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    const trimmedId = identifier.trim();
    const trimmedName = name.trim();
    if (mode === "signup" && trimmedName && trimmedName.length < 2) {
      setError("Display name must be at least 2 characters.");
      return;
    }
    if (trimmedId.includes("@")) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedId)) {
        setError("Please enter a valid email address or an alias without '@'.");
        return;
      }
    } else if (!/^[a-zA-Z0-9._-]{3,32}$/.test(trimmedId)) {
      setError("Alias must be 3–32 characters (letters, numbers, '.', '_', or '-').");
      return;
    }
    if (password.length < 6) {
      setError("Passcode/password must be at least 6 characters.");
      return;
    }

    setBusy(true);
    try {
      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const payload =
        mode === "signup"
          ? { name: trimmedName || trimmedId.split("@")[0], identifier: trimmedId, password }
          : { identifier: trimmedId, password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await response.json();
      if (!response.ok || !json.success) throw new Error(json.error || "Could not sign in.");
      if (json.needsEmailVerification) {
        setNotice(
          json.message ||
            "Account created! Check your email inbox to confirm your address, then sign in."
        );
        setMode("login");
        setPassword("");
        return;
      }
      setNotice("Signed in securely across devices. Opening your VoidSouls sanctuary…");
      const next = new URLSearchParams(window.location.search).get("next");
      const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : "/";
      window.setTimeout(() => window.location.assign(safeNext), 700);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-8rem)] px-4 py-8 sm:py-12 grid place-items-center relative z-10">
      <div className="w-full max-w-5xl grid lg:grid-cols-[1.05fr_.95fr] overflow-hidden rounded-[2rem] border border-border bg-surface-elevated/90 shadow-card backdrop-blur-xl">
        <motion.section
          initial={{ opacity: 0, x: -14 }}
          animate={{ opacity: 1, x: 0 }}
          className="ms-login-visual hidden lg:flex flex-col justify-between p-10 xl:p-14"
        >
          <div className="flex items-center gap-3 text-lg font-bold text-ink">
            <VoidSoulsLogo size={44} /> <span>Void<span className="ms-gradient-text">Souls</span></span>
          </div>
          <div className="max-w-md space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-surface/60 px-3 py-1.5 text-xs font-semibold text-accent">
              <Sparkles size={14} /> Cross-device private sanctuary
            </span>
            <h1 className="text-4xl xl:text-5xl leading-tight font-bold tracking-tight text-ink">
              You can show up exactly as you are.
            </h1>
            <p className="text-base leading-relaxed text-ink-muted">
              Create an anonymous alias (like <span className="font-mono text-ink">quietfox</span>) or link your email so your encrypted journal, check-ins, and mood timeline stay synced on any phone or laptop.
            </p>
            <div className="flex items-center gap-2 text-sm font-semibold text-support">
              <ShieldCheck size={17} /> End-to-End Private Alias Storage · Encrypted at rest
            </div>
          </div>
          <p className="text-xs leading-relaxed text-ink-soft">
            Protected by HTTP-only session cookies &amp; AES-256-GCM journal encryption in cloud Postgres.
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="p-6 sm:p-10 xl:p-12">
          <div className="lg:hidden flex items-center gap-3 text-lg font-bold text-ink mb-6">
            <VoidSoulsLogo size={40} /> <span>Void<span className="ms-gradient-text">Souls</span></span>
          </div>
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-support/30 bg-support-soft px-3 py-1 text-[11px] font-semibold text-support mb-3">
              <UserCheck size={13} /> End-to-End Private Alias Storage
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-ink">
              {mode === "signup" ? "Create your alias or account" : "Welcome back"}
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              {mode === "signup"
                ? "Pick an anonymous alias or link your email — syncs seamlessly across phone & laptop."
                : "Sign in with your alias or email and passcode."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface-subtle p-1 mb-6" role="tablist" aria-label="Account action">
            {(["signup", "login"] as Mode[]).map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={mode === item}
                onClick={() => {
                  setMode(item);
                  setError("");
                  setNotice("");
                }}
                className={`min-h-[42px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  mode === item ? "bg-surface-elevated text-ink shadow-soft" : "text-ink-muted hover:text-ink"
                }`}
              >
                {item === "signup" ? "Create account" : "Sign in"}
              </button>
            ))}
          </div>

          <form onSubmit={(event) => void submit(event)} className="space-y-4" noValidate>
            {mode === "signup" ? (
              <label className="block text-sm font-semibold text-ink">
                Display name <span className="font-normal text-ink-soft">(optional)</span>
                <input
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={80}
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-border bg-surface px-4 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  placeholder="How should VoidSouls greet you?"
                />
              </label>
            ) : null}

            <label className="block text-sm font-semibold text-ink">
              Anonymous Alias or Email
              <input
                required
                autoComplete="username"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                maxLength={254}
                className="mt-1.5 min-h-12 w-full rounded-xl border border-border bg-surface px-4 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-accent"
                placeholder="e.g. quietfox or you@gmail.com"
              />
            </label>

            <label className="block text-sm font-semibold text-ink">
              Passcode / Password
              <div className="relative mt-1.5">
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={6}
                  maxLength={128}
                  className="min-h-12 w-full rounded-xl border border-border bg-surface pl-4 pr-12 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  placeholder="At least 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((shown) => !shown)}
                  aria-label={showPassword ? "Hide passcode" : "Show passcode"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-lg text-ink-soft hover:bg-surface-subtle cursor-pointer"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            {error ? <p role="alert" className="rounded-xl border border-danger/25 bg-danger-soft p-3 text-sm text-danger">{error}</p> : null}
            {notice ? <p role="status" className="rounded-xl border border-support/25 bg-support-soft p-3 text-sm text-support">{notice}</p> : null}

            <button
              disabled={busy}
              className="ms-shimmer-btn min-h-12 w-full rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-teal-600 px-5 text-sm font-semibold text-white shadow-card transition hover:brightness-110 disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {busy ? "Securing session…" : mode === "signup" ? "Create private space" : "Sign in"}
              <ArrowRight size={16} />
            </button>
          </form>

          <p className="mt-5 text-center text-[11px] leading-relaxed text-ink-soft">
            Journals are encrypted at rest before saving in cloud Postgres. Zero streaks, zero spam.
          </p>
        </motion.section>
      </div>
    </main>
  );
}
