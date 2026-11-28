import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MindSpace Counsellor Portal",
  description: "Manage student bookings, review consented context, and handle escalations safely.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground">{children}</body>
    </html>
  );
}
