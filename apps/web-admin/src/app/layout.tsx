import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MindSpace Admin Portal",
  description: "Campus wellness team dashboard — anonymized insights, counsellor coordination, and institutional management.",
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
