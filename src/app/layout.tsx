import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Northstar — AI Mock APM Interview & Product Sense Coach",
  description:
    "Practice structured Product Sense, Root Cause Analysis, Metrics, and AI PM interviews with adaptive pushback and calibrated 4-pillar hiring scorecards.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${inter.variable}`}>
      <body className="min-h-screen antialiased selection:bg-[#d8d5ff] selection:text-[#1e1b4b]">
        {children}
      </body>
    </html>
  );
}
