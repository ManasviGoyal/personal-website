import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Manasvi Goyal | Software Engineer & Researcher",
  description:
    "Personal website of Manasvi Goyal — software engineer and researcher building high-performance systems for AI and scientific computing. Harvard, AWS, CERN.",
  keywords: [
    "Manasvi Goyal",
    "software engineer",
    "researcher",
    "CERN",
    "AWS",
    "Harvard",
    "scientific computing",
    "AI",
    "portfolio",
  ],
  authors: [{ name: "Manasvi Goyal" }],
  openGraph: {
    title: "Manasvi Goyal | Software Engineer & Researcher",
    description:
      "Portfolio of Manasvi Goyal — experience at AWS, CERN, and Harvard in systems, GPU computing, and ML research.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#02030a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
