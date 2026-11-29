"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Moon,
  Sun,
  Monitor,
  LifeBuoy,
  PhoneCall,
  Sparkles,
  Bell,
  LogOut,
  LogIn,
  X,
  MailCheck,
} from "lucide-react";
import {
  ThemePreference,
  readStoredColorScheme,
  toggleComfortScheme,
} from "@/lib/top-layer";
import { ModalDialog } from "@/components/modal-dialog";
import { VoidSoulsLogo } from "@/components/voidsouls-logo";
import { useToast } from "@/components/toast-region";
import type { AuthEvent, SessionUser } from "@/types";

const NAV_ITEMS = [
  { href: "/", label: "Sanctuary" },
  { href: "/check-in", label: "Check-in" },
  { href: "/circles", label: "Circles" },
  { href: "/journal", label: "Journal" },
  { href: "/growth", label: "Timeline" },
  { href: "/care", label: "Care" },
  { href: "/feedback", label: "Feedback" },
];

const QUICK_CRISIS_LINES = [
  {
    id: "tele-manas",
    name: "Tele-MANAS (India)",
    number: "14416",
    hint: "Free, confidential · 24/7",
  },
  {
    id: "vandrevala",
    name: "Vandrevala Foundation",
    number: "+91 9999 666 555",
    hint: "Phone & WhatsApp · 24/7",
  },
  {
    id: "icall",
    name: "iCall Helpline",
    number: "+91 9152987821",
    hint: "Mon–Sat · check current hours",
  },
  {
    id: "campus",
    name: "Campus Security / Wardens",
    number: "On-campus extension",
    hint: "Immediate on-site support",
  },
];

interface NavbarProps {
  session?: SessionUser | null;
  initialAuthEvents?: AuthEvent[];
  canViewCreatorInbox?: boolean;
}

export function Navbar({ session = null, initialAuthEvents = [], canViewCreatorInbox = false }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { notify } = useToast();

  const [themePref, setThemePref] = useState<ThemePreference>("light");
  const [isWide, setIsWide] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [crisisOpen, setCrisisOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [authEvents, setAuthEvents] = useState<AuthEvent[]>(initialAuthEvents);

  const menuRef = useRef<HTMLUListElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setThemePref(readStoredColorScheme());
  }, []);

  useEffect(() => {
    if (!alertsOpen) return;
    fetch("/api/auth")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && Array.isArray(json.events)) {
          setAuthEvents(json.events);
        }
      })
      .catch(() => {});
  }, [alertsOpen]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 66rem)");
    const syncViewport = () => {
      const wide = mq.matches;
      setIsWide(wide);
      const menuEl = menuRef.current as (HTMLUListElement & {
        hidePopover?: () => void;
      }) | null;
      if (!menuEl) return;
      if (wide) {
        try {
          if (menuEl.matches(":popover-open")) {
            menuEl.hidePopover?.();
          }
        } catch {
          // Ignore if popover not open
        }
        menuEl.removeAttribute("popover");
        setMenuOpen(false);
      } else {
        menuEl.setAttribute("popover", "auto");
      }
    };

    syncViewport();
    mq.addEventListener("change", syncViewport);
    return () => mq.removeEventListener("change", syncViewport);
  }, []);

  useEffect(() => {
    const menuEl = menuRef.current;
    if (!menuEl) return;
    const onToggle = (e: Event) => {
      const evt = e as ToggleEvent;
      setMenuOpen(evt.newState === "open");
    };
    menuEl.addEventListener("toggle", onToggle);
    return () => menuEl.removeEventListener("toggle", onToggle);
  }, []);

  const closeMobileMenu = () => {
    const menuEl = menuRef.current as (HTMLUListElement & {
      hidePopover?: () => void;
    }) | null;
    try {
      if (menuEl?.matches(":popover-open")) {
        menuEl.hidePopover?.();
      }
    } catch {
      // Ignore
    }
    setMenuOpen(false);
  };

  const handleToggleTheme = () => {
    const next = toggleComfortScheme(themePref);
    setThemePref(next);
  };

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    notify("Signed out of VoidSouls.", "info");
    router.push("/login");
    router.refresh();
  };

  const ThemeIcon =
    themePref === "dark" ? Moon : themePref === "light" ? Sun : Monitor;
  const themeLabel =
    themePref === "dark"
      ? "Dark nebula theme active. Switch theme"
      : themePref === "light"
      ? "Light aurora theme active. Switch theme"
      : "System theme active. Switch theme";

  return (
    <>
      <header className="ms-site-header">
        <div className="ms-site-header-inner">
          <div className="flex items-center gap-3">
            <Link href={session ? "/" : "/login"} className="ms-brand">
              <VoidSoulsLogo size={36} className="ms-brand-mark-svg shrink-0" />
              <span className="flex items-baseline gap-0.5">
                <span>Void</span>
                <span className="ms-gradient-text">Souls</span>
              </span>
            </Link>

            <span className="hidden 2xl:inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle/80 px-3 py-1 text-[11px] font-semibold text-ink-muted">
              <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>Made by Aditya Parmar</span>
            </span>
          </div>

          <nav aria-label="Primary navigation" className="flex items-center gap-2">
            {session ? (
              <>
                {!isWide ? (
                  <button
                    ref={toggleRef}
                    type="button"
                    className="ms-icon-btn ms-nav-toggle"
                    aria-expanded={menuOpen}
                    aria-controls="ms-site-nav"
                    aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                    {...({ popoverTarget: "ms-site-nav" } as Record<string, string>)}
                  >
                    {menuOpen ? (
                      <X className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Menu className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span className="sr-only sm:not-sr-only">Menu</span>
                  </button>
                ) : null}

                <ul
                  ref={menuRef}
                  id="ms-site-nav"
                  className={`ms-site-menu ${isWide ? "is-wide" : ""}`}
                >
                  {NAV_ITEMS.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={closeMobileMenu}
                          aria-current={active ? "page" : undefined}
                          className="ms-nav-link w-full"
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : null}

            <div className="ms-header-actions">
              {session ? (
                <>
                  {canViewCreatorInbox ? <button
                    type="button"
                    onClick={() => setAlertsOpen(true)}
                    className="ms-icon-btn ms-tactile relative"
                    aria-label={`View creator login notifications (${authEvents.length})`}
                    title="Login notification alerts for mr.aditya9893@gmail.com"
                  >
                    <Bell className="h-4 w-4 text-accent" aria-hidden="true" />
                    {authEvents.length > 0 ? (
                      <span className="ms-tabular inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-accent text-[11px] font-bold text-accent-contrast px-1">
                        {authEvents.length}
                      </span>
                    ) : null}
                  </button> : null}

                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="ms-icon-btn ms-tactile"
                    aria-label={`Signed in as ${session.email}. Sign out`}
                    title={`Signed in: ${session.email}`}
                  >
                    <span className="hidden lg:inline max-w-[9rem] truncate text-xs text-ink-muted">
                      {session.name}
                    </span>
                    <LogOut className="h-4 w-4 text-ink-soft" aria-hidden="true" />
                  </button>
                </>
              ) : pathname !== "/login" ? (
                <Link
                  href="/login"
                  className="ms-icon-btn no-underline"
                >
                  <LogIn className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Sign in</span>
                </Link>
              ) : null}

              <button
                type="button"
                onClick={handleToggleTheme}
                className="ms-icon-btn ms-tactile"
                aria-label={themeLabel}
                title={`Theme: ${themePref}`}
              >
                <ThemeIcon className="h-4 w-4" aria-hidden="true" />
                <span className="hidden xl:inline capitalize">{themePref}</span>
              </button>

              <button
                type="button"
                onClick={() => setCrisisOpen(true)}
                className="min-h-[44px] px-3.5 py-2 rounded-full border border-danger/30 bg-danger-soft text-danger text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:border-danger/60 transition-colors ms-tactile cursor-pointer"
              >
                <LifeBuoy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Need help now</span>
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Creator Login Notification Inbox Dialog */}
      <ModalDialog
        open={alertsOpen}
        onClose={() => setAlertsOpen(false)}
        titleId="auth-alerts-title"
        descriptionId="auth-alerts-desc"
        title="Sign-In Notification Inbox"
        subtitle="Sign-in activity is only visible to the account owner. Email delivery requires the configured mail service."
      >
        <div className="space-y-3">
          {authEvents.length === 0 ? (
            <p className="text-sm text-ink-muted py-4 text-center">
              No sign-in notifications recorded yet.
            </p>
          ) : (
            authEvents.slice(0, 10).map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl border border-border bg-surface-subtle/70 p-3.5 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                    <MailCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                    {ev.userName} ({ev.userEmail})
                  </span>
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold uppercase text-accent">
                    {ev.eventType}
                  </span>
                </div>
                <p className="text-xs text-ink-muted">{ev.deliveryNote}</p>
                <p className="font-mono text-[11px] text-ink-soft ms-tabular">
                  {new Date(ev.createdAt).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      </ModalDialog>

      <ModalDialog
        open={crisisOpen}
        onClose={() => setCrisisOpen(false)}
        titleId="crisis-dialog-title"
        descriptionId="crisis-dialog-desc"
        title="Support contacts"
        subtitle="Availability varies by service. Check current hours and contact details. If you may be in immediate danger, contact local emergency services."
      >
        <div className="space-y-3">
          {QUICK_CRISIS_LINES.map((line) => {
            const dialDigits = line.number.replace(/[^+\d]/g, "");
            return (
              <div
                key={line.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl border border-border bg-surface-subtle/60"
              >
                <div>
                  <p className="font-semibold text-sm text-ink">{line.name}</p>
                  <p className="text-xs text-ink-muted">{line.hint}</p>
                </div>
                {dialDigits ? (
                  <a
                    href={`tel:${dialDigits}`}
                    className="min-h-[44px] px-3.5 py-2 rounded-lg bg-danger text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 no-underline shrink-0"
                  >
                    <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="ms-tabular">{line.number}</span>
                  </a>
                ) : (
                  <span className="text-xs font-semibold text-danger">
                    {line.number}
                  </span>
                )}
              </div>
            );
          })}
          <p className="text-xs text-ink-soft pt-2">
            VoidSouls never shares your check-ins or helpline visits with
            university administration.
          </p>
        </div>
      </ModalDialog>
    </>
  );
}
