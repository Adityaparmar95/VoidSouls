import Link from "next/link";
import { Sparkles } from "lucide-react";

const footerLinks = [
  { label: "Sanctuary", href: "/" },
  { label: "Check-in", href: "/check-in" },
  { label: "Circles", href: "/circles" },
  { label: "Journal", href: "/journal" },
  { label: "Timeline", href: "/growth" },
  { label: "Care & Crisis", href: "/care" },
  { label: "Feedback", href: "/feedback" },
];

const creatorLinks = [
  { label: "GitHub", href: "https://github.com/Adityaparmar95" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/adityaparmar95" },
  { label: "Instagram", href: "https://www.instagram.com/adityaparmar.95" },
  { label: "Email", href: "mailto:adityaparmar.9995@gmail.com" },
];

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-surface/90 backdrop-blur-xl mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-16 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-accent to-support p-0.5 shadow-lg shadow-accent/20">
                <Sparkles className="h-5 w-5 text-accent-contrast" />
              </div>
              <span className="text-sm font-display font-bold tracking-tight text-ink">
                Void<span className="text-accent italic font-serif">Souls</span>
              </span>
            </div>
            <p className="text-sm text-ink-muted leading-relaxed max-w-xs">
              End-to-End Private Alias Storage · Student wellbeing &amp; emotional clarity synced safely across devices.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-ink-muted tracking-widest uppercase mb-6">
              Platform
            </h4>
            <ul className="space-y-4">
              {footerLinks.slice(0, 3).map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-ink-muted hover:text-accent transition-colors duration-300"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-ink-muted tracking-widest uppercase mb-6">
              Support
            </h4>
            <ul className="space-y-4">
              {footerLinks.slice(3).map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-ink-muted hover:text-accent transition-colors duration-300"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-ink-muted tracking-widest uppercase mb-6">
              Connect
            </h4>
            <div className="flex gap-4">
              {creatorLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                    aria-label={item.label}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface hover:bg-surface-subtle hover:border-accent/50 transition-all duration-300"
                    title={item.label}
                  >
                    <span className="text-[12px]">{item.label[0]}</span>
                  </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-border/40 pt-8 flex flex-col lg:flex-row items-center justify-between gap-6">
          <p className="text-[11px] text-ink-soft tracking-widest uppercase">
            VoidSouls · wellbeing demo
          </p>
          <div className="flex items-center gap-6 text-[11px] text-ink-soft tracking-widest uppercase">
            <span>Demo only</span>
            <span>End-to-End Private Alias Storage</span>
            <span>Cloud Encrypted Sync</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
