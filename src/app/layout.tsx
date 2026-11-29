import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ToastProvider } from "@/components/toast-region";

export const metadata: Metadata = {
  title: "VoidSouls — Emotional Resonance Sanctuary | Made by Aditya Parmar",
  description:
    "VoidSouls — Luminous, privacy-first student well-being ecosystem made by Aditya Parmar. Interactive mood resonance, spatial student circles, personal timeline, and stepped care pathways.",
};

const COLOR_SCHEME_INIT_SCRIPT = `
(function() {
  try {
    var pref = localStorage.getItem('color-scheme');
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      if (pref === 'dark') {
        meta.setAttribute('content', 'dark');
      } else if (pref === 'system') {
        meta.setAttribute('content', 'light dark');
      } else {
        meta.setAttribute('content', 'light');
      }
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="color-scheme" content="light" />
        <script
          dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_INIT_SCRIPT }}
        />
      </head>
      <body className="ms-aurora-canvas">
        <div className="ms-ambient-backdrop" aria-hidden="true">
          <div className="ms-aurora-blob ms-blob-violet" />
          <div className="ms-aurora-blob ms-blob-mint" />
          <div className="ms-aurora-blob ms-blob-sky" />
          <div className="ms-tech-grid" />
        </div>

        <a href="#main-content" className="ms-skip-link">
          Skip to main content
        </a>

        <ToastProvider>
          <Navbar />
          <main id="main-content" className="flex-1 relative z-10">
            {children}
          </main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
