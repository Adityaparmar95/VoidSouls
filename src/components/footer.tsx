import Link from "next/link";
import { Mail, ShieldCheck, Sparkles } from "lucide-react";
import {
  VoidSoulsLogo,
  GitHubBrandIcon,
  InstagramBrandIcon,
  LinkedInBrandIcon,
} from "@/components/voidsouls-logo";

const GITHUB_URL = "https://github.com/Adityaparmar95";
const LINKEDIN_URL = "https://www.linkedin.com/in/adityaparmar95";
const INSTAGRAM_URL =
  "https://www.instagram.com/adityaparmar.95?fqnt=MnlmcXVzZ2R5dTJy";
const CREATOR_EMAIL = "adityaparmar.9995@gmail.com";

export function Footer() {
  return (
    <footer className="mt-auto relative z-10 border-t border-border bg-surface/85 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <VoidSoulsLogo size={36} className="shrink-0" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <strong className="font-bold text-ink text-base">
                  Void<span className="ms-gradient-text">Souls</span>
                </strong>
                <span className="inline-flex items-center gap-1 rounded-full border border-border-strong bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Made by Aditya Parmar
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-support/30 bg-support-soft px-2.5 py-0.5 text-xs font-semibold text-support">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  End-to-End Private Alias Storage
                </span>
              </div>
              <p className="text-xs text-ink-muted mt-1">
                Zero streaks. Encrypted at rest in cloud Postgres with cross-device alias privacy.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-border bg-surface-elevated text-xs font-semibold text-ink inline-flex items-center gap-2 hover:border-accent hover:text-accent transition-colors no-underline shadow-soft ms-tactile"
            >
              <GitHubBrandIcon className="h-4 w-4" />
              <span className="font-mono">@Adityaparmar95</span>
            </a>

            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-border bg-surface-elevated text-xs font-semibold text-ink inline-flex items-center gap-2 hover:border-accent hover:text-accent transition-colors no-underline shadow-soft ms-tactile"
            >
              <LinkedInBrandIcon className="h-4 w-4 text-sky-600" />
              <span className="font-mono">LinkedIn</span>
            </a>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-border bg-surface-elevated text-xs font-semibold text-ink inline-flex items-center gap-2 hover:border-accent hover:text-accent transition-colors no-underline shadow-soft ms-tactile"
            >
              <InstagramBrandIcon className="h-4 w-4 text-rose-500" />
              <span className="font-mono">@adityaparmar.95</span>
            </a>

            <a
              href={`mailto:${CREATOR_EMAIL}`}
              className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-border bg-surface-elevated text-xs font-semibold text-ink inline-flex items-center gap-2 hover:border-accent hover:text-accent transition-colors no-underline shadow-soft ms-tactile"
            >
              <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
              <span className="font-mono">{CREATOR_EMAIL}</span>
            </a>
          </div>
        </div>

        <nav
          aria-label="Footer navigation"
          className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm font-medium text-ink-muted"
        >
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/" className="hover:text-ink transition-colors">
              Sanctuary
            </Link>
            <Link href="/check-in" className="hover:text-ink transition-colors">
              Check-in
            </Link>
            <Link href="/circles" className="hover:text-ink transition-colors">
              Circles
            </Link>
            <Link href="/journal" className="hover:text-ink transition-colors">
              Journal
            </Link>
            <Link href="/growth" className="hover:text-ink transition-colors">
              Timeline
            </Link>
            <Link href="/care" className="hover:text-ink transition-colors">
              Care &amp; Crisis
            </Link>
            <Link
              href="/feedback"
              className="text-accent font-semibold hover:underline"
            >
              Feedback
            </Link>
          </div>

          <span className="text-xs text-ink-soft">
            VoidSouls · Made by Aditya Parmar
          </span>
        </nav>
      </div>
    </footer>
  );
}
