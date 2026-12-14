import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const description =
  "A design concept for an AI agent settings panel: what FitCoach AI can read, what it can do with Off, Ask first and Allowed on every action, and a test chat that asks before it acts. Unofficial concept by Dami Ojetunji for Taskade.";

export const metadata: Metadata = {
  title: "Agent capabilities panel · Concept by Dami Ojetunji",
  description,
  authors: [{ name: "Dami Ojetunji" }],
  openGraph: {
    title: "Agent capabilities panel",
    description,
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0d0d0c",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={geist.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
