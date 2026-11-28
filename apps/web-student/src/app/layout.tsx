import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@mindspace/ui";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "MindSpace — Your student well-being space",
  description:
    "Private self-reflection, low-pressure community belonging, and campus care pathways for college students. No streaks, no guilt, no comparison.",
  keywords: ["student mental health", "wellness", "campus community", "emotional well-being"],
  openGraph: {
    title: "MindSpace — Student Well-being",
    description: "Private self-reflection, low-pressure community belonging, and campus care pathways.",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="antialiased selection:bg-primary selection:text-primary-foreground">
      <body className={`${inter.variable} font-sans antialiased bg-background text-foreground`}>
        <Navbar />
        {children}
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
