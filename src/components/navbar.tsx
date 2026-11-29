"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  Moon,
  Sun,
  Monitor,
  LifeBuoy,
  PhoneCall,
  Sparkles,
  X,
} from "lucide-react";
import {
  ThemePreference,
  readStoredColorScheme,
  toggleComfortScheme,
} from "@/lib/top-layer";
import { ModalDialog } from "@/components/modal-dialog";
import { VoidSoulsLogo } from "@/components/voidsouls-logo";

const NAV_ITEMS = [
  { href: "/", label: "Sanctuary" },
  { href: "/check-in", label: "Check-in" },
  { href: "/circles", label: "Circles" },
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
    number: "+91 22 2556 3291",
    hint: "Mon–Sat · Email & chat",
  },
  {
    id: "campus",
    name: "Campus Security / Wardens",
    number: "On-campus extension",
    hint: "Immediate on-site support",
  },
];

export function Navbar() {
  const pathname = usePathname();
  const [themePref, setThemePref] = useState<ThemePreference>("light");
  const [isWide, setIsWide] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [crisisOpen, setCrisisOpen] = useState(false);

  const menuRef = useRef<HTMLUListElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setThemePref(readStoredColorScheme());
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 60rem)");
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
            <Link href="/" className="ms-brand">
              <VoidSoulsLogo size={36} className="ms-brand-mark-svg shrink-0" />
              <span className="flex items-baseline gap-0.5">
                <span>Void</span>
                <span className="ms-gradient-text">Souls</span>
              </span>
            </Link>

            <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle/80 px-3 py-1 text-[11px] font-semibold text-ink-muted">
              <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>Made by Aditya Parmar</span>
            </span>
          </div>

          <nav aria-label="Primary navigation" className="flex items-center gap-2">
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

            <div className="ms-header-actions">
              <button
                type="button"
                onClick={handleToggleTheme}
                className="ms-icon-btn ms-tactile"
                aria-label={themeLabel}
                title={`Theme: ${themePref}`}
              >
                <ThemeIcon className="h-4 w-4" aria-hidden="true" />
                <span className="hidden md:inline capitalize">{themePref}</span>
              </button>

              <button
                type="button"
                onClick={() => setCrisisOpen(true)}
                className="min-h-[44px] px-3.5 py-2 rounded-full border border-danger/30 bg-danger-soft text-danger text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:border-danger/60 transition-colors ms-tactile cursor-pointer"
              >
                <LifeBuoy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Need help now</span>
              </button>
            </div>
          </nav>
        </div>
      </header>

      <ModalDialog
        open={crisisOpen}
        onClose={() => setCrisisOpen(false)}
        titleId="crisis-dialog-title"
        descriptionId="crisis-dialog-desc"
        title="Immediate confidential support"
        subtitle="If things feel overwhelming right now, these helplines are free, confidential, and available without judgement."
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
