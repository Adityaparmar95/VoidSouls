"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Sparkles, Moon, Sun, User, Menu, X, Heart } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/check-in", label: "Check-in" },
  { href: "/circles", label: "Circles" },
  { href: "/journal", label: "Journal" },
  { href: "/growth", label: "Growth" },
  { href: "/care", label: "Care" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={cn("fixed top-0 w-full z-50 transition-all duration-500")}>
      <div
        className={cn(
          "border-b border-border/60 bg-surface/80 backdrop-blur-xl",
          scrolled ? "shadow-card" : ""
        )}
      >
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-3 text-xl font-display font-bold tracking-tight text-ink group"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-accent to-support p-1 group-hover:scale-105 transition-transform duration-500 shadow-lg shadow-accent/20">
              <Sparkles className="h-5 w-5 text-accent-contrast" />
            </div>
            <span>
              Mind<span className="text-accent italic font-serif">Space</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-ink-muted transition-all duration-350 hover:text-accent hover:-translate-y-0.5"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/check-in"
              className="btn-accent text-sm px-6 py-3 shadow-lg shadow-accent/25"
            >
              <Heart className="h-4 w-4 mr-2" /> Check-in
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <AvatarButton />
            <MobileMenuButton onToggle={() => setMobileOpen((p) => !p)} />
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-b border-border/60 bg-surface/95 backdrop-blur-xl">
          <div className="px-6 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block text-sm font-medium text-ink-muted py-3 hover:text-accent hover:bg-surface-subtle rounded-2xl transition-all duration-300"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  return (
    <button
      onClick={() => setDark((prev) => !prev)}
      className="relative flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted hover:text-accent hover:bg-surface-subtle transition-all duration-300 group"
      aria-label="Toggle theme"
    >
      <Moon className="h-5 w-5 absolute left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <Sun className="h-5 w-5 absolute right-3 opacity-100 group-hover:opacity-0 transition-opacity duration-300" />
    </button>
  );
}

function AvatarButton() {
  return (
    <button className="flex h-10 w-10 items-center justify-center rounded-full text-ink-muted hover:text-accent hover:bg-surface-subtle transition-all duration-300 relative group">
      <User className="h-5 w-5" />
      <span className="absolute -right-1 -bottom-1 flex h-2 w-2 items-center justify-center rounded-full bg-accent text-accent-contrast text-[9px] border-2 border-surface">
        3
      </span>
    </button>
  );
}

function MobileMenuButton({ onToggle }: { onToggle: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      onClick={() => {
        setOpen((p) => !p);
        onToggle();
      }}
      className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted hover:text-accent hover:bg-surface-subtle transition-all duration-300"
      aria-label="Toggle menu"
    >
      {open ? (
        <X className="h-5 w-5" />
      ) : (
        <Menu className="h-5 w-5" />
      )}
    </button>
  );
}
