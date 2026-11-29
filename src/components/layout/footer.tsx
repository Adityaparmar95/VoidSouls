import Link from "next/link";
import { Sparkles } from "lucide-react";

const footerLinks = [
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
  { label: "Safety", href: "#" },
  { label: "Crisis Resources", href: "/care" },
  { label: "Check-in", href: "/check-in" },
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
                Mind<span className="text-accent italic font-serif">Space</span>
              </span>
            </div>
            <p className="text-sm text-ink-muted leading-relaxed max-w-xs">
              Student-first emotional well-being — private, gentle, and always
              here for you.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-ink muted tracking-widest uppercase mb-6">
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
            <h4 className="text-xs font-semibold text-ink muted tracking-widest uppercase mb-6">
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
            <h4 className="text-xs font-semibold text-ink muted tracking-widest uppercase mb-6">
              Connect
            </h4>
            <div className="flex gap-4">
              {[["Instagram", "/instagram.svg"], ["Twitter", "/twitter.svg"], ["Email", "/email.svg"]].map(
                ([name, src]) => (
                  <a
                    key={name}
                    href="#"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface hover:bg-surface-subtle hover:border-accent/50 transition-all duration-300"
                    title={name}
                  >
                    <span className="text-[12px]">{name[0]}</span>
                  </a>
                )
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-border/40 pt-8 flex flex-col lg:flex-row items-center justify-between gap-6">
          <p className="text-[11px] text-ink-soft tracking-widest uppercase">
            MindSpace · Student well-being
          </p>
          <div className="flex items-center gap-6 text-[11px] text-ink-soft tracking-widest uppercase">
            <span>Private by default</span>
            <span>Encrypted</span>
            <span>No vanity metrics</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
