import type { Metadata } from "next";
import "./globals.css";
import { getServerSession } from "@/lib/session";
import { isCreatorEmail } from "@/lib/notify";
import { fetchAuthEvents } from "@/lib/store";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ToastProvider } from "@/components/toast-region";

export const metadata: Metadata = {
  title: "VoidSouls — Emotional Resonance Sanctuary | Made by Aditya Parmar",
  description:
    "A student wellbeing demo for mood check-ins, reflection, interest circles, support guidance, and care pathway previews.",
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

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  const canViewCreatorInbox = isCreatorEmail(session?.email);
  const initialAuthEvents = canViewCreatorInbox ? await fetchAuthEvents() : [];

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
          <Navbar
            session={session}
            canViewCreatorInbox={canViewCreatorInbox}
            initialAuthEvents={initialAuthEvents}
          />
          <main id="main-content" className="flex-1 relative z-10">
            {children}
          </main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
